import Link from "next/link";
import { Questionnaire } from "@/components/questionnaire/Questionnaire";
import { getDict, localizedHref, type Locale } from "@/lib/i18n";
import type { EtablissementPublic } from "@/lib/demos";

export function PageDemo({
  cle,
  etablissement,
  locale,
  retour,
}: {
  cle: string;
  etablissement: EtablissementPublic;
  locale: Locale;
  retour: string;
}) {
  const dict = getDict(locale).demo;
  return (
    <div className="flex min-h-dvh flex-col items-center sm:px-4" style={{ backgroundColor: etablissement.couleur_fond }}>
      <div className="w-full max-w-md px-4 py-3 text-center text-xs text-zinc-600 sm:px-0 sm:py-5">
        <Link href={localizedHref(locale, retour)} className="font-semibold text-nuit">
          {dict.back}
        </Link>
        <p className="mt-1">{dict.banner}</p>
      </div>
      <Questionnaire etablissement={etablissement} source={{ demo: cle }} langueInitiale={locale} />
    </div>
  );
}
