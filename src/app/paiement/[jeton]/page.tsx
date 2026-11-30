import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Logo } from "@/components/Logo";
import { BoutonDeconnexion, ChoixPaiement, FormulaireAcces, LienConnexion } from "@/components/paiement/Etapes";
import { etablissementParJeton } from "@/lib/paiement";
import { getUtilisateur } from "@/lib/auth/roles";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { lienAvisValide } from "@/lib/google-lien";
import { lireReglages } from "@/lib/reglages";
import { getDict, localizedHref } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/i18n-server";

export const metadata: Metadata = { robots: { index: false }, referrer: "no-referrer" };

export default async function PagePaiement({ params }: { params: Promise<{ jeton: string }> }) {
  const { jeton } = await params;
  if (!isSupabaseConfigured()) notFound();
  const e = await etablissementParJeton(jeton);
  if (!e) notFound();

  const locale = await getRequestLocale();
  const complet = getDict(locale);
  const dict = complet.paiement;
  const user = await getUtilisateur();
  const { prix, tvaActive } = await lireReglages();
  const memeAdresse = user?.email?.toLowerCase() === e.email_contact.toLowerCase();
  const proprietaire = Boolean(user && (e.user_id ? e.user_id === user.id : memeAdresse));
  const retour = localizedHref(locale, `/paiement/${jeton}`);

  const lienManquant = !lienAvisValide(e.google_review_url ?? "");

  let contenu: React.ReactNode;
  // Un accès accordé à la main n'empêche pas de souscrire.
  if (e.statut_abonnement === "actif" || e.statut_abonnement === "impaye") {
    contenu = (
      <>
        <p className="text-sm text-zinc-600">{dict.alreadyActive}</p>
        <Link href={localizedHref(locale, "/espace")} className="mt-4 block text-center text-sm font-semibold text-signal">
          {dict.goDashboard}
        </Link>
      </>
    );
  } else if (!e.user_id && !user) {
    contenu = (
      <>
        <h2 className="mb-3 text-lg font-semibold text-nuit">{dict.accountTitle}</h2>
        <FormulaireAcces jeton={jeton} email={e.email_contact} avecMotDePasse demanderLien={lienManquant} locale={locale} />
      </>
    );
  } else if (!user) {
    contenu = (
      <div className="space-y-4">
        <p className="text-sm text-zinc-600">{dict.loginNeeded}</p>
        <LienConnexion jeton={jeton} texte={dict.login} locale={locale} />
      </div>
    );
  } else if (!proprietaire) {
    contenu = (
      <div className="space-y-4">
        <p className="text-sm text-zinc-600">{dict.wrongAccount}</p>
        <BoutonDeconnexion texte={dict.logout} retour={retour} />
      </div>
    );
  } else if (!user.email_confirmed_at) {
    contenu = <p className="text-sm text-zinc-600">{dict.emailUnverified}</p>;
  } else if (!e.facturation || lienManquant) {
    contenu = <FormulaireAcces jeton={jeton} email={e.email_contact} avecMotDePasse={false} demanderLien={lienManquant} locale={locale} />;
  } else {
    contenu = (
      <ChoixPaiement
        jeton={jeton}
        totalCentimes={prix[e.categorie]}
        mentionTva={tvaActive ? complet.pricing.vatExcluded : complet.pricing.vatFranchise}
        locale={locale}
      />
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 px-4 py-10">
      <div className="mx-auto max-w-md">
        <p className="flex items-center justify-center gap-2 text-lg font-bold text-nuit">
          <Logo /> starnote
        </p>
        <div className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <h1 className="text-xl font-bold text-nuit">{dict.title}</h1>
          <p className="mb-5 mt-1 text-sm font-medium text-signal">{e.nom}</p>
          {contenu}
        </div>
      </div>
    </div>
  );
}
