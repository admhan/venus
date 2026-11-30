"use client";

import { useState } from "react";
import { aide, boutonSecondaire, champ, libelle } from "@/components/ui";
import { getDict, type Locale } from "@/lib/i18n";
import { PAYS_PROPOSES, PAYS_UE } from "@/lib/facturation/pays";
import type { Facturation } from "@/lib/types/db";

export const FACTURATION_VIDE: Facturation = {
  raison_sociale: "",
  adresse: "",
  code_postal: "",
  ville: "",
  pays: "FR",
  siret: "",
  email_facturation: "",
  tva_intra: "",
  representant: "",
};

export function ChampsFacturation({
  valeur,
  onChange,
  locale,
}: {
  valeur: Facturation;
  onChange: (f: Facturation) => void;
  locale: Locale;
}) {
  const dict = getDict(locale).inscription;
  const [etat, setEtat] = useState<"" | "ok" | "absent">("");
  const [recherche, setRecherche] = useState(false);
  const noms = new Intl.DisplayNames([locale], { type: "region" });
  const pays = PAYS_PROPOSES.map((code) => ({ code, nom: noms.of(code) ?? code })).sort((a, b) =>
    a.code === "FR" ? -1 : b.code === "FR" ? 1 : a.nom.localeCompare(b.nom, locale)
  );
  const francais = valeur.pays === "FR";
  const tvaRequise = !francais && PAYS_UE.includes(valeur.pays);
  const chiffres = valeur.siret.replace(/\s/g, "");

  async function remplir(numero: string) {
    setRecherche(true);
    setEtat("");
    try {
      const res = await fetch(`/api/entreprise?siret=${numero}`);
      if (!res.ok) setEtat("absent");
      else {
        const trouve = await res.json();
        onChange({ ...valeur, siret: numero, ...trouve });
        setEtat("ok");
      }
    } catch {
      setEtat("absent");
    }
    setRecherche(false);
  }

  const saisie = (cle: keyof Facturation, texte: string, options: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block">
      <span className={libelle}>{texte}</span>
      <input
        required
        value={valeur[cle]}
        onChange={(e) => onChange({ ...valeur, [cle]: e.target.value })}
        className={champ}
        {...options}
      />
    </label>
  );

  return (
    <div className="space-y-4">
      <label className="block">
        <span className={libelle}>{dict.countryLabel}</span>
        <select value={valeur.pays} onChange={(e) => onChange({ ...valeur, pays: e.target.value })} className={champ} autoComplete="country">
          {pays.map((p) => (
            <option key={p.code} value={p.code}>
              {p.nom}
            </option>
          ))}
        </select>
      </label>

      <div>
        <label htmlFor="siret" className={libelle}>
          {dict.siretLabel}
        </label>
        <div className="flex items-end gap-2">
          <input
            id="siret"
            required
            value={valeur.siret}
            onChange={(e) => {
              const siret = e.target.value;
              onChange({ ...valeur, siret });
              const propre = siret.replace(/\s/g, "");
              if (francais && /^\d{14}$/.test(propre)) remplir(propre);
            }}
            className={champ}
          />
          {francais && (
            <button
              type="button"
              onClick={() => remplir(chiffres)}
              disabled={recherche || !/^(\d{9}|\d{14})$/.test(chiffres)}
              className={`${boutonSecondaire} shrink-0`}
            >
              {recherche ? "…" : dict.siretSearch}
            </button>
          )}
        </div>
        <p className={aide}>{francais ? dict.siretHelp : dict.siretForeignHelp}</p>
        {etat === "ok" && <p className="mt-1 text-xs text-emerald-700">{dict.siretFound}</p>}
        {etat === "absent" && <p className="mt-1 text-xs text-amber-700">{dict.siretNotFound}</p>}
      </div>

      {saisie("raison_sociale", dict.companyLabel, { autoComplete: "organization" })}
      {saisie("adresse", dict.addressLabel, { autoComplete: "street-address" })}
      <div className="grid grid-cols-[1fr_2fr] gap-3">
        {saisie("code_postal", dict.postcodeLabel, { autoComplete: "postal-code" })}
        {saisie("ville", dict.cityLabel, { autoComplete: "address-level2" })}
      </div>
      {saisie("email_facturation", dict.billingEmailLabel, { type: "email" })}
      {saisie("tva_intra", tvaRequise ? dict.vatLabel : `${dict.vatLabel} (${dict.optional})`, { required: tvaRequise })}
      {saisie("representant", dict.representativeLabel, { autoComplete: "name" })}
    </div>
  );
}
