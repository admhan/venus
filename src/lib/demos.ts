import { CATEGORIES, DEMO_NEUTRE, parcoursDepuisModele } from "@/content/categories";
import type { Parcours, Texte } from "@/lib/parcours/types";

/** Établissement tel que le voit le grand public : aucune donnée de compte. */
export interface EtablissementPublic {
  nom: Texte;
  logo_url: string | null;
  couleur_primaire: string;
  couleur_fond: string;
  google_review_url: string | null;
  parcours: Parcours;
}

/** Les démos pointent vers une page Google d'exemple, quelle que soit la note. */
export const LIEN_GOOGLE_DEMO = "https://www.google.com/maps";

export function demo(cle: string): EtablissementPublic | null {
  if (cle === "neutre") {
    return {
      nom: DEMO_NEUTRE.nom,
      logo_url: null,
      couleur_primaire: DEMO_NEUTRE.couleur,
      couleur_fond: DEMO_NEUTRE.couleurFond,
      google_review_url: LIEN_GOOGLE_DEMO,
      parcours: DEMO_NEUTRE.parcours,
    };
  }
  const categorie = CATEGORIES.find((c) => c.id === cle);
  if (!categorie) return null;
  return {
    nom: { fr: categorie.demo.nom, en: categorie.demo.nom },
    logo_url: null,
    couleur_primaire: categorie.demo.couleur,
    couleur_fond: categorie.demo.couleurFond,
    google_review_url: LIEN_GOOGLE_DEMO,
    parcours: parcoursDepuisModele(categorie.id),
  };
}
