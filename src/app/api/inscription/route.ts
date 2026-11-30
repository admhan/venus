import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { cleErreur, schemaFacturation } from "@/lib/facturation/schema";
import { creerCompte } from "@/lib/auth/compte";
import { insererEtablissement } from "@/lib/etablissement-creation";
import { lienAvisValide } from "@/lib/google-lien";
import { slugifier, SLUGS_RESERVES } from "@/lib/slug";
import { tropDeRequetes } from "@/lib/limite";

const corps = z.object({
  nom: z.string().trim().min(1).max(120),
  slug: z.string().min(1).max(60),
  categorie: z.enum(["beaute", "garage", "artisans", "restauration"]),
  prestations: z.array(z.string().max(80)).min(1).max(30),
  googleReviewUrl: z.string().max(300),
  email: z.string().trim().email().max(200),
  motDePasse: z.string().min(8).max(72),
  facturation: z.unknown(),
  cgv: z.literal(true),
  locale: z.enum(["fr", "en"]),
  parrain: z.string().max(40).optional(),
});

const refus = (erreur: string, status = 400) => NextResponse.json({ error: erreur }, { status });

export async function POST(request: Request) {
  const brut = await request.json().catch(() => null);
  // Le lien Google est vérifié en premier pour afficher son message dédié.
  if (typeof brut?.googleReviewUrl !== "string" || !lienAvisValide(brut.googleReviewUrl)) return refus("googleLink");
  if (brut.cgv !== true) return refus("terms");

  const parsed = corps.safeParse(brut);
  if (!parsed.success) {
    return refus(parsed.error.issues.some((i) => i.path[0] === "motDePasse") ? "password" : "invalidRequest");
  }
  const facturation = schemaFacturation.safeParse(parsed.data.facturation);
  if (!facturation.success) return refus(cleErreur(facturation.error));
  if (!isSupabaseConfigured()) return refus("unavailable", 503);
  if (tropDeRequetes(request, "inscription", 8)) return refus("rateLimit", 429);

  const { nom, categorie, prestations, email, motDePasse, locale, parrain } = parsed.data;
  const slug = slugifier(parsed.data.slug);
  if (!slug || SLUGS_RESERVES.has(slug)) return refus("slugTaken", 409);

  const db = createAdminClient();
  const { data: existant, error } = await db.from("entreprises").select("id").eq("slug", slug).maybeSingle();
  if (error) {
    console.error("inscription: vérification slug", error.message);
    return refus("unavailable", 503);
  }
  if (existant) return refus("slugTaken", 409);

  // Un lien de parrainage rattache automatiquement le client au commercial.
  let commercialId: string | null = null;
  if (parrain) {
    const { data } = await db.from("commerciaux").select("id").eq("code_parrainage", parrain).eq("actif", true).maybeSingle();
    commercialId = data?.id ?? null;
  }

  const jeton = randomUUID();
  const compte = await creerCompte(email, motDePasse, jeton, locale);
  if ("erreur" in compte) return refus(compte.erreur!, compte.erreur === "accountExists" ? 409 : 400);

  const insertion = await insererEtablissement(
    {
      user_id: compte.userId,
      slug,
      nom,
      categorie,
      email_contact: email,
      google_review_url: parsed.data.googleReviewUrl.trim(),
      facturation: facturation.data,
      jeton_paiement: jeton,
      commercial_id: commercialId,
      langue: locale,
    },
    prestations
  );
  if (insertion.error) {
    console.error("inscription: création établissement", insertion.error.message);
    await db.auth.admin.deleteUser(compte.userId); // pas de compte orphelin
    return refus("unavailable", 503);
  }
  return NextResponse.json({ jeton, confirmationRequise: compte.confirmationRequise });
}
