import "server-only";
import type Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe } from "@/lib/stripe/client";
import { parametresClient, parametresSession } from "@/lib/stripe/parametres";
import { appliquerEcheancier, listerFactures } from "@/lib/stripe/echeancier";
import { FORMULE_PAR_DEFAUT, debutDuTerme, finDuTerme } from "@/lib/abonnement/formules";
import { lireReglages } from "@/lib/reglages";
import { categorieParId } from "@/content/categories";
import { getSiteUrl } from "@/lib/site-url";
import { localizedHref, type Locale } from "@/lib/i18n";
import type { Entreprise } from "@/lib/types/db";

const iso = (secondes: number) => new Date(secondes * 1000).toISOString();

export class ErreurPaiement extends Error {
  constructor(public cle: "vatInvalid" | "unavailable" | "alreadyActive") {
    super(cle);
  }
}

/** Crée ou met à jour le client Stripe : ses informations figurent sur chaque facture. */
export async function synchroniserClientStripe(e: Entreprise): Promise<string> {
  if (!e.facturation) throw new ErreurPaiement("unavailable");
  const stripe = getStripe();
  const reglages = await lireReglages();
  const params = parametresClient(e.facturation, reglages, e.langue);

  let clientId = e.stripe_customer_id;
  if (clientId) {
    await stripe.customers.update(clientId, params);
  } else {
    clientId = (await stripe.customers.create({ ...(params as Stripe.CustomerCreateParams), metadata: { entreprise_id: e.id } })).id;
    await createAdminClient().from("entreprises").update({ stripe_customer_id: clientId }).eq("id", e.id);
  }

  const numero = e.facturation.tva_intra;
  const existants = (await stripe.customers.listTaxIds(clientId, { limit: 10 })).data;
  for (const ancien of existants.filter((t) => t.value !== numero)) {
    await stripe.customers.deleteTaxId(clientId, ancien.id);
  }
  if (numero && e.facturation.pays !== "FR" && !existants.some((t) => t.value === numero)) {
    try {
      await stripe.customers.createTaxId(clientId, { type: "eu_vat", value: numero });
    } catch (error) {
      console.error("Numéro de TVA refusé par Stripe", error);
      if (/^(AT|BE|BG|CY|CZ|DE|DK|EE|ES|FI|GR|HR|HU|IE|IT|LT|LU|LV|MT|NL|PL|PT|RO|SE|SI|SK)$/.test(e.facturation.pays)) {
        throw new ErreurPaiement("vatInvalid");
      }
    }
  }
  return clientId;
}

export async function creerSessionPaiement(e: Entreprise, echeances: number, locale: Locale): Promise<string> {
  const reglages = await lireReglages();
  const stripe = getStripe();

  if (e.stripe_subscription_id) {
    const actuel = await stripe.subscriptions.retrieve(e.stripe_subscription_id).catch(() => null);
    if (actuel && !["canceled", "incomplete_expired"].includes(actuel.status)) {
      throw new ErreurPaiement("alreadyActive");
    }
  }

  const clientId = await synchroniserClientStripe(e);
  const categorie = categorieParId(e.categorie);
  const base = `${getSiteUrl()}`;
  const session = await stripe.checkout.sessions.create(
    parametresSession({
      clientId,
      entrepriseId: e.id,
      totalCentimes: reglages.prix[categorie.id],
      echeances,
      nomProduit: `${locale === "en" ? "Starnote yearly subscription" : "Abonnement annuel Starnote"} — ${categorie.nom[locale]}`,
      tvaActive: reglages.tvaActive,
      locale,
      successUrl: `${base}${localizedHref(locale, "/inscription/succes")}?session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${base}${localizedHref(locale, `/paiement/${e.jeton_paiement}`)}`,
    })
  );
  return session.url!;
}

/**
 * Recalcule l'état d'un abonnement à partir de Stripe. Sans effet de bord si
 * rien n'a changé : peut être appelée dans n'importe quel ordre et plusieurs fois.
 */
export async function synchroniserAbonnement(abonnementId: string): Promise<void> {
  const stripe = getStripe();
  const abonnement = await stripe.subscriptions.retrieve(abonnementId);
  const db = createAdminClient();

  const requete = db.from("entreprises").select("*");
  const idMeta = abonnement.metadata?.entreprise_id;
  const { data: e, error } = await (idMeta
    ? requete.eq("id", idMeta)
    : requete.eq("stripe_subscription_id", abonnementId)
  ).maybeSingle<Entreprise>();
  if (error) throw new Error(`Lecture établissement : ${error.message}`);
  if (!e) return;

  const termine = ["canceled", "incomplete_expired"].includes(abonnement.status);
  if (abonnement.status === "incomplete") return;
  // La fin d'un ancien abonnement ne doit pas écraser celui qui l'a remplacé.
  if (termine && e.stripe_subscription_id && e.stripe_subscription_id !== abonnementId) return;

  const factures = await listerFactures(stripe, abonnementId);
  await appliquerEcheancier(stripe, abonnement, factures);

  const enEchec = factures.some((f) => f.status === "uncollectible" || (f.status === "open" && f.attempt_count > 0));
  const statut = termine
    ? "resilie"
    : enEchec || ["past_due", "unpaid"].includes(abonnement.status)
      ? "impaye"
      : "actif";

  const reference = Math.max(abonnement.start_date, ...factures.map((f) => f.created));
  const debut = debutDuTerme(abonnement.start_date, reference, FORMULE_PAR_DEFAUT.dureeMois);

  const { error: erreurMaj } = await db
    .from("entreprises")
    .update({
      stripe_subscription_id: abonnementId,
      stripe_customer_id: String(abonnement.customer),
      echeances: Number(abonnement.metadata?.echeances || 1),
      statut_abonnement: statut,
      periode_debut: iso(debut),
      periode_fin: iso(termine ? (abonnement.ended_at ?? reference) : finDuTerme(debut, FORMULE_PAR_DEFAUT.dureeMois)),
      resiliation_demandee: !termine && Boolean(abonnement.cancel_at || abonnement.cancel_at_period_end),
      impaye_depuis: statut === "impaye" ? (e.impaye_depuis ?? new Date().toISOString()) : null,
    })
    .eq("id", e.id);
  if (erreurMaj) throw new Error(`Mise à jour abonnement : ${erreurMaj.message}`);
}

/** Résiliation à la fin de l'année en cours (les échéances restantes sont prélevées). */
export async function demanderResiliation(e: Entreprise, resilier: boolean) {
  if (!e.stripe_subscription_id || !e.periode_fin) throw new ErreurPaiement("unavailable");
  await getStripe().subscriptions.update(e.stripe_subscription_id, {
    cancel_at: resilier ? Math.floor(Date.parse(e.periode_fin) / 1000) : "",
    proration_behavior: "none",
  });
  await synchroniserAbonnement(e.stripe_subscription_id);
}

export async function factureEnAttente(e: Entreprise): Promise<string | null> {
  if (!e.stripe_subscription_id) return null;
  const { data } = await getStripe().invoices.list({ subscription: e.stripe_subscription_id, status: "open", limit: 1 });
  return data[0]?.hosted_invoice_url ?? null;
}
