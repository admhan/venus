"use client";

import { useState, useTransition } from "react";
import { retirerLogo, sauvegarderParametres, televerserLogo } from "@/app/dashboard/actions";
import { aide, boutonPrincipal, boutonSecondaire, carte, champ, libelle } from "@/components/ui";
import { couleursDominantes } from "@/lib/couleurs-logo";
import { FORMAT_COULEUR, texteSur } from "@/lib/couleurs";
import { getDict, type Locale } from "@/lib/i18n";
import type { Langue } from "@/lib/parcours/types";

export interface ChampsParametres {
  nom: string;
  logo_url: string | null;
  couleur_primaire: string;
  couleur_fond: string;
  google_review_url: string;
  email_contact: string;
  langue: Langue;
}

export function ParametresForm({ initial, locale }: { initial: ChampsParametres; locale: Locale }) {
  const complet = getDict(locale);
  const dict = complet.dashboardParametres;
  const [v, setV] = useState(initial);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [message, setMessage] = useState<{ ok: boolean; texte: string } | null>(null);
  const [enCours, demarrer] = useTransition();

  const modifier = (patch: Partial<ChampsParametres>) => {
    setV((avant) => ({ ...avant, ...patch }));
    setMessage(null);
  };

  function choisirLogo(fichier: File | undefined) {
    if (!fichier) return;
    if (fichier.size > 1024 * 1024) return setMessage({ ok: false, texte: complet.errors.logo });
    couleursDominantes(fichier).then(setSuggestions).catch(() => setSuggestions([]));
    const donnees = new FormData();
    donnees.set("logo", fichier);
    demarrer(async () => {
      const resultat = await televerserLogo(donnees);
      if ("url" in resultat && resultat.url) modifier({ logo_url: resultat.url });
      else setMessage({ ok: false, texte: complet.errors.logo });
    });
  }

  function enregistrer(e: React.FormEvent) {
    e.preventDefault();
    demarrer(async () => {
      const { logo_url: _logo, ...donnees } = v;
      void _logo;
      const { erreur } = await sauvegarderParametres(donnees);
      setMessage(erreur ? { ok: false, texte: complet.errors[erreur] } : { ok: true, texte: dict.saved });
    });
  }

  const couleur = (cle: "couleur_primaire" | "couleur_fond", texte: string) => (
    <div>
      <p className={libelle}>{texte}</p>
      <div className="mt-1.5 flex items-center gap-3">
        <input type="color" aria-label={texte} value={FORMAT_COULEUR.test(v[cle]) ? v[cle] : "#000000"} onChange={(e) => modifier({ [cle]: e.target.value })} className="h-11 w-14 shrink-0 rounded-lg border border-zinc-200" />
        <input aria-label={texte} value={v[cle]} onChange={(e) => modifier({ [cle]: e.target.value })} className={`${champ} !mt-0`} />
      </div>
      {suggestions.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {suggestions.map((s) => (
            <button key={s} type="button" aria-label={s} title={s} onClick={() => modifier({ [cle]: s })} className="h-8 w-8 rounded-full border border-zinc-300" style={{ backgroundColor: s }} />
          ))}
        </div>
      )}
    </div>
  );

  return (
    <form onSubmit={enregistrer} className="grid max-w-4xl gap-6 lg:grid-cols-[1fr_16rem]">
      <div className={`${carte} space-y-5`}>
        <label className="block">
          <span className={libelle}>{dict.nomLabel}</span>
          <input required value={v.nom} onChange={(e) => modifier({ nom: e.target.value })} className={champ} />
        </label>
        <div>
          <p className={libelle}>{dict.logoLabel}</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <label className={`${boutonSecondaire} cursor-pointer`}>
              {dict.logoUpload}
              <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => choisirLogo(e.target.files?.[0])} />
            </label>
            {v.logo_url && (
              <button type="button" className="text-sm text-red-600" onClick={() => demarrer(async () => { await retirerLogo(); modifier({ logo_url: null }); })}>
                {dict.logoRemove}
              </button>
            )}
          </div>
          {suggestions.length > 0 && <p className={aide}>{dict.suggested}</p>}
        </div>
        {couleur("couleur_primaire", dict.colorLabel)}
        {couleur("couleur_fond", dict.backgroundLabel)}
        <label className="block">
          <span className={libelle}>{dict.googleUrlLabel}</span>
          <input required value={v.google_review_url} onChange={(e) => modifier({ google_review_url: e.target.value })} placeholder={dict.googleUrlPlaceholder} className={champ} />
          <span className={`${aide} block`}>{complet.inscription.googleUrlHelp}</span>
        </label>
        <label className="block">
          <span className={libelle}>{dict.emailLabel}</span>
          <input required type="email" value={v.email_contact} onChange={(e) => modifier({ email_contact: e.target.value })} className={champ} />
        </label>
        <label className="block">
          <span className={libelle}>{dict.languageLabel}</span>
          <select value={v.langue} onChange={(e) => modifier({ langue: e.target.value as Langue })} className={champ}>
            <option value="fr">Français</option>
            <option value="en">English</option>
          </select>
        </label>
        <button disabled={enCours} className={boutonPrincipal}>
          {enCours ? dict.saving : dict.save}
        </button>
        {message && (
          <p role="status" className={`text-sm font-medium ${message.ok ? "text-emerald-700" : "text-red-600"}`}>
            {message.texte}
          </p>
        )}
      </div>

      <div>
        <p className={`${libelle} mb-2`}>{dict.preview}</p>
        <div className="rounded-2xl border border-zinc-200 p-4" style={{ backgroundColor: v.couleur_fond }}>
          <div className="overflow-hidden rounded-xl bg-white shadow">
            <div className="flex items-center gap-2 p-3" style={{ backgroundColor: v.couleur_primaire, color: texteSur(v.couleur_primaire) }}>
              {v.logo_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={v.logo_url} alt="" className="h-9 w-9 rounded-lg bg-white object-contain p-0.5" />
              )}
              <span className="break-all text-sm font-semibold">{v.nom}</span>
            </div>
            <div className="space-y-2 p-3">
              <div className="h-8 rounded-lg bg-zinc-100" />
              <div className="h-8 rounded-lg bg-zinc-100" />
              <div className="h-8 rounded-full" style={{ backgroundColor: v.couleur_primaire }} />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
