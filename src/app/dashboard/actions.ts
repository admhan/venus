"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { COOKIE_EN_TANT_QUE, exigerEtablissement, getContexteEtablissement } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { schemaParcours, tousLesTextes } from "@/lib/parcours/schema";
import { identifiantsValides } from "@/lib/parcours/validation";
import { completerTraductions } from "@/lib/ai/traduire";
import { enregistrerLogo } from "@/lib/logo";
import { lienAvisValide } from "@/lib/google-lien";
import { FORMAT_COULEUR } from "@/lib/couleurs";
import { demanderResiliation, factureEnAttente } from "@/lib/stripe/abonnement";
import { getStripe } from "@/lib/stripe/client";
import { getSiteUrl } from "@/lib/site-url";
import { localizedHref } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/i18n-server";
import type { Parcours } from "@/lib/parcours/types";

const rafraichir = () => revalidatePath("/dashboard", "layout");

export type ResultatParcours =
  | { ok: true; parcours: Parcours }
  | { ok: false; erreur: "errorInvalid" | "errorEmpty" | "errorTranslation" | "errorNoService" };

export async function sauvegarderParcours(brut: unknown): Promise<ResultatParcours> {
  const { entreprise, db } = await exigerEtablissement();
  const parsed = schemaParcours.safeParse(brut);
  if (!parsed.success) {
    const sansPrestation = parsed.error.issues.some((i) => i.path[0] === "prestations" && i.code === "too_small" && i.path.length === 1);
    return { ok: false, erreur: sansPrestation ? "errorNoService" : "errorInvalid" };
  }
  const parcours = parsed.data;
  if (!identifiantsValides(parcours)) return { ok: false, erreur: "errorInvalid" };
  if (tousLesTextes(parcours).some((t) => !t.fr && !t.en)) return { ok: false, erreur: "errorEmpty" };
  if (!(await completerTraductions(parcours))) return { ok: false, erreur: "errorTranslation" };

  const { error } = await db.from("entreprises").update({ parcours }).eq("id", entreprise.id);
  if (error) return { ok: false, erreur: "errorInvalid" };
  rafraichir();
  return { ok: true, parcours };
}

const schemaReglagesEtablissement = z.object({
  nom: z.string().trim().min(1).max(120),
  couleur_primaire: z.string().regex(FORMAT_COULEUR),
  couleur_fond: z.string().regex(FORMAT_COULEUR),
  google_review_url: z.string().trim().max(300),
  email_contact: z.string().trim().email().max(200),
  langue: z.enum(["fr", "en"]),
});

export async function sauvegarderParametres(brut: unknown) {
  const { entreprise, db } = await exigerEtablissement();
  const parsed = schemaReglagesEtablissement.safeParse(brut);
  if (!parsed.success) return { erreur: "invalidRequest" as const };
  if (!lienAvisValide(parsed.data.google_review_url)) return { erreur: "googleLink" as const };
  const { error } = await db.from("entreprises").update(parsed.data).eq("id", entreprise.id);
  if (error) return { erreur: "unavailable" as const };
  rafraichir();
  return { erreur: null };
}

export async function televerserLogo(formData: FormData) {
  const { entreprise } = await exigerEtablissement();
  const fichier = formData.get("logo");
  const url = fichier instanceof File ? await enregistrerLogo(entreprise.id, fichier) : null;
  if (!url) return { erreur: "logo" as const };
  rafraichir();
  return { url };
}

export async function retirerLogo() {
  const { entreprise, db } = await exigerEtablissement();
  await db.from("entreprises").update({ logo_url: null }).eq("id", entreprise.id);
  rafraichir();
}

export async function changerResiliation(resilier: boolean): Promise<{ ok: boolean }> {
  const { entreprise } = await exigerEtablissement();
  try {
    await demanderResiliation(entreprise, resilier);
  } catch (error) {
    console.error("résiliation", error);
    return { ok: false };
  }
  rafraichir();
  return { ok: true };
}

/** Renvoie l'adresse Stripe sécurisée pour régler ou changer de carte. */
export async function lienStripe(type: "facture" | "carte"): Promise<{ url: string | null }> {
  const { entreprise } = await exigerEtablissement();
  try {
    if (type === "facture") return { url: await factureEnAttente(entreprise) };
    if (!entreprise.stripe_customer_id) return { url: null };
    const session = await getStripe().billingPortal.sessions.create({
      customer: entreprise.stripe_customer_id,
      // Uniquement la carte : une résiliation depuis le portail Stripe couperait les échéances dues.
      flow_data: { type: "payment_method_update" },
      return_url: `${getSiteUrl()}${localizedHref(await getRequestLocale(), "/dashboard/abonnement")}`,
    });
    return { url: session.url };
  } catch (error) {
    console.error("lienStripe", error);
    return { url: null };
  }
}

export async function quitterEspace() {
  const { enTantQue } = await getContexteEtablissement();
  (await cookies()).delete(COOKIE_EN_TANT_QUE);
  if (enTantQue) redirect("/admin");
  await (await createClient()).auth.signOut();
  redirect(localizedHref(await getRequestLocale(), "/connexion"));
}
