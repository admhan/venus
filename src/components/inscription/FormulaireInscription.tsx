"use client";

import { useEffect, useState } from "react";
import { slugifier } from "@/lib/slug";
import { lienAvisValide } from "@/lib/google-lien";
import { CATEGORIES, categorieParId, type IdCategorie } from "@/content/categories";
import { formaterPrix, getDict, localizedHref, type Locale } from "@/lib/i18n";
import { aide, boutonPrincipal, carte, champ, libelle } from "@/components/ui";
import { ChampsFacturation, FACTURATION_VIDE } from "@/components/inscription/ChampsFacturation";
import { Acceptation } from "@/components/inscription/Acceptation";
import { ConfirmationEmail } from "@/components/inscription/ConfirmationEmail";

export function FormulaireInscription({
  locale,
  categorieInitiale,
  parrain,
  prix,
  tvaActive,
}: {
  locale: Locale;
  categorieInitiale: IdCategorie;
  parrain?: string;
  prix: Record<IdCategorie, number>;
  tvaActive: boolean;
}) {
  const complet = getDict(locale);
  const dict = complet.inscription;
  const [nom, setNom] = useState("");
  const [categorie, setCategorie] = useState<IdCategorie>(categorieInitiale);
  const [prestations, setPrestations] = useState<string[]>([]);
  const [slugManuel, setSlugManuel] = useState<string | null>(null);
  const [googleReviewUrl, setGoogleReviewUrl] = useState("");
  const [lienTouche, setLienTouche] = useState(false);
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [facturation, setFacturation] = useState(FACTURATION_VIDE);
  const [cgv, setCgv] = useState(false);
  const [verification, setVerification] = useState<{ slug: string; disponible: boolean } | null>(null);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState<keyof typeof complet.errors | null>(null);
  const [confirmation, setConfirmation] = useState(false);

  const slug = slugManuel ?? slugifier(nom);
  const disponible = verification?.slug === slug ? verification.disponible : null;
  const lienInvalide = lienTouche && !lienAvisValide(googleReviewUrl);

  useEffect(() => {
    if (!slug) return;
    const attente = setTimeout(() => {
      fetch(`/api/slug-disponible?slug=${encodeURIComponent(slug)}`)
        .then((res) => res.json())
        .then((data) => typeof data.disponible === "boolean" && setVerification({ slug, disponible: data.disponible }))
        .catch(() => {});
    }, 400);
    return () => clearTimeout(attente);
  }, [slug]);

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);
    if (!lienAvisValide(googleReviewUrl)) {
      setLienTouche(true);
      setErreur("googleLink");
      return;
    }
    if (!prestations.length) {
      setErreur("invalidRequest");
      return;
    }
    setChargement(true);
    try {
      const res = await fetch("/api/inscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nom, slug, categorie, prestations, googleReviewUrl: googleReviewUrl.trim(), email, motDePasse,
          facturation: { ...facturation, email_facturation: facturation.email_facturation || email },
          cgv, locale, parrain,
        }),
      });
      const data = await res.json();
      if (!res.ok) setErreur(data.error in complet.errors ? data.error : "generic");
      else if (data.confirmationRequise) setConfirmation(true);
      else window.location.href = localizedHref(locale, `/paiement/${data.jeton}`);
    } catch {
      setErreur("unavailable");
    }
    setChargement(false);
  }

  if (confirmation) {
    return (
      <div className="mx-auto w-full max-w-md px-4 py-20">
        <ConfirmationEmail email={email} locale={locale} />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-10">
      <h1 className="text-2xl font-bold text-nuit">{dict.title}</h1>
      <p className="mt-1 text-sm text-zinc-500">{dict.subtitle}</p>
      <p className="mt-2 text-sm font-semibold text-nuit">
        {formaterPrix(prix[categorie], locale)} {complet.pricing.perYear} ·{" "}
        <span className="font-normal text-zinc-500">{tvaActive ? complet.pricing.vatExcluded : complet.pricing.vatFranchise}</span>
      </p>

      <form onSubmit={envoyer} className="mt-6 space-y-5">
        <fieldset className={`${carte} min-w-0 space-y-4`}>
          <legend className="px-1 text-sm font-semibold text-nuit">{dict.sectionBusiness}</legend>
          <label className="block">
            <span className={libelle}>{dict.nomLabel}</span>
            <input required value={nom} onChange={(e) => setNom(e.target.value)} className={champ} />
          </label>
          <label className="block">
            <span className={libelle}>{dict.categoryLabel}</span>
            <select
              value={categorie}
              onChange={(e) => {
                setCategorie(e.target.value as IdCategorie);
                setPrestations([]);
              }}
              className={champ}
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nom[locale]}
                </option>
              ))}
            </select>
          </label>
          <div>
            <p className={libelle}>{dict.servicesLabel}</p>
            <p className={aide}>{dict.servicesHelp}</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {categorieParId(categorie).modele.prestations.map((p) => (
                <label key={p.id} className="flex min-h-11 items-center gap-3 rounded-xl border border-zinc-200 px-3 py-2 text-sm">
                  <input
                    type="checkbox"
                    checked={prestations.includes(p.id)}
                    onChange={(e) => setPrestations((avant) => (e.target.checked ? [...avant, p.id] : avant.filter((i) => i !== p.id)))}
                    className="h-5 w-5 shrink-0"
                  />
                  {p.label[locale]}
                </label>
              ))}
            </div>
          </div>
          <label className="block">
            <span className={libelle}>{dict.googleUrlLabel}</span>
            <input
              required
              inputMode="url"
              value={googleReviewUrl}
              onChange={(e) => setGoogleReviewUrl(e.target.value)}
              onBlur={() => setLienTouche(Boolean(googleReviewUrl))}
              placeholder={dict.googleUrlPlaceholder}
              aria-invalid={lienInvalide}
              className={champ}
            />
            <span className={`${aide} block`}>{dict.googleUrlHelp}</span>
            {lienInvalide && <span className="mt-1 block text-sm text-red-600">{complet.errors.googleLink}</span>}
          </label>
          <div>
            <label htmlFor="slug" className={libelle}>
              {dict.slugLabel}
            </label>
            <div className="mt-1.5 flex items-center rounded-xl border border-zinc-200 px-4 py-2.5 text-base sm:text-sm">
              <span className="text-zinc-400">getstarnote.com/</span>
              <input id="slug" required value={slug} onChange={(e) => setSlugManuel(slugifier(e.target.value))} className="min-w-0 flex-1 outline-none" />
            </div>
            {slug && disponible === false && <p className="mt-1 text-xs text-red-600">{dict.slugTaken}</p>}
            {slug && disponible === true && <p className="mt-1 text-xs text-emerald-600">{dict.slugAvailable}</p>}
          </div>
        </fieldset>

        <fieldset className={`${carte} min-w-0 space-y-4`}>
          <legend className="px-1 text-sm font-semibold text-nuit">{dict.sectionAccount}</legend>
          <label className="block">
            <span className={libelle}>{dict.emailLabel}</span>
            <input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={dict.emailPlaceholder} className={champ} />
          </label>
          <label className="block">
            <span className={libelle}>{dict.passwordLabel}</span>
            <input required type="password" minLength={8} autoComplete="new-password" value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} placeholder={dict.passwordPlaceholder} className={champ} />
          </label>
        </fieldset>

        <fieldset className={`${carte} min-w-0`}>
          <legend className="px-1 text-sm font-semibold text-nuit">{dict.sectionBilling}</legend>
          {/* L'e-mail de facturation reprend celui du compte tant qu'il n'est pas modifié. */}
          <ChampsFacturation
            locale={locale}
            valeur={{ ...facturation, email_facturation: facturation.email_facturation || email }}
            onChange={setFacturation}
          />
        </fieldset>

        <Acceptation valeur={cgv} onChange={setCgv} locale={locale} />
        {erreur && (
          <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {complet.errors[erreur]}
          </p>
        )}
        <button type="submit" disabled={chargement || disponible === false} className={`${boutonPrincipal} h-12 w-full`}>
          {chargement ? dict.submitLoading : dict.submit}
        </button>
      </form>
    </div>
  );
}
