import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PagePublique } from "@/components/legal/PagePublique";
import { CarteTarif } from "@/components/landing/Tarif";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { categorieParSlug } from "@/content/categories";
import { getDict, localizedHref } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/i18n-server";
import { lireReglages } from "@/lib/reglages";

type Props = { params: Promise<{ categorie: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const categorie = categorieParSlug((await params).categorie);
  const locale = await getRequestLocale();
  if (!categorie) return {};
  return { title: `Starnote — ${categorie.nom[locale]}`, description: categorie.description[locale] };
}

export default async function PageCategorie({ params }: Props) {
  const categorie = categorieParSlug((await params).categorie);
  if (!categorie) notFound();
  const locale = await getRequestLocale();
  const dict = getDict(locale);
  const { prix, tvaActive } = await lireReglages();

  return (
    <PagePublique locale={locale} chemin={`/metiers/${categorie.slug}`}>
      <section className="bg-gradient-to-b from-glacier to-white py-16">
        <div className="mx-auto max-w-4xl px-6">
          <Link href={localizedHref(locale, "/#activites")} className="text-sm font-medium text-signal">
            {dict.category.back}
          </Link>
          <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-signal">{categorie.nom[locale]}</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-nuit sm:text-5xl">{categorie.accroche[locale]}</h1>
          <p className="mt-5 text-lg leading-relaxed text-zinc-600">{categorie.description[locale]}</p>
          <p className="mt-3 text-sm text-zinc-500">{categorie.metiers[locale]}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href={localizedHref(locale, `/demo/${categorie.slug}`)}
              className="flex h-12 items-center justify-center rounded-full bg-nuit px-8 text-sm font-semibold text-white hover:bg-signal"
            >
              {dict.category.demoCta} — {categorie.demo.nom}
            </Link>
            <Link
              href={localizedHref(locale, `/inscription?categorie=${categorie.id}`)}
              className="flex h-12 items-center justify-center rounded-full border border-zinc-200 bg-white px-8 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
            >
              {dict.category.createCta}
            </Link>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto grid max-w-4xl gap-5 px-6 sm:grid-cols-3">
          {categorie.benefices.map((b) => (
            <div key={b.titre.fr} className="rounded-2xl border border-zinc-200 p-6">
              <h2 className="text-base font-semibold text-nuit">{b.titre[locale]}</h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">{b.description[locale]}</p>
            </div>
          ))}
        </div>
      </section>

      <HowItWorks locale={locale} />

      <section className="bg-zinc-50 px-6 py-16 text-center">
        <h2 className="mb-8 text-3xl font-bold tracking-tight text-nuit">{dict.category.priceTitle}</h2>
        <CarteTarif categorie={categorie} prixCentimes={prix[categorie.id]} tvaActive={tvaActive} locale={locale} />
      </section>
    </PagePublique>
  );
}
