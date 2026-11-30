import { ID_AUTRE, ID_COMMENTAIRE, ID_NOTE, ID_PRESTATION } from "@/lib/parcours/moteur";
import type { Parcours, Question } from "@/lib/parcours/types";

const PROFONDEUR_MAX = 6;
const QUESTIONS_MAX = 200;

/** Identifiants uniques et non réservés, choix non vides, taille et profondeur bornées. */
export function identifiantsValides(parcours: Parcours): boolean {
  const reserves = new Set([ID_PRESTATION, ID_NOTE, ID_COMMENTAIRE, ID_AUTRE]);
  const vus = new Set<string>();
  let total = 0;
  function visiter(q: Question, profondeur: number): boolean {
    if (profondeur > PROFONDEUR_MAX || ++total > QUESTIONS_MAX || reserves.has(q.id) || vus.has(q.id)) return false;
    vus.add(q.id);
    const choix = q.type === "choix_unique" || q.type === "choix_multiple";
    if (choix && !q.options?.length) return false;
    const ids = (q.options ?? []).map((o) => o.id);
    if (new Set(ids).size !== ids.length || ids.includes(ID_AUTRE)) return false;
    return (q.options ?? []).every((o) => (o.suite ?? []).every((s) => visiter(s, profondeur + 1)));
  }
  const prestations = parcours.prestations.map((p) => p.id);
  if (new Set(prestations).size !== prestations.length || prestations.includes(ID_AUTRE)) return false;
  return [...parcours.prestations.flatMap((p) => p.questions), ...parcours.questionsCommunes].every((q) => visiter(q, 1));
}
