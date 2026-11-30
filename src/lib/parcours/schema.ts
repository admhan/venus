import { z } from "zod";
import type { Parcours, Question } from "@/lib/parcours/types";

const texte = z.object({ fr: z.string().trim().max(200), en: z.string().trim().max(200) });
const identifiant = z.string().min(1).max(80);

const question: z.ZodType<Question> = z.lazy(() =>
  z.object({
    id: identifiant,
    texte,
    type: z.enum(["choix_unique", "choix_multiple", "texte_libre", "note"]),
    autre: z.boolean().optional(),
    options: z
      .array(z.object({ id: identifiant, label: texte, suite: z.array(question).max(15).optional() }))
      .max(20)
      .optional(),
  })
);

export const schemaParcours: z.ZodType<Parcours> = z.object({
  questionPrestation: texte,
  prestations: z
    .array(z.object({ id: identifiant, label: texte, questions: z.array(question).max(15) }))
    .min(1)
    .max(30),
  questionsCommunes: z.array(question).max(15),
});

/** Tous les couples FR/EN d'un parcours (pour valider ou traduire). */
export function tousLesTextes(parcours: Parcours): { fr: string; en: string }[] {
  const textes = [parcours.questionPrestation];
  function visiter(q: Question) {
    textes.push(q.texte);
    for (const o of q.options ?? []) {
      textes.push(o.label);
      (o.suite ?? []).forEach(visiter);
    }
  }
  for (const p of parcours.prestations) {
    textes.push(p.label);
    p.questions.forEach(visiter);
  }
  parcours.questionsCommunes.forEach(visiter);
  return textes;
}
