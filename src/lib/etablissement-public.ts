import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { etatAbonnement } from "@/lib/abonnement/etat";
import { parcoursDepuisModele } from "@/content/categories";
import type { Entreprise } from "@/lib/types/db";
import type { EtablissementPublic } from "@/lib/demos";
import type { Langue } from "@/lib/parcours/types";

/** Renvoie l'établissement seulement si son accès est ouvert. */
export async function chargerEtablissementPublic(
  slug: string
): Promise<(EtablissementPublic & { id: string; langue: Langue }) | null> {
  if (!isSupabaseConfigured()) return null;
  const { data, error } = await createAdminClient()
    .from("entreprises")
    .select("*")
    .eq("slug", slug)
    .maybeSingle<Entreprise>();
  if (error) throw new Error(`Lecture établissement impossible : ${error.message}`);
  if (!data || !etatAbonnement(data).acces) return null;

  return {
    id: data.id,
    langue: data.langue === "en" ? "en" : "fr",
    nom: { fr: data.nom, en: data.nom },
    logo_url: data.logo_url,
    couleur_primaire: data.couleur_primaire,
    couleur_fond: data.couleur_fond,
    google_review_url: data.google_review_url,
    parcours: data.parcours ?? parcoursDepuisModele(data.categorie),
  };
}
