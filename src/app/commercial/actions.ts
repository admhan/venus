"use server";

import { revalidatePath } from "next/cache";
import { exigerCommercial } from "@/lib/auth/roles";
import { createAdminClient } from "@/lib/supabase/admin";
import { creerClient, envoyerLienAuGerant } from "@/lib/gestion/creer-client";
import type { Entreprise } from "@/lib/types/db";
import type { EtatAction } from "@/lib/gestion/types";

export async function inscrireClient(donnees: FormData): Promise<EtatAction> {
  const commercial = await exigerCommercial();
  const resultat = await creerClient(donnees, commercial.id);
  revalidatePath("/commercial");
  return resultat;
}

export async function envoyerLien(id: string): Promise<EtatAction> {
  const commercial = await exigerCommercial();
  // Filtre sur le commercial : impossible d'agir sur le client d'un collègue.
  const { data } = await createAdminClient()
    .from("entreprises")
    .select("*")
    .eq("id", id)
    .eq("commercial_id", commercial.id)
    .maybeSingle<Entreprise>();
  if (!data) return { erreur: "Client introuvable." };
  const resultat = await envoyerLienAuGerant(data);
  revalidatePath("/commercial");
  return resultat;
}
