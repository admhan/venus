import { PagePublique } from "@/components/legal/PagePublique";
import { FormulaireInscription } from "@/components/inscription/FormulaireInscription";
import { CATEGORIES } from "@/content/categories";
import { lireReglages } from "@/lib/reglages";
import { getRequestLocale } from "@/lib/i18n-server";

export default async function PageInscription({
  searchParams,
}: {
  searchParams: Promise<{ categorie?: string; ref?: string }>;
}) {
  const { categorie, ref } = await searchParams;
  const locale = await getRequestLocale();
  const { prix, tvaActive } = await lireReglages();
  return (
    <PagePublique locale={locale} chemin="/inscription">
      <div className="bg-zinc-50">
        <FormulaireInscription
          locale={locale}
          categorieInitiale={CATEGORIES.find((c) => c.id === categorie)?.id ?? "beaute"}
          parrain={ref}
          prix={prix}
          tvaActive={tvaActive}
        />
      </div>
    </PagePublique>
  );
}
