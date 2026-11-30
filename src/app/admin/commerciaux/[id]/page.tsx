import Link from "next/link";
import { notFound } from "next/navigation";
import { Tableau } from "@/components/gestion/Coquille";
import { FormulaireAction } from "@/components/gestion/FormulaireAction";
import { exigerAdmin } from "@/lib/auth/roles";
import { createAdminClient } from "@/lib/supabase/admin";
import { etatAbonnement, LIBELLE_STATUT_VENTE } from "@/lib/abonnement/etat";
import { commissionsAVenir, totaux } from "@/lib/gestion/commissions";
import { lireReglages } from "@/lib/reglages";
import { formaterDate, formaterPrix } from "@/lib/i18n";
import { marquerPayees } from "@/app/admin/actions";
import type { Commercial, Commission, Entreprise } from "@/lib/types/db";

export default async function VentesCommercial({ params }: { params: Promise<{ id: string }> }) {
  await exigerAdmin();
  const { id } = await params;
  const db = createAdminClient();
  const { data: commercial } = await db.from("commerciaux").select("*").eq("id", id).maybeSingle<Commercial>();
  if (!commercial) notFound();
  const [cl, co, { prix }] = await Promise.all([
    db.from("entreprises").select("*").eq("commercial_id", id),
    db.from("commissions").select("*").eq("commercial_id", id).order("created_at", { ascending: false }),
    lireReglages(),
  ]);
  const clients = (cl.data ?? []) as Entreprise[];
  const commissions = (co.data ?? []) as Commission[];
  const { data: noms } = await db.from("entreprises").select("id, nom");
  const nomDe = new Map((noms ?? []).map((n) => [n.id, n.nom as string]));
  const { dues, payees } = totaux(commissions);
  const aVenir = commissionsAVenir(clients, Number(commercial.taux_commission), prix).reduce((t, c) => t + c.montant, 0);

  return (
    <>
      <h1 className="text-2xl font-semibold text-nuit">{commercial.nom}</h1>
      <p className="text-sm text-zinc-500">Dû : {formaterPrix(dues, "fr")} · Payé : {formaterPrix(payees, "fr")} · À venir sur renouvellements : {formaterPrix(aVenir, "fr")}</p>

      <h2 className="font-semibold text-nuit">Clients</h2>
      <Tableau entetes={["Établissement", "Statut"]} vide={!clients.length && "Aucun client."}>
        {clients.map((c) => (
          <tr key={c.id}>
            <td><Link href={`/admin/etablissements/${c.id}`} className="text-signal underline">{c.nom}</Link></td>
            <td>{LIBELLE_STATUT_VENTE[etatAbonnement(c).statutVente]}</td>
          </tr>
        ))}
      </Tableau>

      <h2 className="font-semibold text-nuit">Ventes et commissions</h2>
      <FormulaireAction action={marquerPayees.bind(null, id)} bouton="Marquer la sélection comme payée">
        <Tableau entetes={["", "Date", "Client", "Type", "Vente HT", "Commission", "État"]} vide={!commissions.length && "Aucune vente."}>
          {commissions.map((c) => (
            <tr key={c.id}>
              <td>{c.statut === "due" && <input type="checkbox" name="commission" value={c.id} defaultChecked aria-label="Sélectionner" />}</td>
              <td>{formaterDate(c.created_at)}</td>
              <td>{nomDe.get(c.entreprise_id ?? "") ?? "—"}</td>
              <td>{c.type === "vente" ? "Vente" : "Renouvellement"}</td>
              <td>{formaterPrix(c.base_centimes, "fr")}</td>
              <td>{formaterPrix(c.montant_centimes, "fr")}</td>
              <td>{c.statut === "payee" ? `Payée le ${formaterDate(c.payee_le!)}` : c.statut === "due" ? "Due" : "Annulée"}</td>
            </tr>
          ))}
        </Tableau>
      </FormulaireAction>
    </>
  );
}
