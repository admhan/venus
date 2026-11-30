import Link from "next/link";
import { formaterPrix, getDict, localizedHref, type Locale } from "@/lib/i18n";
import type { Categorie } from "@/content/categories";

export function CarteTarif({
  categorie,
  prixCentimes,
  tvaActive,
  locale,
}: {
  categorie: Categorie;
  prixCentimes: number;
  tvaActive: boolean;
  locale: Locale;
}) {
  const dict = getDict(locale).pricing;
  return (
    <div className="mx-auto max-w-md rounded-3xl border border-etoile bg-glacier p-8 text-left">
      <p className="text-sm font-semibold text-signal">{categorie.nom[locale]}</p>
      <p className="mt-3 flex items-baseline gap-2">
        <span className="text-4xl font-semibold text-nuit">{formaterPrix(prixCentimes, locale)}</span>
        <span className="text-zinc-500">{dict.perYear}</span>
      </p>
      <p className="mt-1 text-sm text-zinc-600">{dict.installments}</p>
      <p className="mt-1 text-xs text-zinc-500">{tvaActive ? dict.vatExcluded : dict.vatFranchise}</p>
      <ul className="mt-6 space-y-3">
        {dict.included.map((item) => (
          <li key={item} className="flex items-start gap-3 text-sm text-zinc-700">
            <span className="text-signal">✓</span>
            {item}
          </li>
        ))}
      </ul>
      <Link
        href={localizedHref(locale, `/inscription?categorie=${categorie.id}`)}
        className="mt-8 flex h-12 w-full items-center justify-center rounded-full bg-nuit text-sm font-semibold text-white hover:bg-signal"
      >
        {dict.cta}
      </Link>
    </div>
  );
}
