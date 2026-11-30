"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { COOKIE_EN_TANT_QUE, exigerAdmin } from "@/lib/auth/roles";
import { createAdminClient } from "@/lib/supabase/admin";
import { creerClient, envoyerLienAuGerant } from "@/lib/gestion/creer-client";
import { lienAvisValide } from "@/lib/google-lien";
import { slugifier, SLUGS_RESERVES } from "@/lib/slug";
import { parcoursDepuisModele, CATEGORIES } from "@/content/categories";
import { PAGES_LEGALES } from "@/content/legal";
import { synchroniserClientStripe } from "@/lib/stripe/abonnement";
import { getStripe } from "@/lib/stripe/client";
import { lireReglages, vendeurComplet, VENDEUR_VIDE } from "@/lib/reglages";
import type { Entreprise } from "@/lib/types/db";
import type { EtatAction } from "@/lib/gestion/types";

// Chaque action commence par exigerAdmin() : elles restent protégées même appelées directement.

const fini = (ok: string): EtatAction => {
  revalidatePath("/", "layout");
  return { ok };
};
const echec = (error: { message: string } | null, contexte: string): EtatAction | null => {
  if (!error) return null;
  console.error(contexte, error.message);
  return { erreur: "L'enregistrement a échoué." };
};

async function charger(id: string) {
  const { data } = await createAdminClient().from("entreprises").select("*").eq("id", id).maybeSingle<Entreprise>();
  return data;
}

export async function agirEnTantQue(id: string) {
  await exigerAdmin();
  (await cookies()).set(COOKIE_EN_TANT_QUE, id, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 3600 });
  redirect("/dashboard");
}

export async function creerEtablissement(donnees: FormData): Promise<EtatAction> {
  await exigerAdmin();
  const resultat = await creerClient(donnees, String(donnees.get("commercial_id") || "") || null);
  revalidatePath("/admin");
  return resultat;
}

const fiche = z.object({
  nom: z.string().trim().min(1).max(120),
  slug: z.string().trim().min(1).max(60),
  categorie: z.enum(["beaute", "garage", "artisans", "restauration"]),
  email_contact: z.string().trim().email(),
  google_review_url: z.string().trim().max(300),
});

export async function modifierEtablissement(id: string, donnees: FormData): Promise<EtatAction> {
  await exigerAdmin();
  const parsed = fiche.safeParse(Object.fromEntries(donnees));
  const actuel = await charger(id);
  if (!parsed.success || !actuel) return { erreur: "Vérifiez les champs." };
  const slug = slugifier(parsed.data.slug);
  if (!slug || SLUGS_RESERVES.has(slug)) return { erreur: "Cette adresse est réservée." };
  const lien = parsed.data.google_review_url;
  if (lien && !lienAvisValide(lien)) return { erreur: "Lien d'avis Google invalide (https://g.page/r/…/review)." };

  const { error } = await createAdminClient()
    .from("entreprises")
    .update({
      ...parsed.data,
      slug,
      google_review_url: lien || null,
      // Changer de catégorie repart du modèle de la nouvelle catégorie.
      ...(parsed.data.categorie !== actuel.categorie ? { parcours: parcoursDepuisModele(parsed.data.categorie) } : {}),
    })
    .eq("id", id);
  if (error?.code === "23505") return { erreur: "Cette adresse est déjà prise." };
  return echec(error, "modifierEtablissement") ?? fini("Enregistré.");
}

export async function reattribuer(id: string, donnees: FormData): Promise<EtatAction> {
  await exigerAdmin();
  const commercialId = String(donnees.get("commercial_id") || "") || null;
  const { error } = await createAdminClient().from("entreprises").update({ commercial_id: commercialId }).eq("id", id);
  return echec(error, "reattribuer") ?? fini("Client réattribué. Les prochaines commissions iront à ce commercial.");
}

