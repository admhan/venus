import "server-only";
import { createClient } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/site-url";
import { localizedHref, type Locale } from "@/lib/i18n";

/** Crée le compte Supabase ; le lien de confirmation ramène vers la page de paiement. */
export async function creerCompte(email: string, motDePasse: string, jeton: string, locale: Locale) {
  const supabase = await createClient();
  const suite = localizedHref(locale, `/paiement/${jeton}`);
  const { data, error } = await supabase.auth.signUp({
    email,
    password: motDePasse,
    options: {
      data: { langue: locale },
      emailRedirectTo: `${getSiteUrl()}/auth/callback?next=${encodeURIComponent(suite)}`,
    },
  });

  if (error) {
    console.error("creerCompte:", error.code, error.message);
    if (error.code === "user_already_exists") return { erreur: "accountExists" as const };
    if (error.code === "weak_password") return { erreur: "password" as const };
    if (error.status === 429) return { erreur: "rateLimit" as const };
    return { erreur: "unavailable" as const };
  }
  // Adresse déjà utilisée : Supabase renvoie un faux utilisateur sans identité.
  if (!data.user || data.user.identities?.length === 0) return { erreur: "accountExists" as const };
  return { userId: data.user.id, confirmationRequise: !data.session };
}
