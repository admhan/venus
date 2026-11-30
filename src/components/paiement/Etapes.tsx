"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formaterPrix, getDict, localizedHref, type Locale } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/client";
import { FORMULE_PAR_DEFAUT, montantEcheance } from "@/lib/abonnement/formules";
import { boutonPrincipal, boutonSecondaire, champ, libelle } from "@/components/ui";
import { ChampsFacturation, FACTURATION_VIDE } from "@/components/inscription/ChampsFacturation";
import { Acceptation } from "@/components/inscription/Acceptation";
import { ConfirmationEmail } from "@/components/inscription/ConfirmationEmail";

async function poster(url: string, corps: unknown) {
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corps) });
    return { ok: res.ok, data: await res.json() };
  } catch {
    return { ok: false, data: { error: "unavailable" } };
  }
}

function Erreur({ cle, locale }: { cle: string | null; locale: Locale }) {
  const erreurs: Record<string, string> = getDict(locale).errors;
  if (!cle) return null;
  return (
    <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
      {erreurs[cle] ?? erreurs.generic}
    </p>
  );
}

/** Création d'accès (avec mot de passe) ou simple saisie de la facturation. */
export function FormulaireAcces({ jeton, email, avecMotDePasse, demanderLien, locale }: { jeton: string; email: string; avecMotDePasse: boolean; demanderLien: boolean; locale: Locale }) {
  const [googleReviewUrl, setLien] = useState("");
  const complet = getDict(locale);
  const router = useRouter();
  const [motDePasse, setMotDePasse] = useState("");
  const [facturation, setFacturation] = useState({ ...FACTURATION_VIDE, email_facturation: email });
  const [cgv, setCgv] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [chargement, setChargement] = useState(false);
  const [confirmation, setConfirmation] = useState(false);

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    setChargement(true);
    setErreur(null);
    const { ok, data } = await poster(avecMotDePasse ? "/api/paiement/compte" : "/api/paiement/facturation", {
      jeton, motDePasse, facturation, cgv, locale, ...(demanderLien ? { googleReviewUrl } : {}),
    });
    setChargement(false);
    if (!ok) setErreur(data.error);
    else if (data.confirmationRequise) setConfirmation(true);
    else router.refresh();
  }

  if (confirmation) return <ConfirmationEmail email={email} locale={locale} />;

  return (
    <form onSubmit={envoyer} className="space-y-4">
      {avecMotDePasse && (
        <>
          <p className="text-sm text-zinc-600">{complet.paiement.accountText}</p>
          <label className="block">
            <span className={libelle}>{complet.inscription.emailLabel}</span>
            <input readOnly value={email} className={`${champ} bg-zinc-100`} />
          </label>
          <label className="block">
            <span className={libelle}>{complet.inscription.passwordLabel}</span>
            <input required type="password" minLength={8} autoComplete="new-password" value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} placeholder={complet.inscription.passwordPlaceholder} className={champ} />
          </label>
        </>
      )}
      {demanderLien && (
        <label className="block">
          <span className={libelle}>{complet.inscription.googleUrlLabel}</span>
          <input required inputMode="url" value={googleReviewUrl} onChange={(e) => setLien(e.target.value)} placeholder={complet.inscription.googleUrlPlaceholder} className={champ} />
          <span className="mt-1 block text-xs text-zinc-500">{complet.inscription.googleUrlHelp}</span>
        </label>
      )}
      <ChampsFacturation valeur={facturation} onChange={setFacturation} locale={locale} />
      <Acceptation valeur={cgv} onChange={setCgv} locale={locale} />
      <Erreur cle={erreur} locale={locale} />
      <button disabled={chargement} className={`${boutonPrincipal} w-full`}>
        {chargement ? complet.inscription.submitLoading : complet.inscription.submit}
      </button>
    </form>
  );
}

export function ChoixPaiement({ jeton, totalCentimes, mentionTva, locale }: { jeton: string; totalCentimes: number; mentionTva: string; locale: Locale }) {
  const dict = getDict(locale).paiement;
  const [echeances, setEcheances] = useState<number>(1);
  const [cgv, setCgv] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [chargement, setChargement] = useState(false);

  async function payer(e: React.FormEvent) {
    e.preventDefault();
    setChargement(true);
    setErreur(null);
    const { ok, data } = await poster("/api/paiement/session", { jeton, echeances, cgv, locale });
    if (ok) window.location.href = data.url;
    else {
      setErreur(data.error);
      setChargement(false);
    }
  }

  return (
    <form onSubmit={payer} className="space-y-4">
      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-semibold text-nuit">{dict.choose}</legend>
        {FORMULE_PAR_DEFAUT.echeances.map((n) => (
          <label key={n} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${echeances === n ? "border-nuit bg-glacier" : "border-zinc-200"}`}>
            <input type="radio" name="echeances" checked={echeances === n} onChange={() => setEcheances(n)} className="mt-1" />
            <span className="text-sm">
              <strong className="block text-nuit">{n === 1 ? dict.once : `${dict.timesPrefix} ${n} ${dict.timesSuffix}`.trim()}</strong>
              <span className="text-zinc-600">
                {n === 1
                  ? `${formaterPrix(totalCentimes, locale)} ${dict.today}`
                  : `${n} × ${formaterPrix(montantEcheance(totalCentimes, n), locale)} : ${dict.today}, ${dict.thenMonthly}`}
              </span>
            </span>
          </label>
        ))}
      </fieldset>
      <p className="text-xs text-zinc-500">{mentionTva}</p>
      <p className="text-xs text-zinc-500">{dict.renewal}</p>
      <Acceptation valeur={cgv} onChange={setCgv} locale={locale} />
      <Erreur cle={erreur} locale={locale} />
      <button disabled={chargement} className={`${boutonPrincipal} w-full`}>
        {chargement ? dict.payLoading : dict.pay}
      </button>
    </form>
  );
}

export function BoutonDeconnexion({ texte, retour }: { texte: string; retour: string }) {
  return (
    <button
      type="button"
      className={boutonSecondaire}
      onClick={async () => {
        await createClient().auth.signOut();
        window.location.href = retour;
      }}
    >
      {texte}
    </button>
  );
}

export function LienConnexion({ jeton, texte, locale }: { jeton: string; texte: string; locale: Locale }) {
  return (
    <a href={`${localizedHref(locale, "/connexion")}?suite=${encodeURIComponent(localizedHref(locale, `/paiement/${jeton}`))}`} className={`${boutonPrincipal} w-full`}>
      {texte}
    </a>
  );
}
