import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { cleErreur, schemaFacturation } from "@/lib/facturation/schema";
import { lienAvisValide } from "@/lib/google-lien";
import { creerCompte } from "@/lib/auth/compte";
import { etablissementParJeton } from "@/lib/paiement";
import { tropDeRequetes } from "@/lib/limite";

const corps = z.object({
  jeton: z.string(),
  motDePasse: z.string().min(8).max(72),
  facturation: z.unknown(),
  googleReviewUrl: z.string().max(300).optional(),
  cgv: z.literal(true),
  locale: z.enum(["fr", "en"]),
});

const refus = (erreur: string, status = 400) => NextResponse.json({ error: erreur }, { status });

/** Client inscrit par un commercial ou par l'administrateur : il crée son accès. */
export async function POST(request: Request) {
  const parsed = corps.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return refus(parsed.error.issues.some((i) => i.path[0] === "motDePasse") ? "password" : "invalidRequest");
  }
  const facturation = schemaFacturation.safeParse(parsed.data.facturation);
  if (!facturation.success) return refus(cleErreur(facturation.error));
  if (tropDeRequetes(request, "acces", 8)) return refus("rateLimit", 429);

  const e = await etablissementParJeton(parsed.data.jeton);
  if (!e || e.user_id) return refus("invalidRequest", 404);

  const lien = parsed.data.googleReviewUrl?.trim() || e.google_review_url || "";
  if (!lienAvisValide(lien)) return refus("googleLink");

  // L'identifiant est toujours l'e-mail du gérant : la confirmation prouve que c'est bien lui.
  const compte = await creerCompte(e.email_contact, parsed.data.motDePasse, e.jeton_paiement, parsed.data.locale);
  if ("erreur" in compte) return refus(compte.erreur!, compte.erreur === "accountExists" ? 409 : 400);

  const { error } = await createAdminClient()
    .from("entreprises")
    .update({ user_id: compte.userId, google_review_url: lien, facturation: facturation.data, langue: parsed.data.locale })
    .eq("id", e.id)
    .is("user_id", null);
  if (error) return refus("unavailable", 503);
  return NextResponse.json({ confirmationRequise: compte.confirmationRequise });
}
