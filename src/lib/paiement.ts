import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Entreprise } from "@/lib/types/db";

export async function etablissementParJeton(jeton: string): Promise<Entreprise | null> {
  if (!/^[0-9a-f-]{36}$/i.test(jeton)) return null;
  const { data, error } = await createAdminClient()
    .from("entreprises")
    .select("*")
    .eq("jeton_paiement", jeton)
    .maybeSingle<Entreprise>();
  if (error) throw new Error(error.message);
  return data;
}
