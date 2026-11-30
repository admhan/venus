import Link from "next/link";
import { GestionAbonnement } from "@/components/dashboard/GestionAbonnement";
import { boutonPrincipal, carte } from "@/components/ui";
import { getContexteEtablissement } from "@/lib/auth/roles";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { etatAbonnement } from "@/lib/abonnement/etat";
import { formaterDate, formaterPrix, getDict, localizedHref } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/i18n-server";
import type { Facture } from "@/lib/types/db";

export default async function PageAbonnement() {
  if (!isSupabaseConfigured()) return null;
  const { entreprise: e } = await getContexteEtablissement();
  if (!e) return null;
  const locale = await getRequestLocale();
  const dict = getDict(locale).dashboardSubscription;
  const paiement = getDict(locale).paiement;
  const etat = etatAbonnement(e);
  const { data } = await createAdminClient().from("factures").select("*").eq("entreprise_id", e.id).order("payee_le", { ascending: false });
  const factures = (data ?? []) as Facture[];
  const abonne = Boolean(e.stripe_subscription_id) && ["actif", "impaye"].includes(e.statut_abonnement);

  const ligne = (nom: string, valeur: string) => (
    <div className="flex flex-wrap justify-between gap-2 py-2 text-sm">
      <dt className="text-zinc-500">{nom}</dt>
      <dd className="font-medium text-nuit">{valeur}</dd>
    </div>
  );

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold text-nuit">{dict.title}</h1>
      <div className={`${carte} space-y-4`}>
        <dl className="divide-y divide-zinc-100">
          {ligne(dict.status, dict.statuses[etat.statutAffiche])}
          {abonne && e.periode_fin && ligne(e.resiliation_demandee ? dict.endsOn : dict.renewal, formaterDate(e.periode_fin, locale))}
          {abonne && ligne(dict.plan, e.echeances === 1 ? paiement.once : `${paiement.timesPrefix} ${e.echeances} ${paiement.timesSuffix}`.trim())}
          {!abonne && etat.acces && etat.echeance && ligne(dict.until, formaterDate(etat.echeance, locale))}
        </dl>
        {!abonne && !e.suspendu_manuellement && (
          <Link href={localizedHref(locale, `/paiement/${e.jeton_paiement}`)} className={boutonPrincipal}>
            {dict.pay}
          </Link>
        )}
        <GestionAbonnement impaye={e.statut_abonnement === "impaye"} resiliable={abonne} resiliationDemandee={e.resiliation_demandee} locale={locale} />
      </div>

      <div className={carte}>
        <h2 className="text-base font-semibold text-nuit">{dict.invoices}</h2>
        {factures.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-400">{dict.noInvoice}</p>
        ) : (
          <ul className="mt-3 divide-y divide-zinc-100">
            {factures.map((f) => (
              <li key={f.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <span>
                  {f.numero} · {formaterDate(f.payee_le, locale)}
                </span>
                <span className="flex items-center gap-4">
                  <strong>{formaterPrix(f.montant_ttc_centimes, locale)}</strong>
                  {f.url_pdf && (
                    <a href={f.url_pdf} className="font-medium text-signal">
                      {dict.download}
                    </a>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
