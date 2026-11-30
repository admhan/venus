import Link from "next/link";
import QRCode from "qrcode";
import { getContexteEtablissement } from "@/lib/auth/roles";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { getSiteUrl } from "@/lib/site-url";
import { LienPartage } from "@/components/dashboard/LienPartage";
import { boutonSecondaire, carte } from "@/components/ui";
import { lienAvisValide } from "@/lib/google-lien";
import { getDict, localizedHref, type Locale } from "@/lib/i18n";

export async function VueEnsemble({ locale }: { locale: Locale }) {
  if (!isSupabaseConfigured()) return null;
  const { entreprise } = await getContexteEtablissement();
  if (!entreprise) return null;
  const dict = getDict(locale).dashboardOverview;

  const lien = `${getSiteUrl()}${localizedHref(entreprise.langue, `/${entreprise.slug}`)}`;
  const qr = await QRCode.toDataURL(lien, { margin: 2, width: 1024, color: { dark: "#0b1b33", light: "#ffffff" } });

  const compter = (statuts: string[]) =>
    createAdminClient()
      .from("avis_sessions")
      .select("*", { count: "exact", head: true })
      .eq("entreprise_id", entreprise.id)
      .in("statut", statuts);
  const [completes, clics] = await Promise.all([compter(["avis_genere", "copie_google", "feedback_prive"]), compter(["copie_google"])]);
  const message = `${dict.shareMessage} ${lien}`;

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold text-nuit">{dict.title}</h1>

      {!lienAvisValide(entreprise.google_review_url ?? "") && (
        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <p className="text-sm font-semibold text-amber-900">{dict.googleUrlMissingTitle}</p>
          <p className="mt-1 text-sm text-amber-800">{dict.googleUrlMissingDescription}</p>
          <Link href={localizedHref(locale, "/dashboard/parametres")} className="mt-3 inline-block rounded-full bg-amber-900 px-4 py-2 text-xs font-semibold text-white">
            {dict.googleUrlMissingCta}
          </Link>
        </div>
      )}

      <div className="mt-8 grid grid-cols-2 gap-4">
        <Statistique libelle={dict.statCompleted} valeur={completes.count ?? 0} />
        <Statistique libelle={dict.statClicks} valeur={clics.count ?? 0} />
      </div>

      <div className={`${carte} mt-8`}>
        <h2 className="text-base font-semibold text-nuit">{dict.shareTitle}</h2>
        <p className="mt-1 text-sm text-zinc-500">{dict.shareDescription}</p>
        <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-start">
          <div className="flex flex-col items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qr} alt={dict.qrCodeAlt} className="h-44 w-44 rounded-xl border border-zinc-100" />
            <a href={qr} download={`qr-code-${entreprise.slug}.png`} className={boutonSecondaire}>
              {dict.downloadQrCode}
            </a>
          </div>
          <div className="min-w-0 flex-1 space-y-5">
            <div>
              <p className="mb-2 text-sm font-medium text-zinc-700">{dict.linkLabel}</p>
              <LienPartage lien={lien} copier={dict.copy} copie={dict.copied} />
              <div className="mt-3 flex flex-wrap gap-2">
                <a href={`sms:?&body=${encodeURIComponent(message)}`} className={boutonSecondaire}>
                  {dict.sms}
                </a>
                <a href={`mailto:?subject=${encodeURIComponent(dict.shareSubject)}&body=${encodeURIComponent(message)}`} className={boutonSecondaire}>
                  {dict.email}
                </a>
              </div>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-zinc-700">{dict.nfcLabel}</p>
              <LienPartage lien={lien} copier={dict.copy} copie={dict.copied} />
              <p className="mt-2 text-xs text-zinc-500">{dict.nfcHelp}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Statistique({ libelle, valeur }: { libelle: string; valeur: number }) {
  return (
    <div className={carte}>
      <p className="text-3xl font-semibold text-nuit">{valeur}</p>
      <p className="mt-1 text-sm text-zinc-500">{libelle}</p>
    </div>
  );
}
