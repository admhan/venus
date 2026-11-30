import { FormulaireAction } from "@/components/gestion/FormulaireAction";
import { carte, champ, libelle } from "@/components/ui";
import { exigerAdmin } from "@/lib/auth/roles";
import { lirePageLegale } from "@/lib/pages-legales";
import { PAGES_LEGALES } from "@/content/legal";
import { localizedHref } from "@/lib/i18n";
import { enregistrerPageLegale } from "@/app/admin/actions";

const NOMS = { "mentions-legales": "Mentions légales", cgv: "CGV / CGU", confidentialite: "Politique de confidentialité", cookies: "Texte du bandeau cookies" };

export default async function PagePagesLegales() {
  await exigerAdmin();
  const versions = await Promise.all(
    PAGES_LEGALES.flatMap((cle) => (["fr", "en"] as const).map(async (langue) => ({ cle, langue, ...(await lirePageLegale(cle, langue)) })))
  );

  return (
    <>
      <h1 className="text-2xl font-semibold text-nuit">Pages légales</h1>
      <p className="text-sm text-zinc-600">
        Complétez les passages [entre crochets] et faites relire par un juriste. Pour un sous-titre, commencez la ligne par « ## » ; séparez les paragraphes par une ligne vide.
      </p>
      {versions.map((v) => (
        <details key={`${v.cle}-${v.langue}`} className={carte}>
          <summary className="cursor-pointer font-semibold text-nuit">
            {NOMS[v.cle]} — {v.langue === "fr" ? "français" : "anglais"}
            {v.contenu.includes("[") && <span className="ml-2 text-sm font-normal text-amber-700">à compléter</span>}
          </summary>
          <FormulaireAction action={enregistrerPageLegale} bouton="Publier" className="mt-4 space-y-3">
            <input type="hidden" name="cle" value={v.cle} />
            <input type="hidden" name="langue" value={v.langue} />
            <label className="block"><span className={libelle}>Titre</span><input name="titre" defaultValue={v.titre} className={champ} /></label>
            <label className="block"><span className={libelle}>Texte</span><textarea name="contenu" defaultValue={v.contenu} rows={v.cle === "cookies" ? 4 : 16} className={champ} /></label>
          </FormulaireAction>
          {v.cle !== "cookies" && (
            <a href={localizedHref(v.langue, `/legal/${v.cle}`)} target="_blank" className="mt-2 inline-block text-sm text-signal underline">Voir la page</a>
          )}
        </details>
      ))}
    </>
  );
}
