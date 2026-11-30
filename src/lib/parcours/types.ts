export type Langue = "fr" | "en";

export interface Texte {
  fr: string;
  en: string;
}

export type TypeQuestion = "choix_unique" | "choix_multiple" | "texte_libre" | "note";

export interface Option {
  id: string;
  label: Texte;
  /** Questions posées uniquement si cette réponse est choisie (autant de niveaux que voulu). */
  suite?: Question[];
}

export interface Question {
  id: string;
  texte: Texte;
  type: TypeQuestion;
  options?: Option[];
  /** Propose « Autre chose » avec un champ de précision (activé par défaut). */
  autre?: boolean;
}

export interface Prestation {
  id: string;
  label: Texte;
  questions: Question[];
}

export interface Parcours {
  questionPrestation: Texte;
  prestations: Prestation[];
  /** Posées après la branche de la prestation, quelle qu'elle soit. */
  questionsCommunes: Question[];
}

export interface Reponse {
  ids?: string[];
  autre?: string;
  texte?: string;
}

export type Reponses = Record<string, Reponse>;
