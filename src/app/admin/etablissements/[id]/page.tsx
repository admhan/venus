import { notFound } from "next/navigation";
import { FormulaireAction } from "@/components/gestion/FormulaireAction";
import { LienPartage } from "@/components/dashboard/LienPartage";
import { boutonPrincipal, carte, champ, libelle } from "@/components/ui";
import { exigerAdmin } from "@/lib/auth/roles";
import { createAdminClient } from "@/lib/supabase/admin";
import { etatAbonnement, LIBELLE_STATUT_ABONNEMENT } from "@/lib/abonnement/etat";
import { lienDePaiement } from "@/lib/gestion/creer-client";
import { CATEGORIES } from "@/content/categories";
import { formaterDate } from "@/lib/i18n";
import { getSiteUrl } from "@/lib/site-url";
import {
  agirEnTantQue, basculerSuspension, envoyerLienPaiementAdmin, modifierEtablissement, prolongerAcces, reattribuer,
} from "@/app/admin/actions";
import type { Commercial, Entreprise } from "@/lib/types/db";

export default async function FicheEtablissement({ params }: { params: Promise<{ id: string }> }) {
  await exigerAdmin();
  const { id } = await params;
  const db = createAdminClient();
  const { data: e } = await db.from("entreprises").select("*").eq("id", id).maybeSingle<Entreprise>();
  if (!e) notFound();
  const { data: coms } = await db.from("commerciaux").select("*").order("nom");
  const commerciaux = (coms ?? []) as Commercial[];
  const etat = etatAbonnement(e);
  const saisie = (nom: string, texte: string, valeur: string, type = "text") => (
    <label className="block">
      <span className={libelle}>{texte}</span>
      <input name={nom} type={type} defaultValue={valeur} className={champ} />
    </label>
  );

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-nuit">{e.nom}</h1>
          <p className="text-sm text-zinc-500">
            {LIBELLE_STATUT_ABONNEMENT[etat.statutAffiche]} · questionnaire {etat.acces ? "en ligne" : "hors ligne"}
            {etat.echeance ? ` · échéance ${formaterDate(etat.echeance)}` : ""}
          </p>
        </div>
        <form action={agirEnTantQue.bind(null, e.id)}>
          <button className={boutonPrincipal}>Accéder à son espace « en tant que »</button>
        </form>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <section className={carte}>
          <h2 className="mb-3 font-semibold text-nuit">Fiche</h2>
          <FormulaireAction action={modifierEtablissement.bind(null, e.id)} bouton="Enregistrer">
            {saisie("nom", "Nom", e.nom)}
            {saisie("slug", "Adresse de la page", e.slug)}
            <label className="block">
              <span className={libelle}>Catégorie (la changer réinitialise le questionnaire)</span>
              <select name="categorie" defaultValue={e.categorie} className={champ}>
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.nom.fr}</option>
                ))}
              </select>
            </label>
            {saisie("email_contact", "E-mail du gérant (ne change pas son identifiant de connexion)", e.email_contact, "email")}
            {saisie("google_review_url", "Lien d'avis Google", e.google_review_url ?? "")}
          </FormulaireAction>
        </section>

        <div className="space-y-6">
          <section className={carte}>
            <h2 className="mb-3 font-semibold text-nuit">Accès</h2>
            <FormulaireAction action={prolongerAcces.bind(null, e.id)} bouton="Enregistrer l'accès">
              {saisie("jusqu_au", "Accorder ou prolonger l'accès jusqu'au (vide = retirer)", e.acces_manuel_jusqu_au?.slice(0, 10) ?? "", "date")}
              <p className="text-xs text-zinc-500">Accès accordé à la main (offert, virement…). Il ne modifie pas les prélèvements Stripe.</p>
            </FormulaireAction>
            <div className="mt-5 border-t border-zinc-100 pt-4">
              <FormulaireAction
                action={basculerSuspension.bind(null, e.id, !e.suspendu_manuellement)}
                bouton={e.suspendu_manuellement ? "Lever la suspension" : "Suspendre"}
                confirmer={e.suspendu_manuellement ? undefined : "Suspendre cet établissement ? Son questionnaire sera hors ligne. Les prélèvements Stripe ne sont pas arrêtés."}
                secondaire
              />
            </div>
          </section>

          <section className={`${carte} space-y-3`}>
            <h2 className="font-semibold text-nuit">Liens</h2>
            <p className="text-xs text-zinc-500">Questionnaire</p>
            <LienPartage lien={`${getSiteUrl()}/${e.slug}`} copier="Copier" copie="Copié !" />
            <p className="text-xs text-zinc-500">Lien de paiement (à transmettre au gérant uniquement)</p>
            <LienPartage lien={lienDePaiement(e)} copier="Copier" copie="Copié !" />
            <FormulaireAction action={envoyerLienPaiementAdmin.bind(null, e.id)} bouton="Envoyer le lien par e-mail" secondaire />
          </section>

          <section className={carte}>
            <h2 className="mb-3 font-semibold text-nuit">Commercial</h2>
            <FormulaireAction action={reattribuer.bind(null, e.id)} bouton="Réattribuer">
              <select name="commercial_id" aria-label="Commercial" defaultValue={e.commercial_id ?? ""} className={champ}>
                <option value="">Aucun</option>
                {commerciaux.map((c) => (
                  <option key={c.id} value={c.id}>{c.nom}{c.actif ? "" : " (désactivé)"}</option>
                ))}
              </select>
            </FormulaireAction>
          </section>

          {e.facturation && (
            <section className={`${carte} text-sm text-zinc-700`}>
              <h2 className="mb-2 font-semibold text-nuit">Facturation</h2>
              <p>{e.facturation.raison_sociale}</p>
              <p>{e.facturation.adresse}, {e.facturation.code_postal} {e.facturation.ville} ({e.facturation.pays})</p>
              <p>SIREN/SIRET : {e.facturation.siret}</p>
              {e.facturation.tva_intra && <p>TVA : {e.facturation.tva_intra}</p>}
              <p>{e.facturation.representant} · {e.facturation.email_facturation}</p>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
