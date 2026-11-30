import { ParametresForm } from "@/components/dashboard/ParametresForm";
import { getContexteEtablissement } from "@/lib/auth/roles";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { getDict } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/i18n-server";

export default async function PageParametres() {
  if (!isSupabaseConfigured()) return null;
  const { entreprise: e } = await getContexteEtablissement();
  if (!e) return null;
  const locale = await getRequestLocale();
  const dict = getDict(locale).dashboardParametres;
  return (
    <div>
      <h1 className="text-2xl font-semibold text-nuit">{dict.title}</h1>
      <p className="mb-6 mt-1 text-sm text-zinc-500">{dict.description}</p>
      <ParametresForm
        key={e.id}
        locale={locale}
        initial={{
          nom: e.nom,
          logo_url: e.logo_url,
          couleur_primaire: e.couleur_primaire,
          couleur_fond: e.couleur_fond ?? "#f4f4f5",
          google_review_url: e.google_review_url ?? "",
          email_contact: e.email_contact,
          langue: e.langue === "en" ? "en" : "fr",
        }}
      />
    </div>
  );
}
