/**
 * Formules vendues. Pour ajouter une durée plus tard (ex. 24 mois ou mensuel),
 * ajoutez une entrée ici : paiement, factures et renouvellements s'adaptent.
 * Contrainte : echeances = 1, ou strictement inférieur à dureeMois.
 */
export const FORMULES = {
  annuel: { id: "annuel", dureeMois: 12, echeances: [1, 3, 4] },
} as const;

export const FORMULE_PAR_DEFAUT = FORMULES.annuel;

export function montantEcheance(totalCentimes: number, echeances: number): number {
  // Arrondi à l'inférieur : le fractionnement ne coûte jamais un centime de plus.
  return Math.floor(totalCentimes / echeances);
}

export function ajouterMois(date: Date, mois: number): Date {
  const d = new Date(date);
  const jour = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + mois);
  const dernier = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(jour, dernier));
  return d;
}

/** Début (en secondes Unix) du terme contractuel qui contient l'instant donné. */
export function debutDuTerme(debutAbonnement: number, instant: number, dureeMois: number): number {
  // Marge d'un jour : une facture de renouvellement peut être datée juste avant l'anniversaire.
  const repere = instant + 86_400;
  let k = 0;
  while (ajouterMois(new Date(debutAbonnement * 1000), (k + 1) * dureeMois).getTime() / 1000 <= repere) k++;
  return Math.floor(ajouterMois(new Date(debutAbonnement * 1000), k * dureeMois).getTime() / 1000);
}

export function finDuTerme(debutTerme: number, dureeMois: number): number {
  return Math.floor(ajouterMois(new Date(debutTerme * 1000), dureeMois).getTime() / 1000);
}
