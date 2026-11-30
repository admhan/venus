import type { Option, Prestation, Question, Texte } from "@/lib/parcours/types";

export const t = (fr: string, en: string): Texte => ({ fr, en });
export const opt = (id: string, fr: string, en: string, suite?: Question[]): Option => ({
  id,
  label: t(fr, en),
  ...(suite ? { suite } : {}),
});
export const un = (id: string, fr: string, en: string, options: Option[]): Question => ({
  id,
  texte: t(fr, en),
  type: "choix_unique",
  options,
});
export const plusieurs = (id: string, fr: string, en: string, options: Option[]): Question => ({
  id,
  texte: t(fr, en),
  type: "choix_multiple",
  options,
});
export const prestation = (id: string, fr: string, en: string, questions: Question[]): Prestation => ({
  id,
  label: t(fr, en),
  questions,
});

/** Question de résultat réutilisable (identifiant unique par prestation). */
export const resultat = (prefixe: string): Question =>
  un(`${prefixe}-resultat`, "Que pensez-vous du résultat ?", "What do you think of the result?", [
    opt("parfait", "Exactement ce que je voulais", "Exactly what I wanted"),
    opt("satisfait", "Satisfaisant", "Satisfactory"),
    opt("mitige", "Mitigé", "Mixed feelings"),
    opt("decu", "Décevant", "Disappointing"),
  ]);
