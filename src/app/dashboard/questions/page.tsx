import { ParcoursEditor } from "@/components/dashboard/ParcoursEditor";
import { getContexteEtablissement } from "@/lib/auth/roles";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { categorieParId, parcoursDepuisModele } from "@/content/categories";
import { getDict } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/i18n-server";

export default async function PageQuestionnaire() {
  if (!isSupabaseConfigured()) return null;
  const { entreprise } = await getContexteEtablissement();
  if (!entreprise) return null;
  const locale = await getRequestLocale();
  const dict = getDict(locale).dashboardQuestions;
  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-semibold text-nuit">{dict.title}</h1>
      <p className="mb-6 mt-1 text-sm text-zinc-500">{dict.description}</p>
      <ParcoursEditor
        key={entreprise.id}
        initial={entreprise.parcours ?? parcoursDepuisModele(entreprise.categorie)}
        modeles={categorieParId(entreprise.categorie).modele.prestations}
        locale={locale}
      />
    </div>
  );
}
