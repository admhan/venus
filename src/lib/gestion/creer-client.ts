import "server-only";
import { z } from "zod";
import { insererEtablissement, slugLibre } from "@/lib/etablissement-creation";
import { enregistrerLogo } from "@/lib/logo";
import { lienAvisValide } from "@/lib/google-lien";
import { envoyerLienPaiement } from "@/lib/emails";
import { getSiteUrl } from "@/lib/site-url";
import { localizedHref } from "@/lib/i18n";
import type { Entreprise } from "@/lib/types/db";
import type { EtatAction } from "@/lib/gestion/types";

export const lienDePaiement = (e: Pick<Entreprise, "jeton_paiement" | "langue">) =>
  `${getSiteUrl()}${localizedHref(e.langue, `/paiement/${e.jeton_paiement}`)}`;

const schema = z.object({
  nom: z.string().trim().min(1).max(120),
  categorie: z.enum(["beaute", "garage", "artisans", "restauration"]),
  email: z.string().trim().email().max(200),
  langue: z.enum(["fr", "en"]),
  google: z.string().trim().max(300),
});

/** Inscription d'un client par un commercial (rendez-vous) ou par l'administrateur. */
export async function creerClient(donnees: FormData, commercialId: string | null): Promise<EtatAction> {
  const parsed = schema.safeParse(Object.fromEntries(donnees));
  if (!parsed.success) return { erreur: "Vérifiez le nom, l'e-mail du gérant et la catégorie." };
  const { nom, categorie, email, langue, google } = parsed.data;
  if (google && !lienAvisValide(google)) {
    return { erreur: "Lien d'avis Google invalide : il doit commencer par https://g.page/r/ et finir par /review." };
  }
  const prestations = donnees.getAll(`prestations-${categorie}`).map(String);
  if (!prestations.length) return { erreur: "Cochez au moins une prestation." };

  const { data: e, error } = await insererEtablissement(
    {
      slug: await slugLibre(nom),
      nom,
      categorie,
      email_contact: email.toLowerCase(),
      google_review_url: google || null,
      commercial_id: commercialId,
      langue,
    },
    prestations
  );
  if (error || !e) {
    console.error("creerClient", error?.message);
    return { erreur: "La création a échoué. Réessayez." };
  }
  const logo = donnees.get("logo");
  let avertissement = "";
  if (logo instanceof File && logo.size > 0 && !(await enregistrerLogo(e.id, logo))) {
    avertissement = " Le logo a été refusé (PNG, JPG ou WebP, 1 Mo maximum).";
  }
  return { ok: `Établissement créé. Voici le lien de paiement à transmettre au gérant.${avertissement}`, lien: lienDePaiement(e) };
}

export async function envoyerLienAuGerant(e: Entreprise): Promise<EtatAction> {
  const envoye = await envoyerLienPaiement(e, lienDePaiement(e));
  if (!envoye) return { erreur: "E-mail non envoyé (service d'envoi non configuré ou refusé). Copiez le lien.", lien: lienDePaiement(e) };
  const { createAdminClient } = await import("@/lib/supabase/admin");
  await createAdminClient().from("entreprises").update({ lien_paiement_envoye_le: new Date().toISOString() }).eq("id", e.id);
  return { ok: `Lien envoyé à ${e.email_contact}.` };
}
