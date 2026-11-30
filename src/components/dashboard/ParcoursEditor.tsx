"use client";

import { useState, useTransition } from "react";
import { sauvegarderParcours } from "@/app/dashboard/actions";
import { boutonPrincipal, boutonSecondaire, carte } from "@/components/ui";
import { getDict, type Locale } from "@/lib/i18n";
import type { Langue, Parcours, Prestation, Question, Texte, TypeQuestion } from "@/lib/parcours/types";

type Dict = ReturnType<typeof getDict>["dashboardQuestions"];

const nouvelId = () => `c-${Math.random().toString(36).slice(2, 10)}`;
const vide = (): Texte => ({ fr: "", en: "" });
const nouvelleQuestion = (): Question => ({
  id: nouvelId(),
  texte: vide(),
  type: "choix_unique",
  options: [{ id: nouvelId(), label: vide() }],
});

const remplacer = <T,>(liste: T[], i: number, valeur: T) => liste.map((v, j) => (j === i ? valeur : v));
const sans = <T,>(liste: T[], i: number) => liste.filter((_, j) => j !== i);

/** Saisie bilingue : modifier une langue efface l'autre (si non retouchée) pour la retraduire. */
function ChampBilingue({ valeur, onChange, indication, dict, locale }: { valeur: Texte; onChange: (t: Texte) => void; indication: string; dict: Dict; locale: Locale }) {
  const [retouches, setRetouches] = useState<Langue[]>([]);
  const ordre: Langue[] = locale === "en" ? ["en", "fr"] : ["fr", "en"];
  return (
    <div className="grid min-w-0 flex-1 gap-1.5 md:grid-cols-2">
      {ordre.map((langue) => {
        const autre: Langue = langue === "fr" ? "en" : "fr";
        const nom = langue === "fr" ? dict.french : dict.english;
        return (
          <input
            key={langue}
            value={valeur[langue]}
            maxLength={200}
            aria-label={`${indication} (${nom})`}
            placeholder={`${indication} · ${nom}`}
            onChange={(e) => {
              if (!retouches.includes(langue)) setRetouches([...retouches, langue]);
              const suivant: Texte = { ...valeur, [langue]: e.target.value };
              if (!retouches.includes(autre)) suivant[autre] = "";
              onChange(suivant);
            }}
            className="w-full min-w-0 rounded-lg border border-zinc-200 px-3 py-2 text-base focus:border-zinc-400 focus:outline-none sm:text-sm"
          />
        );
      })}
    </div>
  );
}

function ListeQuestions({ questions, onChange, ajouter, dict, locale, niveau }: { questions: Question[]; onChange: (q: Question[]) => void; ajouter: string; dict: Dict; locale: Locale; niveau: number }) {
  return (
    <div className="space-y-3">
      {questions.map((q, i) => (
        <EditeurQuestion
          key={q.id}
          question={q}
          onChange={(n) => onChange(remplacer(questions, i, n))}
          onSupprimer={() => onChange(sans(questions, i))}
          dict={dict}
          locale={locale}
          niveau={niveau}
        />
      ))}
      {niveau <= 5 && (
        <button type="button" onClick={() => onChange([...questions, nouvelleQuestion()])} className="text-sm font-medium text-signal hover:text-nuit">
          {ajouter}
        </button>
      )}
    </div>
  );
}

function EditeurQuestion({ question, onChange, onSupprimer, dict, locale, niveau }: { question: Question; onChange: (q: Question) => void; onSupprimer: () => void; dict: Dict; locale: Locale; niveau: number }) {
  const choix = question.type === "choix_unique" || question.type === "choix_multiple";
  const options = question.options ?? [];
  const optionVide = () => ({ id: nouvelId(), label: vide() });
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-3">
      <ChampBilingue valeur={question.texte} onChange={(texte) => onChange({ ...question, texte })} indication={dict.questionPlaceholder} dict={dict} locale={locale} />
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <select
          value={question.type}
          onChange={(e) => {
            const type = e.target.value as TypeQuestion;
            const aChoix = type === "choix_unique" || type === "choix_multiple";
            onChange({ ...question, type, options: aChoix ? (options.length ? options : [optionVide()]) : undefined });
          }}
          className="rounded-lg border border-zinc-200 px-2 py-1.5 text-xs text-zinc-600"
        >
          {(["choix_unique", "choix_multiple", "texte_libre"] as const).map((v) => (
            <option key={v} value={v}>
              {dict.typeLabels[v]}
            </option>
          ))}
        </select>
        {choix && (
          <label className="flex items-center gap-2 text-xs text-zinc-600">
            <input type="checkbox" checked={question.autre !== false} onChange={(e) => onChange({ ...question, autre: e.target.checked })} />
            {dict.allowOther}
          </label>
        )}
        <button type="button" onClick={onSupprimer} className="ml-auto text-xs text-red-600">
          {dict.remove}
        </button>
      </div>

      {choix && (
        <ul className="mt-3 space-y-3">
          {options.map((o, i) => (
            <li key={o.id}>
              <div className="flex items-start gap-2">
                <ChampBilingue
                  valeur={o.label}
                  onChange={(label) => onChange({ ...question, options: remplacer(options, i, { ...o, label }) })}
                  indication={dict.answerPlaceholder}
                  dict={dict}
                  locale={locale}
                />
                <button type="button" aria-label={dict.remove} onClick={() => onChange({ ...question, options: sans(options, i) })} className="px-2 py-2 text-sm text-zinc-400 hover:text-red-600">
                  ✕
                </button>
              </div>
              {/* Sous-questions affichées au client seulement s'il choisit cette réponse. */}
              <div className="mt-1.5 border-l-2 border-etoile pl-3">
                <ListeQuestions
                  questions={o.suite ?? []}
                  onChange={(suite) => onChange({ ...question, options: remplacer(options, i, { ...o, suite: suite.length ? suite : undefined }) })}
                  ajouter={dict.addFollowUp}
                  dict={dict}
                  locale={locale}
                  niveau={niveau + 1}
                />
              </div>
            </li>
          ))}
          <li>
            <button type="button" onClick={() => onChange({ ...question, options: [...options, optionVide()] })} className="text-sm font-medium text-nuit">
              {dict.addOption}
            </button>
          </li>
        </ul>
      )}
    </div>
  );
}

