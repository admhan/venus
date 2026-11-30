import Link from "next/link";
import { Tableau } from "@/components/gestion/Coquille";
import { FormulaireAction } from "@/components/gestion/FormulaireAction";
import { ChampsClient } from "@/components/gestion/ChampsClient";
import { boutonSecondaire, carte, champ, libelle } from "@/components/ui";
import { exigerAdmin } from "@/lib/auth/roles";
import { createAdminClient } from "@/lib/supabase/admin";
import { etatAbonnement, LIBELLE_STATUT_ABONNEMENT } from "@/lib/abonnement/etat";
import { categorieParId } from "@/content/categories";
import { formaterDate } from "@/lib/i18n";
import { agirEnTantQue, creerEtablissement } from "@/app/admin/actions";
import type { Commercial, Entreprise } from "@/lib/types/db";

export default async function PageAdmin({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await exigerAdmin();
  const q = ((await searchParams).q ?? "").toLowerCase();
  const db = createAdminClient();
  const [etabs, coms] = await Promise.all([
    db.from("entreprises").select("*").order("created_at", { ascending: false }),
    db.from("commerciaux").select("*").order("nom"),
  ]);
  if (etabs.error || coms.error) throw new Error("Lecture impossible : la migration SQL a-t-elle été exécutée ?");
  const tous = etabs.data as Entreprise[];
  const liste = q ? tous.filter((e) => `${e.nom} ${e.email_contact}`.toLowerCase().includes(q)) : tous;
  const commerciaux = coms.data as Commercial[];

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-2xl font-semibold text-nuit">Établissements ({tous.length})</h1>
        <form className="flex gap-2">
          <input name="q" defaultValue={q} placeholder="Rechercher un nom ou un e-mail" className={`${champ} !mt-0`} />
          <button className={boutonSecondaire}>Chercher</button>
        </form>
      </div>
      <Tableau entetes={["Nom", "Catégorie", "Abonnement", "Renouvellement", "Commercial", "Actions"]} vide={!liste.length && "Aucun établissement."}>
        {liste.map((e) => {
          const etat = etatAbonnement(e);
          return (
            <tr key={e.id}>
              <td>
                <strong className="text-nuit">{e.nom}</strong>
                <br />
                <span className="text-zinc-500">{e.email_contact}</span>
              </td>
              <td>{categorieParId(e.categorie).nom.fr}</td>
              <td>
                {LIBELLE_STATUT_ABONNEMENT[etat.statutAffiche]}
                {e.resiliation_demandee && <span className="block text-amber-700">Résiliation demandée</span>}
                {etat.suspenduPourImpaye && <span className="block text-red-600">Accès coupé</span>}
              </td>
              <td>{etat.echeance ? formaterDate(etat.echeance) : "—"}</td>
              <td>{commerciaux.find((c) => c.id === e.commercial_id)?.nom ?? "—"}</td>
              <td>
                <div className="flex gap-2">
                  <Link href={`/admin/etablissements/${e.id}`} className={boutonSecondaire}>
                    Gérer
                  </Link>
                  <form action={agirEnTantQue.bind(null, e.id)}>
                    <button className={boutonSecondaire}>Voir son espace</button>
                  </form>
                </div>
              </td>
            </tr>
          );
        })}
      </Tableau>

      <details className={carte}>
        <summary className="cursor-pointer text-base font-semibold text-nuit">Créer un établissement</summary>
        <FormulaireAction action={creerEtablissement} bouton="Créer" className="mt-4 space-y-4">
          <ChampsClient />
          <label className="block">
            <span className={libelle}>Commercial rattaché</span>
            <select name="commercial_id" className={champ}>
              <option value="">Aucun (vente directe)</option>
              {commerciaux.filter((c) => c.actif).map((c) => (
                <option key={c.id} value={c.id}>{c.nom}</option>
              ))}
            </select>
          </label>
        </FormulaireAction>
      </details>
    </>
  );
}
