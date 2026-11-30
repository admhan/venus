import type { Langue, Parcours, Question, Reponse, Reponses } from "@/lib/parcours/types";

export const ID_PRESTATION = "prestation";
export const ID_NOTE = "note";
export const ID_COMMENTAIRE = "commentaire";
export const ID_AUTRE = "__autre";

const QUESTION_NOTE: Question = {
  id: ID_NOTE,
  type: "note",
  texte: { fr: "Quelle note donnez-vous à votre expérience ?", en: "How would you rate your experience?" },
};

const QUESTION_COMMENTAIRE: Question = {
  id: ID_COMMENTAIRE,
  type: "texte_libre",
  texte: { fr: "Voulez-vous ajouter quelque chose ?", en: "Would you like to add anything?" },
};

export function questionPrestation(parcours: Parcours): Question {
  return {
    id: ID_PRESTATION,
    type: "choix_unique",
    texte: parcours.questionPrestation,
    autre: true,
    options: parcours.prestations.map((p) => ({ id: p.id, label: p.label, suite: p.questions })),
  };
}

/**
 * Liste ordonnée des questions visibles compte tenu des réponses déjà données.
 * La note et le commentaire libre ferment toujours le parcours.
 */
export function etapes(parcours: Parcours, reponses: Reponses): Question[] {
  const liste: Question[] = [];
  const vues = new Set<string>();

  function visiter(question: Question) {
    if (vues.has(question.id)) return;
    vues.add(question.id);
    liste.push(question);
    const choisies = reponses[question.id]?.ids ?? [];
    for (const option of question.options ?? []) {
      if (choisies.includes(option.id)) (option.suite ?? []).forEach(visiter);
    }
  }

  visiter(questionPrestation(parcours));
  parcours.questionsCommunes.forEach(visiter);
  visiter(QUESTION_NOTE);
  visiter(QUESTION_COMMENTAIRE);
  return liste;
}

/**
 * « Y » de « Question X sur Y ». Tant que la prestation n'est pas choisie, on
 * l'estime avec la première prestation pour éviter un total qui bondit.
 */
export function totalEstime(parcours: Parcours, reponses: Reponses): number {
  if (reponses[ID_PRESTATION] || parcours.prestations.length === 0) {
    return etapes(parcours, reponses).length;
  }
  return etapes(parcours, { ...reponses, [ID_PRESTATION]: { ids: [parcours.prestations[0].id] } }).length;
}

export function lireNote(reponses: Reponses): number | null {
  const n = Number(reponses[ID_NOTE]?.ids?.[0]);
  return Number.isInteger(n) && n >= 1 && n <= 5 ? n : null;
}

function valeurLisible(question: Question, reponse: Reponse, langue: Langue): string {
  if (question.type === "texte_libre") return reponse.texte?.trim() ?? "";
  if (question.type === "note") return reponse.ids?.[0] ? `${reponse.ids[0]}/5` : "";

  return (reponse.ids ?? [])
    .map((id) => {
      if (id === ID_AUTRE) return reponse.autre?.trim() ?? "";
      return question.options?.find((o) => o.id === id)?.label[langue] ?? "";
    })
    .filter(Boolean)
    .join(", ");
}

/** Toutes les réponses détaillées du chemin suivi, en clair et dans la langue du client. */
export function transcription(parcours: Parcours, reponses: Reponses, langue: Langue) {
  return etapes(parcours, reponses).flatMap((question) => {
    const reponse = reponses[question.id];
    if (!reponse) return [];
    const valeur = valeurLisible(question, reponse, langue);
    return valeur ? [{ question: question.texte[langue], reponse: valeur }] : [];
  });
}