export function ParcoursEditor({ initial, modeles, locale }: { initial: Parcours; modeles: Prestation[]; locale: Locale }) {
  const dict = getDict(locale).dashboardQuestions;
  const [parcours, setParcours] = useState(initial);
  // Changer de version remonte les champs (après enregistrement ou rétablissement).
  const [version, setVersion] = useState(0);
  const [message, setMessage] = useState<{ ok: boolean; texte: string } | null>(null);
  const [enCours, demarrer] = useTransition();

  const modifier = (p: Parcours) => {
    setParcours(p);
    setMessage(null);
  };
  const prestations = parcours.prestations;
  const nomDe = (p: Prestation) => p.label[locale] || p.label.fr || p.label.en || dict.newService;

  function enregistrer() {
    demarrer(async () => {
      const resultat = await sauvegarderParcours(parcours);
      if (resultat.ok) {
        setParcours(resultat.parcours);
        setVersion((v) => v + 1);
        setMessage({ ok: true, texte: dict.saved });
      } else setMessage({ ok: false, texte: dict[resultat.erreur] });
    });
  }

  return (
    <div className="space-y-6">
      <section className={carte}>
        <h2 className="text-base font-semibold text-nuit">{dict.servicesTitle}</h2>
        <p className="mt-1 text-sm text-zinc-500">{dict.servicesHelp}</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {modeles.map((m) => (
            <label key={m.id} className="flex min-h-11 items-center gap-3 rounded-xl border border-zinc-200 px-3 py-2 text-sm">
              <input
                type="checkbox"
                className="h-5 w-5 shrink-0"
                checked={prestations.some((p) => p.id === m.id)}
                onChange={(e) =>
                  modifier({
                    ...parcours,
                    prestations: e.target.checked ? [...prestations, structuredClone(m)] : prestations.filter((p) => p.id !== m.id),
                  })
                }
              />
              {m.label[locale]}
            </label>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            const label = vide();
            label[locale] = dict.newService;
            modifier({ ...parcours, prestations: [...prestations, { id: nouvelId(), label, questions: [] }] });
          }}
          className={`${boutonSecondaire} mt-3`}
        >
          {dict.addService}
        </button>
      </section>

      <p className="text-xs text-zinc-500">{dict.englishAuto}</p>

      <div key={version} className="space-y-6">
        <section className={carte}>
          <h2 className="mb-3 text-sm font-semibold text-nuit">{dict.firstQuestion}</h2>
          <ChampBilingue valeur={parcours.questionPrestation} onChange={(questionPrestation) => modifier({ ...parcours, questionPrestation })} indication={dict.questionPlaceholder} dict={dict} locale={locale} />
        </section>

        {prestations.map((p, i) => {
          const modele = modeles.find((m) => m.id === p.id);
          return (
            <details key={p.id} className={carte}>
              <summary className="cursor-pointer text-base font-semibold text-nuit">{nomDe(p)}</summary>
              <div className="mt-4 space-y-4">
                <ChampBilingue valeur={p.label} onChange={(label) => modifier({ ...parcours, prestations: remplacer(prestations, i, { ...p, label }) })} indication={dict.servicesTitle} dict={dict} locale={locale} />
                <ListeQuestions
                  questions={p.questions}
                  onChange={(questions) => modifier({ ...parcours, prestations: remplacer(prestations, i, { ...p, questions }) })}
                  ajouter={dict.addQuestion}
                  dict={dict}
                  locale={locale}
                  niveau={1}
                />
                <div className="flex gap-4 border-t border-zinc-100 pt-3 text-xs">
                  {modele && (
                    <button
                      type="button"
                      onClick={() => {
                        modifier({ ...parcours, prestations: remplacer(prestations, i, structuredClone(modele)) });
                        setVersion((v) => v + 1);
                      }}
                      className="font-medium text-zinc-600"
                    >
                      {dict.resetService}
                    </button>
                  )}
                  <button type="button" onClick={() => modifier({ ...parcours, prestations: sans(prestations, i) })} className="font-medium text-red-600">
                    {dict.remove}
                  </button>
                </div>
              </div>
            </details>
          );
        })}

        <section className={carte}>
          <h2 className="text-base font-semibold text-nuit">{dict.commonTitle}</h2>
          <p className="mb-3 mt-1 text-sm text-zinc-500">{dict.automatic}</p>
          <ListeQuestions questions={parcours.questionsCommunes} onChange={(questionsCommunes) => modifier({ ...parcours, questionsCommunes })} ajouter={dict.addQuestion} dict={dict} locale={locale} niveau={1} />
        </section>
      </div>

      <div className="sticky bottom-0 flex flex-wrap items-center gap-4 border-t border-zinc-200 bg-zinc-50 py-3">
        <button type="button" onClick={enregistrer} disabled={enCours} className={boutonPrincipal}>
          {enCours ? dict.saving : dict.save}
        </button>
        {message && (
          <p role="status" className={`text-sm font-medium ${message.ok ? "text-emerald-700" : "text-red-600"}`}>
            {message.texte}
          </p>
        )}
      </div>
    </div>
  );
}
