import { CoquilleGestion, Tableau } from "@/components/gestion/Coquille";
import { FormulaireAction } from "@/components/gestion/FormulaireAction";
import { ChampsClient } from "@/components/gestion/ChampsClient";
import { LienPartage } from "@/components/dashboard/LienPartage";
import { carte } from "@/components/ui";
import { exigerCommercial } from "@/lib/auth/roles";
import { createAdminClient } from "@/lib/supabase/admin";
import { etatAbonnement, LIBELLE_STATUT_VENTE } from "@/lib/abonnement/etat";
import { commissionsAVenir, totaux } from "@/lib/gestion/commissions";
import { lienDePaiement } from "@/lib/gestion/creer-client";
import { lireReglages } from "@/lib/reglages";
import { categorieParId } from "@/content/categories";
import { formaterDate, formaterPrix } from "@/lib/i18n";
import { getSiteUrl } from "@/lib/site-url";
import { envoyerLien, inscrireClient } from "@/app/commercial/actions";
import type { Commission, Entreprise } from "@/lib/types/db";

export default async function EspaceCommercial() {
  const commercial = await exigerCommercial();
  const db = createAdminClient();
  const [clientsRes, commissionsRes, { prix }] = await Promise.all([
    db.from("entreprises").select("*").eq("commercial_id", commercial.id).order("created_at", { ascending: false }),
    db.from("commissions").select("*").eq("commercial_id", commercial.id).order("created_at", { ascending: false }),
    lireReglages(),
  ]);
  if (clientsRes.error || commissionsRes.error) throw new Error("Lecture impossible");
  const clients = clientsRes.data as Entreprise[];
  const commissions = commissionsRes.data as Commission[];
  const nomDe = new Map(clients.map((c) => [c.id, c.nom]));
  const { dues, payees } = totaux(commissions);
  const aVenir = commissionsAVenir(clients, Number(commercial.taux_commission), prix);
  const totalAVenir = aVenir.reduce((t, c) => t + c.montant, 0);

  return (
    <CoquilleGestion titre={commercial.nom} liens={[{ href: "#nouveau", label: "Inscrire un client" }, { href: "#clients", label: "Mes clients" }, { href: "#commissions", label: "Commissions" }]}>
      <div className="grid gap-4 sm:grid-cols-3">
        {[["Commissions dues", dues], ["Commissions payées", payees], ["À venir (renouvellements)", totalAVenir]].map(([titre, montant]) => (
          <div key={titre} className={carte}>
            <p className="text-2xl font-semibold text-nuit">{formaterPrix(Number(montant), "fr")}</p>
            <p className="text-sm text-zinc-500">{titre}</p>
          </div>
        ))}
      </div>

      <div className={carte}>
        <h2 className="mb-2 text-base font-semibold text-nuit">Mon lien de parrainage</h2>
        <p className="mb-3 text-sm text-zinc-500">Un client qui s&apos;inscrit avec ce lien vous est rattaché automatiquement. Taux : {Number(commercial.taux_commission)} %.</p>
        <LienPartage lien={`${getSiteUrl()}/inscription?ref=${commercial.code_parrainage}`} copier="Copier" copie="Copié !" />
      </div>

      <section id="nouveau" className={carte}>
        <h2 className="mb-4 text-base font-semibold text-nuit">Inscrire un client</h2>
        <FormulaireAction action={inscrireClient} bouton="Créer et obtenir le lien de paiement">
          <ChampsClient />
        </FormulaireAction>
      </section>

      <section id="clients" className="space-y-3">
        <h2 className="text-base font-semibold text-nuit">Mes clients ({clients.length})</h2>
        <Tableau entetes={["Établissement", "Statut", "Échéance", "Lien de paiement"]} vide={!clients.length && "Aucun client pour le moment."}>
          {clients.map((c) => {
            const etat = etatAbonnement(c);
            const aPayer = ["en_configuration", "en_attente_paiement", "expire"].includes(etat.statutVente);
            return (
              <tr key={c.id}>
                <td>
                  <strong className="text-nuit">{c.nom}</strong>
                  <br />
                  <span className="text-zinc-500">{c.email_contact} · {categorieParId(c.categorie).nom.fr}</span>
                </td>
                <td>
                  {LIBELLE_STATUT_VENTE[etat.statutVente]}
                  {c.statut_abonnement === "impaye" && <span className="block text-red-600">Paiement en échec</span>}
                </td>
                <td>{etat.echeance ? formaterDate(etat.echeance) : "—"}</td>
                <td className="w-80">
                  {aPayer ? (
                    <div className="space-y-2">
                      <LienPartage lien={lienDePaiement(c)} copier="Copier" copie="Copié !" />
                      <FormulaireAction action={envoyerLien.bind(null, c.id)} bouton="Envoyer par e-mail" secondaire />
                    </div>
                  ) : "—"}
                </td>
              </tr>
            );
          })}
        </Tableau>
      </section>

      <section id="commissions" className="space-y-3">
        <h2 className="text-base font-semibold text-nuit">Commissions</h2>
        <Tableau entetes={["Date", "Client", "Type", "Montant", "État"]} vide={!commissions.length && "Aucune commission pour le moment."}>
          {commissions.map((c) => (
            <tr key={c.id}>
              <td>{formaterDate(c.created_at)}</td>
              <td>{nomDe.get(c.entreprise_id ?? "") ?? "Client réattribué"}</td>
              <td>{c.type === "vente" ? "Vente" : "Renouvellement"}</td>
              <td>{formaterPrix(c.montant_centimes, "fr")} ({Number(c.taux)} %)</td>
              <td>{c.statut === "payee" ? `Payée le ${formaterDate(c.payee_le!)}` : c.statut === "due" ? "Due" : "Annulée"}</td>
            </tr>
          ))}
        </Tableau>
        {aVenir.length > 0 && (
          <Tableau entetes={["Renouvellement prévu", "Client", "Commission estimée"]}>
            {aVenir.map((a) => (
              <tr key={a.entreprise.id}>
                <td>{formaterDate(a.date)}</td>
                <td>{a.entreprise.nom}</td>
                <td>{formaterPrix(a.montant, "fr")}</td>
              </tr>
            ))}
          </Tableau>
        )}
      </section>
    </CoquilleGestion>
  );
}
