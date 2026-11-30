import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { localizedHref } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/i18n-server";
import type { Commercial, Entreprise } from "@/lib/types/db";

export const COOKIE_EN_TANT_QUE = "agir_comme";

export const getUtilisateur = cache(async (): Promise<User | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user;
});

/** Administrateur = adresse confirmée présente dans la variable ADMIN_EMAILS. */
export function estAdmin(user: User | null): boolean {
  if (!user?.email || !user.email_confirmed_at) return false;
  return (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
    .includes(user.email.toLowerCase());
}

export const getCommercial = cache(async (userId: string): Promise<Commercial | null> => {
  const { data, error } = await createAdminClient()
    .from("commerciaux")
    .select("*")
    .eq("user_id", userId)
    .eq("actif", true)
    .maybeSingle<Commercial>();
  if (error) throw new Error(`Lecture commercial : ${error.message}`);
  return data;
});

async function versConnexion(): Promise<never> {
  redirect(localizedHref(await getRequestLocale(), "/connexion"));
}

export async function exigerAdmin(): Promise<User> {
  const user = await getUtilisateur();
  if (!user) return versConnexion();
  if (!estAdmin(user)) redirect("/espace");
  return user;
}

export async function exigerCommercial(): Promise<Commercial> {
  const user = await getUtilisateur();
  if (!user) return versConnexion();
  const commercial = await getCommercial(user.id);
  if (!commercial) redirect("/espace");
  return commercial;
}

/**
 * Établissement sur lequel porte l'espace client. TOUTE lecture ou écriture de
 * cet espace passe par ici : le client n'accède qu'au sien ; l'administrateur
 * peut en ouvrir un autre « en tant que ».
 */
export async function getContexteEtablissement(): Promise<{
  user: User;
  entreprise: Entreprise | null;
  enTantQue: boolean;
}> {
  const user = await getUtilisateur();
  if (!user) return versConnexion();
  const db = createAdminClient();

  const cible = (await cookies()).get(COOKIE_EN_TANT_QUE)?.value;
  if (cible && estAdmin(user)) {
    const { data } = await db.from("entreprises").select("*").eq("id", cible).maybeSingle<Entreprise>();
    if (data) return { user, entreprise: data, enTantQue: true };
  }

  const { data, error } = await db
    .from("entreprises")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1);
  if (error) throw new Error(`Lecture établissement : ${error.message}`);
  return { user, entreprise: (data?.[0] as Entreprise) ?? null, enTantQue: false };
}

/** Pour les actions : échoue si aucun établissement n'est accessible. */
export async function exigerEtablissement() {
  const contexte = await getContexteEtablissement();
  if (!contexte.entreprise) throw new Error("Établissement introuvable");
  return { ...contexte, entreprise: contexte.entreprise, db: createAdminClient() };
}
