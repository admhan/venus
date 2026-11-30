import Link from "next/link";
import { getDict, localizedHref } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/i18n-server";
import { getStripe, isStripeConfigured } from "@/lib/stripe/client";
import { synchroniserAbonnement } from "@/lib/stripe/abonnement";

export default async function PageSucces({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const locale = await getRequestLocale();
  const dict = getDict(locale).inscriptionSucces;
  const { session_id } = await searchParams;

  // Active la page sans attendre la notification Stripe (qui reste la référence).
  if (session_id && isStripeConfigured()) {
    try {
      const session = await getStripe().checkout.sessions.retrieve(session_id);
      const id = typeof session.subscription === "string" ? session.subscription : session.subscription?.id;
      if (session.status === "complete" && id) await synchroniserAbonnement(id);
    } catch (error) {
      console.error("succes: synchronisation différée au webhook", error);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4">
      <div className="max-w-md rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-semibold text-nuit">{dict.title}</h1>
        <p className="mt-3 text-sm text-zinc-500">{dict.description}</p>
        <Link href={localizedHref(locale, "/espace")} className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-full bg-nuit text-sm font-semibold text-white">
          {dict.cta}
        </Link>
      </div>
    </div>
  );
}
