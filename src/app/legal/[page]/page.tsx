import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PagePublique } from "@/components/legal/PagePublique";
import { PAGES_LEGALES, type ClePageLegale } from "@/content/legal";
import { lirePageLegale } from "@/lib/pages-legales";
import { getRequestLocale } from "@/lib/i18n-server";

type Props = { params: Promise<{ page: string }> };

function cleValide(page: string): page is ClePageLegale {
  return (PAGES_LEGALES as readonly string[]).includes(page);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await params;
  if (!cleValide(page)) return {};
  return { title: `Starnote — ${(await lirePageLegale(page, await getRequestLocale())).titre}` };
}

export default async function PageLegale({ params }: Props) {
  const { page } = await params;
  if (!cleValide(page)) notFound();
  const locale = await getRequestLocale();
  const { titre, contenu } = await lirePageLegale(page, locale);

  return (
    <PagePublique locale={locale} chemin={`/legal/${page}`}>
      <article className="mx-auto max-w-3xl px-6 py-14">
        <h1 className="text-3xl font-bold tracking-tight text-nuit">{titre}</h1>
        <div className="mt-8 space-y-4 text-sm leading-relaxed text-zinc-700">
          {contenu.split(/\r?\n\s*\r?\n/).map((bloc, i) => {
            const lignes = bloc.trim().split(/\r?\n/);
            const estTitre = lignes[0]?.startsWith("## ");
            const corps = (estTitre ? lignes.slice(1) : lignes).join("\n");
            return (
              <div key={i}>
                {estTitre && <h2 className="pt-3 text-lg font-semibold text-nuit">{lignes[0].slice(3)}</h2>}
                {corps && <p className="mt-2 whitespace-pre-line">{corps}</p>}
              </div>
            );
          })}
        </div>
      </article>
    </PagePublique>
  );
}
