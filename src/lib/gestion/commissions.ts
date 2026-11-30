import { etatAbonnement } from "@/lib/abonnement/etat";
import type { Commission, Entreprise } from "@/lib/types/db";
import type { IdCategorie } from "@/content/categories";

export function totaux(commissions: Commission[]) {
  const somme = (statut: Commission["statut"]) =>
    commissions.filter((c) => c.statut === statut).reduce((t, c) => t + c.montant_centimes, 0);
  return { dues: somme("due"), payees: somme("payee") };
}

/** Commissions attendues au prochain renouvellement, au tarif et au taux actuels. */
export function commissionsAVenir(
  clients: Entreprise[],
  taux: number,
  prix: Record<IdCategorie, number>
): { entreprise: Entreprise; date: Date; montant: number }[] {
  return clients
    .flatMap((e) => {
      const etat = etatAbonnement(e);
      if (e.statut_abonnement !== "actif" || e.resiliation_demandee || !etat.acces || !e.periode_fin) return [];
      return [{ entreprise: e, date: new Date(e.periode_fin), montant: Math.round((prix[e.categorie] * taux) / 100) }];
    })
    .sort((a, b) => a.date.getTime() - b.date.getTime());
}
