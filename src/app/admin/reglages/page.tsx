import { FormulaireAction } from "@/components/gestion/FormulaireAction";
import { carte, champ, libelle } from "@/components/ui";
import { exigerAdmin } from "@/lib/auth/roles";
import { lireReglages, vendeurComplet, type Vendeur } from "@/lib/reglages";
import { diagnostic } from "@/lib/gestion/diagnostic";
import { CATEGORIES } from "@/content/categories";
import { appliquerAuxAbonnements, enregistrerPrix, enregistrerTva, enregistrerVendeur } from "@/app/admin/actions";

const CHAMPS_VENDEUR: [keyof Vendeur, string][] = [
  ["nom", "Nom ou raison sociale (ajouter « EI » pour une entreprise individuelle) *"],
  ["forme_juridique", "Forme juridique et capital"],
  ["adresse", "Adresse complète *"],
  ["siren", "SIREN *"],
  ["immatriculation", "Immatriculation (RCS ou répertoire des métiers + ville)"],
  ["email", "E-mail de contact *"],
  ["telephone", "Téléphone"],
  ["mentions_complementaires", "Autres mentions obligatoires"],
];

export default async function PageReglages() {
  await exigerAdmin();
  const [{ prix, tvaActive, vendeur }, points] = await Promise.all([lireReglages(), diagnostic()]);

  return (
    <>
      <h1 className="text-2xl font-semibold text-nuit">Réglages</h1>
      <section className={carte}>
        <h2 className="mb-3 font-semibold text-nuit">État de la configuration</h2>
        <ul className="space-y-2 text-sm">
          {points.map((p) => (
            <li key={p.nom}>
              <span className={p.ok ? "text-emerald-700" : "text-amber-700"}>{p.ok ? "✓" : "⚠"} {p.nom}</span>
              {!p.ok && <span className="text-zinc-500"> — {p.aide}</span>}
            </li>
          ))}
        </ul>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <section className={carte}>
          <h2 className="mb-3 font-semibold text-nuit">Informations du vendeur (sur chaque facture)</h2>
          {!vendeurComplet(vendeur) && <p className="mb-3 text-sm text-amber-700">Incomplet : le paiement réel reste bloqué tant que les champs * sont vides.</p>}
          <FormulaireAction action={enregistrerVendeur} bouton="Enregistrer">
            {CHAMPS_VENDEUR.map(([cle, texte]) => (
              <label key={cle} className="block">
                <span className={libelle}>{texte}</span>
                <input name={cle} defaultValue={vendeur[cle]} className={champ} />
              </label>
            ))}
          </FormulaireAction>
        </section>

        <div className="space-y-6">
          <section className={carte}>
            <h2 className="mb-3 font-semibold text-nuit">Prix annuels (€ hors taxes)</h2>
            <FormulaireAction action={enregistrerPrix} bouton="Enregistrer les prix">
              {CATEGORIES.map((c) => (
                <label key={c.id} className="block">
                  <span className={libelle}>{c.nom.fr}</span>
                  <input name={c.id} inputMode="decimal" defaultValue={prix[c.id] / 100} className={champ} />
                </label>
              ))}
            </FormulaireAction>
          </section>

          <section className={carte}>
            <h2 className="mb-2 font-semibold text-nuit">TVA</h2>
            <p className="mb-3 text-sm text-zinc-600">
              Décoché : franchise en base, les factures portent « TVA non applicable, art. 293 B du CGI ». À cocher seulement une fois redevable de la TVA
              <strong> et après avoir activé Stripe Tax</strong> (immatriculation France ajoutée dans Stripe) : Stripe calcule alors la TVA française,
              l&apos;autoliquidation UE et l&apos;exonération hors UE.
            </p>
            <FormulaireAction action={enregistrerTva} bouton="Enregistrer">
              <label className="flex items-center gap-3 text-sm font-medium">
                <input type="checkbox" name="active" defaultChecked={tvaActive} className="h-5 w-5" />
                Je suis redevable de la TVA (activer Stripe Tax)
              </label>
            </FormulaireAction>
          </section>

          <section className={carte}>
            <h2 className="mb-2 font-semibold text-nuit">Abonnements existants</h2>
            <p className="mb-3 text-sm text-zinc-600">Après un changement de TVA ou d&apos;informations vendeur, reportez-le sur les abonnements en cours.</p>
            <FormulaireAction action={appliquerAuxAbonnements} bouton="Mettre à jour les abonnements existants" confirmer="Mettre à jour tous les abonnements en cours ?" secondaire />
          </section>
        </div>
      </div>
    </>
  );
}
