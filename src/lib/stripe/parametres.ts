/** Construction des objets envoyés à Stripe (fonctions pures, donc testables). */
import type Stripe from "stripe";
import { FORMULE_PAR_DEFAUT, montantEcheance } from "@/lib/abonnement/formules";
import type { Facturation } from "@/lib/types/db";
import type { Reglages, Vendeur } from "@/lib/reglages";

export const MENTION_FRANCHISE = "TVA non applicable, art. 293 B du CGI";

export function piedDeFacture(vendeur: Vendeur, tvaActive: boolean): string {
  return [
    [vendeur.nom, vendeur.forme_juridique, vendeur.adresse].filter(Boolean).join(" — "),
    [vendeur.siren && `SIREN ${vendeur.siren}`, vendeur.immatriculation, vendeur.email, vendeur.telephone]
      .filter(Boolean)
      .join(" — "),
    "Nature de l'opération : prestation de services.",
    tvaActive ? "" : MENTION_FRANCHISE,
    "Facture payable à réception. Pas d'escompte pour paiement anticipé. En cas de retard : pénalités au taux de trois fois le taux d'intérêt légal et indemnité forfaitaire de 40 € pour frais de recouvrement (art. L441-10 et D441-5 du Code de commerce).",
    vendeur.mentions_complementaires,
  ]
    .filter(Boolean)
    .join("\n");
}

export function parametresClient(
  facturation: Facturation,
  reglages: Pick<Reglages, "vendeur" | "tvaActive">,
  langue: "fr" | "en"
): Stripe.CustomerUpdateParams & { name: string; email: string } {
  const champs = [
    { name: facturation.pays === "FR" ? "SIREN / SIRET client" : "N° d'immatriculation", value: facturation.siret },
    { name: "Représentant", value: facturation.representant.slice(0, 140) },
    ...(facturation.tva_intra ? [{ name: "TVA intracom. client", value: facturation.tva_intra }] : []),
  ];
  return {
    name: facturation.raison_sociale,
    email: facturation.email_facturation,
    address: {
      line1: facturation.adresse,
      postal_code: facturation.code_postal,
      city: facturation.ville,
      country: facturation.pays,
    },
    preferred_locales: [langue],
    invoice_settings: { custom_fields: champs, footer: piedDeFacture(reglages.vendeur, reglages.tvaActive) },
  };
}

export function parametresSession(options: {
  clientId: string;
  entrepriseId: string;
  totalCentimes: number;
  echeances: number;
  nomProduit: string;
  tvaActive: boolean;
  locale: "fr" | "en";
  successUrl: string;
  cancelUrl: string;
}): Stripe.Checkout.SessionCreateParams {
  const { echeances } = options;
  const metadata = {
    entreprise_id: options.entrepriseId,
    formule: FORMULE_PAR_DEFAUT.id,
    echeances: String(echeances),
  };
  const fraction = echeances > 1 ? (options.locale === "en" ? ` (${echeances} instalments)` : ` (paiement en ${echeances} fois)`) : "";

  return {
    mode: "subscription",
    customer: options.clientId,
    locale: options.locale,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "eur",
          unit_amount: montantEcheance(options.totalCentimes, echeances),
          // En 1 fois : un prélèvement par an. En plusieurs fois : mensuel, interrompu
          // après la dernière échéance jusqu'à l'anniversaire (voir echeancier.ts).
          recurring: { interval: "month", interval_count: echeances === 1 ? FORMULE_PAR_DEFAUT.dureeMois : 1 },
          tax_behavior: "exclusive",
          product_data: { name: `${options.nomProduit}${fraction}`, tax_code: "txcd_10103001" },
        },
      },
    ],
    ...(options.tvaActive ? { automatic_tax: { enabled: true } } : {}),
    metadata,
    subscription_data: { metadata },
    success_url: options.successUrl,
    cancel_url: options.cancelUrl,
  };
}
