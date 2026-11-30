import Link from "next/link";
import { Logo } from "@/components/Logo";
import { getContexteEtablissement } from "@/lib/auth/roles";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { etatAbonnement } from "@/lib/abonnement/etat";
import { quitterEspace } from "@/app/dashboard/actions";
import { formaterDate, getDict, localizedHref, type Locale } from "@/lib/i18n";

export async function DashboardShell({ children, locale }: { children: React.ReactNode; locale: Locale }) {
  const dict = getDict(locale).dashboardLayout;

  if (!isSupabaseConfigured()) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4">
        <p className="max-w-md rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center text-sm font-medium text-amber-900">
          {dict.notConfigured}
        </p>
      </div>
    );
  }

  const { entreprise, enTantQue } = await getContexteEtablissement();
  const deconnexion = (
    <form action={quitterEspace}>
      <button className="text-sm font-medium text-zinc-500 hover:text-nuit">{enTantQue ? dict.stopActing : dict.logout}</button>
    </form>
  );

  if (!entreprise) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4">
        <div className="max-w-md rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm font-medium text-nuit">{dict.noEntrepriseTitle}</p>
          <p className="mt-2 text-sm text-zinc-500">{dict.noEntrepriseDescription}</p>
          <Link href={localizedHref(locale, "/inscription")} className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-nuit px-6 text-sm font-semibold text-white">
            {dict.noEntrepriseCta}
          </Link>
          <div className="mt-4">{deconnexion}</div>
        </div>
      </div>
    );
  }

  const etat = etatAbonnement(entreprise);
  const liens = [
    { href: "/dashboard", label: dict.overview },
    { href: "/dashboard/questions", label: dict.questions },
    { href: "/dashboard/parametres", label: dict.parametres },
    { href: "/dashboard/abonnement", label: dict.subscription },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 lg:flex-row">
      <aside className="shrink-0 border-b border-zinc-200 bg-white p-4 lg:w-64 lg:border-b-0 lg:border-r lg:p-6">
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-sm font-bold text-nuit">
            <Logo /> starnote
          </p>
          <div className="lg:hidden">{deconnexion}</div>
        </div>
        <p className="mt-3 text-sm font-semibold text-nuit lg:mt-6">{entreprise.nom}</p>
        <p className="mt-1 break-all text-xs text-zinc-400">getstarnote.com/{entreprise.slug}</p>
        <nav className="-mx-1 mt-3 flex gap-1 overflow-x-auto whitespace-nowrap lg:mt-8 lg:flex-col">
          {liens.map((lien) => (
            <Link key={lien.href} href={localizedHref(locale, lien.href)} className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 hover:text-nuit">
              {lien.label}
            </Link>
          ))}
        </nav>
        <div className="mt-8 hidden lg:block">{deconnexion}</div>
      </aside>
      <main className="min-w-0 flex-1 p-4 sm:p-8 lg:p-10">
        {enTantQue && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-nuit px-4 py-3 text-sm text-white">
            <span>
              {dict.actingAs} <strong>{entreprise.nom}</strong>
            </span>
            <form action={quitterEspace}>
              <button className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-nuit">{dict.stopActing}</button>
            </form>
          </div>
        )}
        {entreprise.statut_abonnement === "impaye" ? (
          <Alerte
            titre={dict.pastDueTitle}
            texte={etat.suspenduPourImpaye ? dict.suspendedUnpaid : `${dict.pastDueText} ${formaterDate(etat.finGrace!, locale)}.`}
            lien={localizedHref(locale, "/dashboard/abonnement")}
            bouton={dict.fix}
          />
        ) : (
          !etat.acces && (
            <Alerte titre={dict.offlineTitle} texte={dict.offlineText} lien={localizedHref(locale, "/dashboard/abonnement")} bouton={dict.subscription} />
          )
        )}
        {children}
      </main>
    </div>
  );
}

function Alerte({ titre, texte, lien, bouton }: { titre: string; texte: string; lien: string; bouton: string }) {
  return (
    <div role="alert" className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
      <div>
        <p className="text-sm font-semibold text-amber-900">{titre}</p>
        <p className="mt-1 text-sm text-amber-800">{texte}</p>
      </div>
      <Link href={lien} className="rounded-full bg-amber-900 px-4 py-2 text-xs font-semibold text-white">
        {bouton}
      </Link>
    </div>
  );
}
