/**
 * Paiement fractionné : abonnement mensuel qui, dès que la dernière échéance de
 * l'année est émise, est mis en pause (période « d'essai » Stripe, sans débit)
 * jusqu'à la date anniversaire. La même règle s'applique chaque année.
 */
import type Stripe from "stripe";
import { FORMULE_PAR_DEFAUT, debutDuTerme, finDuTerme } from "@/lib/abonnement/formules";

export async function listerFactures(stripe: Stripe, abonnementId: string): Promise<Stripe.Invoice[]> {
  return (await stripe.invoices.list({ subscription: abonnementId, limit: 100 })).data;
}

export async function appliquerEcheancier(
  stripe: Stripe,
  abonnement: Stripe.Subscription,
  factures: Stripe.Invoice[]
): Promise<boolean> {
  const echeances = Number(abonnement.metadata?.echeances || 1);
  if (echeances <= 1 || ["canceled", "incomplete", "incomplete_expired"].includes(abonnement.status)) return false;

  // Seules les échéances automatiques comptent (pas une facture ajoutée à la main).
  const payantes = factures.filter(
    (f) => f.amount_due > 0 && f.status !== "void" && ["subscription_create", "subscription_cycle"].includes(f.billing_reason ?? "")
  );
  if (!payantes.length) return false;

  const derniere = Math.max(...payantes.map((f) => f.created));
  const debut = debutDuTerme(abonnement.start_date, derniere, FORMULE_PAR_DEFAUT.dureeMois);
  const duTerme = payantes.filter((f) => f.created >= debut - 86_400);
  if (duTerme.length < echeances) return false;

  const anniversaire = finDuTerme(debut, FORMULE_PAR_DEFAUT.dureeMois);
  if (abonnement.trial_end === anniversaire) return false;

  await stripe.subscriptions.update(abonnement.id, { trial_end: anniversaire, proration_behavior: "none" });
  return true;
}