export async function basculerSuspension(id: string, suspendre: boolean): Promise<EtatAction> {
  await exigerAdmin();
  const { error } = await createAdminClient().from("entreprises").update({ suspendu_manuellement: suspendre }).eq("id", id);
  return echec(error, "suspension") ?? fini(suspendre ? "Établissement suspendu." : "Suspension levée.");
}

export async function prolongerAcces(id: string, donnees: FormData): Promise<EtatAction> {
  await exigerAdmin();
  const saisie = String(donnees.get("jusqu_au") || "");
  if (saisie && !/^\d{4}-\d{2}-\d{2}$/.test(saisie)) return { erreur: "Date invalide." };
  const { error } = await createAdminClient()
    .from("entreprises")
    .update({ acces_manuel_jusqu_au: saisie ? `${saisie}T21:59:59Z` : null })
    .eq("id", id);
  return echec(error, "prolonger") ?? fini(saisie ? "Accès accordé jusqu'à cette date." : "Accès manuel retiré.");
}

export async function envoyerLienPaiementAdmin(id: string): Promise<EtatAction> {
  await exigerAdmin();
  const e = await charger(id);
  return e ? envoyerLienAuGerant(e) : { erreur: "Établissement introuvable." };
}

// ─── Commerciaux ───────────────────────────────────────────────────────────

const taux = z.coerce.number().min(0).max(100);

export async function creerCommercial(donnees: FormData): Promise<EtatAction> {
  await exigerAdmin();
  const parsed = z
    .object({ nom: z.string().trim().min(1).max(120), email: z.string().trim().toLowerCase().email(), taux })
    .safeParse(Object.fromEntries(donnees));
  if (!parsed.success) return { erreur: "Vérifiez le nom, l'e-mail et le taux." };

  const db = createAdminClient();
  const motDePasse = randomBytes(12).toString("base64url");
  const { data, error } = await db.auth.admin.createUser({ email: parsed.data.email, password: motDePasse, email_confirm: true });
  if (error || !data.user) {
    console.error("creerCommercial", error?.message);
    return { erreur: "Impossible de créer le compte (cet e-mail a-t-il déjà un compte ?)." };
  }
  const { error: erreurInsertion } = await db.from("commerciaux").insert({
    user_id: data.user.id,
    nom: parsed.data.nom,
    email: parsed.data.email,
    taux_commission: parsed.data.taux,
    code_parrainage: `${slugifier(parsed.data.nom).slice(0, 12) || "com"}-${randomBytes(3).toString("hex")}`,
  });
  if (erreurInsertion) {
    await db.auth.admin.deleteUser(data.user.id);
    return echec(erreurInsertion, "creerCommercial")!;
  }
  revalidatePath("/admin/commerciaux");
  return { ok: "Compte créé. Transmettez ce mot de passe provisoire (affiché une seule fois), à changer via « Mot de passe oublié ».", lien: motDePasse };
}

export async function modifierCommercial(id: string, donnees: FormData): Promise<EtatAction> {
  await exigerAdmin();
  const valeur = taux.safeParse(donnees.get("taux"));
  if (!valeur.success) return { erreur: "Taux entre 0 et 100." };
  const { error } = await createAdminClient().from("commerciaux").update({ taux_commission: valeur.data }).eq("id", id);
  return echec(error, "modifierCommercial") ?? fini("Taux enregistré (appliqué aux prochaines factures).");
}

export async function activerCommercial(id: string, actif: boolean): Promise<EtatAction> {
  await exigerAdmin();
  const { error } = await createAdminClient().from("commerciaux").update({ actif }).eq("id", id);
  return echec(error, "activerCommercial") ?? fini(actif ? "Commercial réactivé." : "Commercial désactivé : il n'a plus accès à son espace.");
}

export async function marquerPayees(commercialId: string, donnees: FormData): Promise<EtatAction> {
  await exigerAdmin();
  const ids = donnees.getAll("commission").map(String);
  if (!ids.length) return { erreur: "Cochez au moins une commission." };
  const { error } = await createAdminClient()
    .from("commissions")
    .update({ statut: "payee", payee_le: new Date().toISOString() })
    .eq("commercial_id", commercialId)
    .eq("statut", "due")
    .in("id", ids);
  return echec(error, "marquerPayees") ?? fini("Commissions marquées comme payées.");
}

