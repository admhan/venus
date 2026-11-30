import Link from "next/link";
import { CATEGORIES } from "@/content/categories";
import { formaterPrix, getDict, localizedHref, type Locale } from "@/lib/i18n";
import { lireReglages } from "@/lib/reglages";

export async function Tarifs({ locale }: { locale: Locale }) {
  const dict = getDict(locale).pricing;
  const { prix, tvaActive } = await lireReglages();

  return (
    <section id="tarifs" className="scroll-mt-28 bg-white py-20">
      <div className="mx-auto max-w-4xl px-6 text-center">
        <h2 className="text-3xl font-bold tracking-tight text-nuit sm:text-4xl">{dict.title}</h2>
        <p className="mt-4 text-lg text-zinc-600">{dict.description}</p>
        <ul className="mt-10 divide-y divide-zinc-200 rounded-3xl border border-zinc-200 text-left">
          {CATEGORIES.map((c) => (
            <li key={c.id}>
              <Link
                href={localizedHref(locale, `/metiers/${c.slug}`)}
                className="flex flex-wrap items-center justify-between gap-2 px-6 py-5 hover:bg-zinc-50"
              >
                <span className="text-sm font-semibold text-nuit">{c.nom[locale]}</span>
                <span className="text-sm text-zinc-600">
                  <strong className="text-lg text-nuit">{formaterPrix(prix[c.id], locale)}</strong> {dict.perYear}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-zinc-500">{tvaActive ? dict.vatExcluded : dict.vatFranchise}</p>
      </div>
    </section>
  );
}
