import { redirect } from "next/navigation";
import { estAdmin, getCommercial, getUtilisateur } from "@/lib/auth/roles";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { localizedHref } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/i18n-server";

/** Après connexion, chacun arrive dans son espace. */
export default async function Espace() {
  const locale = await getRequestLocale();
  if (!isSupabaseConfigured()) redirect(localizedHref(locale, "/connexion"));
  const user = await getUtilisateur();
  if (!user) redirect(localizedHref(locale, "/connexion"));
  if (estAdmin(user)) redirect("/admin");
  if (await getCommercial(user.id)) redirect("/commercial");
  redirect(localizedHref(locale, "/dashboard"));
}
