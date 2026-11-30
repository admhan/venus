"use client";

import { useState } from "react";
import { CATEGORIES, categorieParId, type IdCategorie } from "@/content/categories";
import { aide, champ, libelle } from "@/components/ui";

export function ChampsClient() {
  const [categorie, setCategorie] = useState<IdCategorie>("beaute");
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="block">
        <span className={libelle}>Nom de l&apos;établissement</span>
        <input name="nom" required className={champ} />
      </label>
      <label className="block">
        <span className={libelle}>E-mail du gérant</span>
        <input name="email" type="email" required className={champ} />
      </label>
      <label className="block">
        <span className={libelle}>Catégorie</span>
        <select name="categorie" value={categorie} onChange={(e) => setCategorie(e.target.value as IdCategorie)} className={champ}>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nom.fr}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className={libelle}>Langue du client</span>
        <select name="langue" className={champ}>
          <option value="fr">Français</option>
          <option value="en">English</option>
        </select>
      </label>
      <fieldset key={categorie} className="min-w-0 sm:col-span-2">
        <legend className={libelle}>Prestations proposées</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {categorieParId(categorie).modele.prestations.map((p) => (
            <label key={p.id} className="flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-sm">
              <input type="checkbox" name={`prestations-${categorie}`} value={p.id} className="h-4 w-4" />
              {p.label.fr}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block">
        <span className={libelle}>Logo (PNG, JPG ou WebP, 1 Mo max)</span>
        <input name="logo" type="file" accept="image/png,image/jpeg,image/webp" className="mt-2 block w-full text-sm" />
      </label>
      <label className="block">
        <span className={libelle}>Lien d&apos;avis Google (facultatif ici)</span>
        <input name="google" placeholder="https://g.page/r/…/review" className={champ} />
        <span className={`${aide} block`}>S&apos;il manque, le gérant devra le saisir avant de payer.</span>
      </label>
    </div>
  );
}
