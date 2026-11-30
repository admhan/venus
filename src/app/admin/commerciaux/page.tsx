import Link from "next/link";
import { Tableau } from "@/components/gestion/Coquille";
import { FormulaireAction } from "@/components/gestion/FormulaireAction";
import { boutonSecondaire, carte, champ, libelle } from "@/components/ui";
import { exigerAdmin } from "@/lib/auth/roles";
import { createAdminClient } from "@/lib/supabase/admin";
import { totaux } from "@/lib/gestion/commissions";
import { formaterPrix } from "@/lib/i18n";
import { activerCommercial, creerCommercial, modifierCommercial } from "@/app/admin/actions";
import type { Commercial, Commission } from "@/lib/types/db";

export default async function PageCommerciaux() {
  await exigerAdmin();
  const db = createAdminClient();
  const [coms, commissions, etabs] = await Promise.all([
    db.from("commerciaux").select("*").order("nom"),
    db.from("commissions").select("*"),
    db.from("entreprises").select("id, commercial_id"),
  ]);
  const liste = (coms.data ?? []) as Commercial[];

  return (
    <>
      <h1 className="text-2xl font-semibold text-nuit">Commerciaux</h1>
      <Tableau entetes={["Nom", "Clients", "Ventes encaissées HT", "Dû", "Payé", "Taux (%)", "Accès"]} vide={!liste.length && "Aucun commercial."}>
        {liste.map((c) => {
          const siennes = ((commissions.data ?? []) as Commission[]).filter((x) => x.commercial_id === c.id);
          const { dues, payees } = totaux(siennes);
          return (
            <tr key={c.id}>
              <td>
                <Link href={`/admin/commerciaux/${c.id}`} className="font-semibold text-signal underline">{c.nom}</Link>
                <br />
                <span className="text-zinc-500">{c.email}{c.actif ? "" : " · désactivé"}</span>
              </td>
              <td>{(etabs.data ?? []).filter((e) => e.commercial_id === c.id).length}</td>
              <td>{formaterPrix(siennes.reduce((t, x) => t + x.base_centimes, 0), "fr")}</td>
              <td>{formaterPrix(dues, "fr")}</td>
              <td>{formaterPrix(payees, "fr")}</td>
              <td>
                <FormulaireAction action={modifierCommercial.bind(null, c.id)} bouton="OK" secondaire className="flex flex-wrap items-center gap-2">
                  <input name="taux" type="number" min={0} max={100} step="0.01" defaultValue={Number(c.taux_commission)} aria-label={`Taux de ${c.nom}`} className="w-20 rounded-lg border border-zinc-200 px-2 py-2" />
                </FormulaireAction>
              </td>
              <td>
                <FormulaireAction action={activerCommercial.bind(null, c.id, !c.actif)} bouton={c.actif ? "Désactiver" : "Réactiver"} confirmer={c.actif ? `Désactiver ${c.nom} ?` : undefined} secondaire />
              </td>
            </tr>
          );
        })}
      </Tableau>

      <section className={`${carte} max-w-xl`}>
        <h2 className="mb-3 font-semibold text-nuit">Créer un commercial</h2>
        <FormulaireAction action={creerCommercial} bouton="Créer le compte">
          <label className="block"><span className={libelle}>Nom</span><input name="nom" required className={champ} /></label>
          <label className="block"><span className={libelle}>E-mail</span><input name="email" type="email" required className={champ} /></label>
          <label className="block"><span className={libelle}>Taux de commission (%)</span><input name="taux" type="number" min={0} max={100} step="0.01" defaultValue={20} required className={champ} /></label>
        </FormulaireAction>
      </section>
      <p><Link href="/admin" className={`${boutonSecondaire} inline-flex`}>Retour aux établissements</Link></p>
    </>
  );
}
