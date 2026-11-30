import type { ChampsAbonnement } from "@/lib/abonnement/etat";
import type { Langue, Parcours } from "@/lib/parcours/types";
import type { IdCategorie } from "@/content/categories";

export interface Facturation {
  raison_sociale: string;
  adresse: string;
  code_postal: string;
  ville: string;
  pays: string;
  siret: string;
  email_facturation: string;
  tva_intra: string;
  representant: string;
}

export interface Entreprise extends ChampsAbonnement {
  id: string;
  user_id: string | null;
  slug: string;
  nom: string;
  categorie: IdCategorie;
  parcours: Parcours | null;
  logo_url: string | null;
  couleur_primaire: string;
  couleur_fond: string;
  google_review_url: string | null;
  email_contact: string;
  langue: Langue;
  commercial_id: string | null;
  jeton_paiement: string;
  facturation: Facturation | null;
  echeances: number;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  periode_debut: string | null;
  cgv_acceptees_le: string | null;
  created_at: string;
}

export interface Commercial {
  id: string;
  user_id: string | null;
  nom: string;
  email: string;
  taux_commission: number;
  actif: boolean;
  code_parrainage: string;
  created_at: string;
}

export interface Commission {
  id: string;
  commercial_id: string;
  entreprise_id: string | null;
  facture_id: string | null;
  type: "vente" | "renouvellement";
  base_centimes: number;
  taux: number;
  montant_centimes: number;
  statut: "due" | "payee" | "annulee";
  payee_le: string | null;
  created_at: string;
}

export interface Facture {
  id: string;
  entreprise_id: string | null;
  stripe_invoice_id: string;
  numero: string | null;
  montant_ht_centimes: number;
  montant_tva_centimes: number;
  montant_ttc_centimes: number;
  devise: string;
  payee_le: string;
  url_pdf: string | null;
  url_en_ligne: string | null;
  envoyee_le: string | null;
  transmission_statut: string;
}
