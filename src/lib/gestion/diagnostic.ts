import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { isStripeConfigured } from "@/lib/stripe/client";

/** Points de configuration affichés dans les réglages (sans jamais montrer de secret). */
export async function diagnostic(): Promise<{ nom: string; ok: boolean; aide: string }[]> {
  let confirmation = false;
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! },
      cache: "no-store",
    });
    confirmation = (await res.json()).mailer_autoconfirm === false;
  } catch {}
  const migration = !(await createAdminClient().from("evenements_stripe").select("id", { head: true, count: "exact" })).error;
  const cle = process.env.STRIPE_SECRET_KEY ?? "";
  return [
    { nom: "Base de données à jour", ok: migration, aide: "Exécuter supabase/migrations/002_livraison.sql." },
    { nom: "Confirmation d'e-mail obligatoire", ok: confirmation, aide: "Supabase → Authentication → Email → activer « Confirm email »." },
    { nom: "Stripe en mode réel", ok: isStripeConfigured() && cle.startsWith("sk_live_"), aide: "En mode test, aucun argent n'est encaissé." },
    { nom: "Notifications Stripe (webhook)", ok: Boolean(process.env.STRIPE_WEBHOOK_SECRET), aide: "Variable STRIPE_WEBHOOK_SECRET." },
    { nom: "Envoi des e-mails (factures, relances)", ok: Boolean(process.env.RESEND_API_KEY), aide: "Variable RESEND_API_KEY et domaine vérifié." },
    { nom: "Tâche quotidienne", ok: Boolean(process.env.CRON_SECRET), aide: "Variable CRON_SECRET." },
    { nom: "Rédaction par l'IA", ok: Boolean(process.env.GEMINI_API_KEY), aide: "Variable GEMINI_API_KEY." },
  ];
}
