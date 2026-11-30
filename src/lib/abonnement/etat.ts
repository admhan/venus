/** Source unique de vérité pour l'accès et les statuts affichés. */
export const JOURS_DE_GRACE = 14;
export const JOURS_AVANT_RENOUVELLEMENT = 30;

export interface ChampsAbonnement {
  statut_abonnement: "aucun" | "actif" | "impaye" | "resilie";
  periode_fin: string | null;
  resiliation_demandee: boolean;
  impaye_depuis: string | null;
  acces_manuel_jusqu_au: string | null;
  suspendu_manuellement: boolean;
  facturation: unknown;
  lien_paiement_envoye_le: string | null;
}

export type StatutVente = "en_configuration" | "en_attente_paiement" | "actif" | "a_renouveler" | "expire";
export type StatutAbonnementAffiche = "actif" | "impaye" | "resilie" | "en_attente" | "suspendu";

const JOUR = 86_400_000;

export function etatAbonnement(e: ChampsAbonnement, maintenant: Date = new Date()) {
  const t = maintenant.getTime();
  const finManuelle = e.acces_manuel_jusqu_au ? Date.parse(e.acces_manuel_jusqu_au) : 0;
  const manuel = finManuelle > t;
  const finGrace = e.impaye_depuis ? Date.parse(e.impaye_depuis) + JOURS_DE_GRACE * JOUR : 0;
  const enGrace = e.statut_abonnement === "impaye" && finGrace > t;
  const payant = e.statut_abonnement === "actif" || enGrace;
  const acces = !e.suspendu_manuellement && (manuel || payant);

  const finStripe = e.statut_abonnement !== "aucun" && e.periode_fin ? Date.parse(e.periode_fin) : 0;
  const echeance = Math.max(finStripe, finManuelle) || null;

  let statutVente: StatutVente;
  if (acces) {
    // Un accès offert/manuel, ou un abonnement résilié, arrive à terme sans se renouveler seul.
    const reconductionAuto = e.statut_abonnement === "actif" && !e.resiliation_demandee;
    const bientot = echeance !== null && echeance - t < JOURS_AVANT_RENOUVELLEMENT * JOUR;
    statutVente = e.resiliation_demandee || (!reconductionAuto && bientot) || bientot ? "a_renouveler" : "actif";
  } else if (e.statut_abonnement !== "aucun" || finManuelle > 0 || e.suspendu_manuellement) {
    statutVente = "expire";
  } else {
    statutVente = e.facturation || e.lien_paiement_envoye_le ? "en_attente_paiement" : "en_configuration";
  }

  let statutAffiche: StatutAbonnementAffiche;
  if (e.suspendu_manuellement) statutAffiche = "suspendu";
  else if (e.statut_abonnement === "impaye") statutAffiche = "impaye";
  else if (e.statut_abonnement === "actif" || manuel) statutAffiche = "actif";
  else if (e.statut_abonnement === "resilie" || finManuelle > 0) statutAffiche = "resilie";
  else statutAffiche = "en_attente";

  return {
    acces,
    statutVente,
    statutAffiche,
    echeance: echeance ? new Date(echeance) : null,
    finGrace: e.statut_abonnement === "impaye" && finGrace ? new Date(finGrace) : null,
    suspenduPourImpaye: e.statut_abonnement === "impaye" && !enGrace && !manuel,
  };
}

export const LIBELLE_STATUT_VENTE: Record<StatutVente, string> = {
  en_configuration: "En configuration",
  en_attente_paiement: "En attente de paiement",
  actif: "Actif",
  a_renouveler: "À renouveler",
  expire: "Expiré",
};

export const LIBELLE_STATUT_ABONNEMENT: Record<StatutAbonnementAffiche, string> = {
  actif: "Actif",
  impaye: "Impayé",
  resilie: "Résilié",
  en_attente: "En attente de paiement",
  suspendu: "Suspendu",
};
