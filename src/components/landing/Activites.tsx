import Link from "next/link";
import { CATEGORIES } from "@/content/categories";
import { getDict, localizedHref, type Locale } from "@/lib/i18n";

export function Activites({ locale }: { locale: Locale }) {
  const dict = getDict(locale).sectors;
  return (
    <section id="activites" className="scroll-mt-28 bg-zinc-50 py-20">
      <div className="mx-auto max-w-6xl px-6">
        <h2 className="text-3xl font-bold tracking-tight text-nuit sm:text-4xl">{dict.title}</h2>
        <p className="mt-4 text-lg text-zinc-600">{dict.description}</p>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((c) => (
            <Link
              key={c.id}
              href={localizedHref(locale, `/metiers/${c.slug}`)}
              className="flex flex-col rounded-2xl border border-zinc-200 bg-white p-6 transition-shadow hover:shadow-lg"
            >
              <h3 className="text-lg font-semibold text-nuit">{c.nom[locale]}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-600">{c.metiers[locale]}</p>
              <span className="mt-5 text-sm font-semibold text-signal">{dict.cta} →</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
