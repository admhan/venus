import "server-only";
import { cache } from "react";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { CATEGORIES, type IdCategorie } from "@/content/categories";

export interface Vendeur {
  nom: string;
  forme_juridique: string;
  adresse: string;
  siren: string;
  immatriculation: string;
  email: string;
  telephone: string;
  mentions_complementaires: string;
}

export interface Reglages {
  prix: Record<IdCategorie, number>;
  tvaActive: boolean;
  vendeur: Vendeur;
}

export const VENDEUR_VIDE: Vendeur = {
  nom: "",
  forme_juridique: "",
  adresse: "",
  siren: "",
  immatriculation: "",
  email: "",
  telephone: "",
  mentions_complementaires: "",
};

export function vendeurComplet(v: Vendeur): boolean {
  return Boolean(v.nom && v.adresse && v.siren && v.email);
}

export const lireReglages = cache(async (): Promise<Reglages> => {
  const prix = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.prixAnnuelCentimes])) as Reglages["prix"];
  const reglages: Reglages = { prix, tvaActive: false, vendeur: { ...VENDEUR_VIDE } };
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) return reglages;

  const { data, error } = await createAdminClient().from("reglages").select("cle, valeur");
  if (error) console.error("reglages: lecture impossible", error.message);
  for (const ligne of data ?? []) {
    if (ligne.cle === "prix") Object.assign(reglages.prix, ligne.valeur);
    if (ligne.cle === "tva") reglages.tvaActive = ligne.valeur?.active === true;
    if (ligne.cle === "vendeur") Object.assign(reglages.vendeur, ligne.valeur);
  }
  return reglages;
});
