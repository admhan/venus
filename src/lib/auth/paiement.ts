import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { getUtilisateur } from "@/lib/auth/roles";
import { etablissementParJeton } from "@/lib/paiement";

/**
 * Autorise le gérant à agir sur la page de paiement : connecté, adresse
 * confirmée, et propriétaire (ou futur propriétaire, même e-mail).
 */
export async function autoriserPaiement(jeton: string) {
  const e = await etablissementParJeton(jeton);
  const user = await getUtilisateur();
  if (!e || !user || !user.email_confirmed_at) return null;
  if (e.user_id) return e.user_id === user.id ? e : null;
  if (user.email?.toLowerCase() !== e.email_contact.toLowerCase()) return null;
  const { error } = await createAdminClient().from("entreprises").update({ user_id: user.id }).eq("id", e.id).is("user_id", null);
  return error ? null : { ...e, user_id: user.id };
}
