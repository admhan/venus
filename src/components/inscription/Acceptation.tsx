import { getDict, localizedHref, type Locale } from "@/lib/i18n";

export function Acceptation({ valeur, onChange, locale }: { valeur: boolean; onChange: (v: boolean) => void; locale: Locale }) {
  const dict = getDict(locale).inscription;
  const lien = (chemin: string, texte: string) => (
    <a href={localizedHref(locale, chemin)} target="_blank" rel="noopener" className="font-medium text-signal underline">
      {texte}
    </a>
  );
  return (
    <label className="flex items-start gap-3 text-sm text-zinc-600">
      <input type="checkbox" required checked={valeur} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0" />
      <span>
        {dict.acceptPrefix} {lien("/legal/cgv", dict.acceptTerms)} {dict.acceptAnd} {lien("/legal/confidentialite", dict.acceptPrivacy)}.
      </span>
    </label>
  );
}