// ─── Réglages ──────────────────────────────────────────────────────────────

async function enregistrerReglage(cle: string, valeur: unknown) {
  return createAdminClient().from("reglages").upsert({ cle, valeur, maj_le: new Date().toISOString() }, { onConflict: "cle" });
}

export async function enregistrerPrix(donnees: FormData): Promise<EtatAction> {
  await exigerAdmin();
  const prix: Record<string, number> = {};
  for (const c of CATEGORIES) {
    const euros = Number(String(donnees.get(c.id)).replace(",", "."));
    if (!Number.isFinite(euros) || euros < 10 || euros > 100000) return { erreur: `Prix invalide : ${c.nom.fr}.` };
    prix[c.id] = Math.round(euros * 100);
  }
  const { error } = await enregistrerReglage("prix", prix);
  return echec(error, "prix") ?? fini("Prix enregistrés. Ils s'appliquent aux nouveaux abonnements.");
}

export async function enregistrerVendeur(donnees: FormData): Promise<EtatAction> {
  await exigerAdmin();
  const vendeur = Object.fromEntries(
    Object.keys(VENDEUR_VIDE).map((cle) => [cle, String(donnees.get(cle) ?? "").trim().slice(0, 400)])
  );
  const { error } = await enregistrerReglage("vendeur", vendeur);
  return echec(error, "vendeur") ?? fini("Enregistré. Pensez à « Mettre à jour les abonnements existants ».");
}

export async function enregistrerTva(donnees: FormData): Promise<EtatAction> {
  await exigerAdmin();
  const { error } = await enregistrerReglage("tva", { active: donnees.get("active") === "on" });
  return echec(error, "tva") ?? fini("Enregistré. Pensez à « Mettre à jour les abonnements existants ».");
}

/** Reporte mentions et réglage de TVA sur les abonnements en cours. */
export async function appliquerAuxAbonnements(): Promise<EtatAction> {
  await exigerAdmin();
  const { tvaActive, vendeur } = await lireReglages();
  if (!vendeurComplet(vendeur)) return { erreur: "Complétez d'abord les informations du vendeur." };
  const { data } = await createAdminClient()
    .from("entreprises")
    .select("*")
    .in("statut_abonnement", ["actif", "impaye"])
    .not("stripe_subscription_id", "is", null);
  let ok = 0;
  const echecs: string[] = [];
  for (const e of (data ?? []) as Entreprise[]) {
    try {
      await synchroniserClientStripe(e);
      await getStripe().subscriptions.update(e.stripe_subscription_id!, {
        automatic_tax: { enabled: tvaActive },
        proration_behavior: "none",
      });
      ok++;
    } catch (error) {
      console.error("appliquerAuxAbonnements", e.id, error);
      echecs.push(e.nom);
    }
  }
  return echecs.length ? { erreur: `${ok} mis à jour. Échec pour : ${echecs.join(", ")}.` } : fini(`${ok} abonnement(s) mis à jour.`);
}

export async function enregistrerPageLegale(donnees: FormData): Promise<EtatAction> {
  await exigerAdmin();
  const parsed = z
    .object({
      cle: z.enum(PAGES_LEGALES),
      langue: z.enum(["fr", "en"]),
      titre: z.string().trim().min(1).max(200),
      contenu: z.string().trim().min(1).max(60000),
    })
    .safeParse(Object.fromEntries(donnees));
  if (!parsed.success) return { erreur: "Le titre et le texte sont obligatoires." };
  const { error } = await createAdminClient()
    .from("pages_legales")
    .upsert({ ...parsed.data, maj_le: new Date().toISOString() }, { onConflict: "cle,langue" });
  return echec(error, "page légale") ?? fini("Page enregistrée et publiée.");
}
