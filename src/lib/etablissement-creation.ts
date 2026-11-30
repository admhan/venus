import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { parcoursDepuisModele, type IdCategorie } from "@/content/categories";
import { slugifier, SLUGS_RESERVES } from "@/lib/slug";
import type { Entreprise } from "@/lib/types/db";

/** Trouve une adresse libre à partir du nom (suffixe -2, -3… si nécessaire). */
export async function slugLibre(base: string): Promise<string> {
  const racine = slugifier(base) || "etablissement";
  const db = createAdminClient();
  for (let i = 1; i < 50; i++) {
    const slug = i === 1 ? racine : `${racine}-${i}`;
    if (SLUGS_RESERVES.has(slug)) continue;
    const { data, error } = await db.from("entreprises").select("id").eq("slug", slug).maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return slug;
  }
  return `${racine}-${Date.now()}`;
}

export async function insererEtablissement(
  champs: Partial<Entreprise> & { slug: string; nom: string; email_contact: string; categorie: IdCategorie },
  prestations?: string[]
) {
  return createAdminClient()
    .from("entreprises")
    .insert({
      couleur_primaire: "#2f5597",
      parcours: parcoursDepuisModele(champs.categorie, prestations),
      statut: "en_attente_paiement",
      ...champs,
    })
    .select("*")
    .single<Entreprise>();
}
