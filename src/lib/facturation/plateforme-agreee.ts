/**
 * Point de raccordement à une plateforme agréée de facturation électronique.
 * Pour la brancher : implémenter `transmettre` avec l'API de la plateforme et
 * l'affecter à PLATEFORME. Chaque facture garde son instantané complet en base ;
 * celles marquées « non_transmise » peuvent ensuite être envoyées par lot.
 */
export interface FactureAGlisser {
  id: string;
  numero: string | null;
  montant_ht_centimes: number;
  montant_tva_centimes: number;
  montant_ttc_centimes: number;
  devise: string;
  payee_le: string;
  url_pdf: string | null;
  instantane: Record<string, unknown>;
}

export interface PlateformeAgreee {
  transmettre(facture: FactureAGlisser): Promise<{ reference: string }>;
}

export const PLATEFORME: PlateformeAgreee | null = null;
