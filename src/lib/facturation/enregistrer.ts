import "server-only";
import type Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe } from "@/lib/stripe/client";
import { envoyerFacture } from "@/lib/emails";
import { lireReglages } from "@/lib/reglages";
import { MENTION_FRANCHISE } from "@/lib/stripe/parametres";
import { PLATEFORME } from "@/lib/facturation/plateforme-agreee";
import { FORMULE_PAR_DEFAUT, finDuTerme } from "@/lib/abonnement/formules";
import type { Entreprise, Facture } from "@/lib/types/db";

export function abonnementDeFacture(facture: Stripe.Invoice): string | null {
  const ref = facture.parent?.subscription_details?.subscription;
  return ref ? (typeof ref === "string" ? ref : ref.id) : null;
}

/** Après chaque paiement : archive la facture, calcule la commission et l'envoie. */
export async function traiterFacturePayee(factureId: string): Promise<void> {
  const stripe = getStripe();
  const facture = await stripe.invoices.retrieve(factureId);
  const abonnementId = abonnementDeFacture(facture);
  if (facture.status !== "paid" || facture.amount_paid <= 0 || !abonnementId) return;

  const abonnement = await stripe.subscriptions.retrieve(abonnementId);
  const db = createAdminClient();
  const requete = db.from("entreprises").select("*");
  const idMeta = abonnement.metadata?.entreprise_id;
  const { data: e } = await (idMeta
    ? requete.eq("id", idMeta)
    : requete.eq("stripe_subscription_id", abonnementId)
  ).maybeSingle<Entreprise>();
  if (!e) return;

  const { vendeur, tvaActive } = await lireReglages();
  const horsTaxes = facture.total_excluding_tax ?? facture.total;
  const tva = facture.total - horsTaxes;

  const { error } = await db.from("factures").upsert(
    {
      entreprise_id: e.id,
      stripe_invoice_id: facture.id,
      numero: facture.number,
      montant_ht_centimes: horsTaxes,
      montant_tva_centimes: tva,
      montant_ttc_centimes: facture.total,
      devise: facture.currency,
      payee_le: new Date((facture.status_transitions.paid_at ?? facture.created) * 1000).toISOString(),
      url_pdf: facture.invoice_pdf,
      url_en_ligne: facture.hosted_invoice_url,
      instantane: {
        vendeur,
        acheteur: e.facturation,
        mention_tva: tvaActive ? null : MENTION_FRANCHISE,
        lignes: facture.lines.data.map((l) => ({ description: l.description, montant: l.amount, periode: l.period })),
      },
    },
    { onConflict: "stripe_invoice_id", ignoreDuplicates: true }
  );
  if (error) throw new Error(`Enregistrement facture : ${error.message}`);

  const { data: ligne, error: erreurLecture } = await db
    .from("factures")
    .select("*")
    .eq("stripe_invoice_id", facture.id)
    .single<Facture & { instantane: Record<string, unknown> }>();
  if (erreurLecture || !ligne) throw new Error(`Lecture facture : ${erreurLecture?.message}`);

  if (e.commercial_id) {
    const { data: commercial } = await db.from("commerciaux").select("taux_commission").eq("id", e.commercial_id).maybeSingle();
    if (commercial) {
      const premiereAnnee = facture.created < finDuTerme(abonnement.start_date, FORMULE_PAR_DEFAUT.dureeMois) - 86_400;
      const taux = Number(commercial.taux_commission);
      const { error: erreurCommission } = await db.from("commissions").upsert(
        {
          commercial_id: e.commercial_id,
          entreprise_id: e.id,
          facture_id: ligne.id,
          type: premiereAnnee ? "vente" : "renouvellement",
          base_centimes: horsTaxes,
          taux,
          montant_centimes: Math.round((horsTaxes * taux) / 100),
        },
        { onConflict: "facture_id", ignoreDuplicates: true }
      );
      if (erreurCommission) throw new Error(`Commission : ${erreurCommission.message}`);
    }
  }

  await envoyerFactureEnAttente(e, ligne);

  if (PLATEFORME && ligne.transmission_statut === "non_transmise") {
    try {
      const { reference } = await PLATEFORME.transmettre(ligne);
      await db.from("factures").update({ transmission_statut: "transmise", transmission_reference: reference }).eq("id", ligne.id);
    } catch (erreurTransmission) {
      console.error("Transmission à la plateforme agréée échouée", erreurTransmission);
    }
  }
}

export async function envoyerFactureEnAttente(e: Entreprise, f: Facture) {
  if (f.envoyee_le) return;
  const envoyee = await envoyerFacture(e, {
    numero: f.numero,
    montantCentimes: f.montant_ttc_centimes,
    urlPdf: f.url_pdf,
    urlEnLigne: f.url_en_ligne,
  });
  if (envoyee) {
    await createAdminClient().from("factures").update({ envoyee_le: new Date().toISOString() }).eq("id", f.id);
  }
}
