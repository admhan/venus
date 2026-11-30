"use client";

import { useEffect, useState } from "react";
import { etapes, lireNote, totalEstime, ID_AUTRE } from "@/lib/parcours/moteur";
import { texteSur } from "@/lib/couleurs";
import type { Langue, Question, Reponse, Reponses } from "@/lib/parcours/types";
import type { EtablissementPublic } from "@/lib/demos";

const TEXTES = {
  fr: {
    progression: (x: number, y: number) => `Question ${x} sur ${y}`,
    suivant: "Suivant →",
    retour: "← Retour",
    passer: "Passer",
    terminer: "Obtenir mon avis",
    plusieursChoix: "Plusieurs choix possibles",
    autre: "Autre chose",
    precisez: "Précisez (facultatif)",
    facultatif: "Facultatif",
    champTexte: "Votre réponse…",
    chargement: "Préparation de votre avis…",
    avisTitre: "Voici votre avis, vous pouvez le modifier",
    avisVide: "La proposition automatique est indisponible. Écrivez votre avis avec vos propres mots.",
    avisPlaceholder: "Votre avis…",
    reessayer: "Réessayer la proposition automatique",
    copierOuvrir: "Copier et ouvrir Google",
    copie: "✓ Avis copié",
    consigne: "Sur Google, collez votre avis dans la zone de texte.",
    rouvrir: "Copier à nouveau et rouvrir Google",
    echecCopie: "La copie automatique a échoué : sélectionnez le texte et copiez-le avant d'ouvrir Google.",
    limite: "Trop de demandes. Patientez quelques minutes.",
    note1: "Très déçu(e)",
    note5: "Très satisfait(e)",
    propulse: "propulsé par starnote",
  },
  en: {
    progression: (x: number, y: number) => `Question ${x} of ${y}`,
    suivant: "Next →",
    retour: "← Back",
    passer: "Skip",
    terminer: "Get my review",
    plusieursChoix: "Multiple choices possible",
    autre: "Something else",
    precisez: "Tell us more (optional)",
    facultatif: "Optional",
    champTexte: "Your answer…",
    chargement: "Preparing your review…",
    avisTitre: "Here's your review, feel free to edit it",
    avisVide: "The automatic suggestion isn't available. Please write your review in your own words.",
    avisPlaceholder: "Your review…",
    reessayer: "Try the automatic suggestion again",
    copierOuvrir: "Copy and open Google",
    copie: "✓ Review copied",
    consigne: "On Google, paste your review into the text box.",
    rouvrir: "Copy again and reopen Google",
    echecCopie: "Automatic copy failed: select the text and copy it before opening Google.",
    limite: "Too many requests. Please wait a few minutes.",
    note1: "Very disappointed",
    note5: "Very satisfied",
    propulse: "powered by starnote",
  },
} as const;

type Phase = "questions" | "chargement" | "avis";

async function copierTexte(texte: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texte);
    return true;
  } catch {
    // Repli pour les navigateurs intégrés qui refusent l'API presse-papiers.
    const zone = document.createElement("textarea");
    zone.value = texte;
    zone.style.position = "fixed";
    zone.style.opacity = "0";
    document.body.appendChild(zone);
    zone.select();
    const ok = document.execCommand("copy");
    zone.remove();
    return ok;
  }
}

export function Questionnaire({
  etablissement,
  source,
  langueInitiale,
}: {
  etablissement: EtablissementPublic;
  source: { slug: string } | { demo: string };
  langueInitiale: Langue;
}) {
  const [langue, setLangue] = useState<Langue>(langueInitiale);
  const [index, setIndex] = useState(0);
  const [reponses, setReponses] = useState<Reponses>({});
  const [phase, setPhase] = useState<Phase>("questions");
  const [avis, setAvis] = useState("");
  const [iaIndisponible, setIaIndisponible] = useState(false);
  const [erreurLimite, setErreurLimite] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [copie, setCopie] = useState<"non" | "ok" | "echec">("non");

  const t = TEXTES[langue];
  const liste = etapes(etablissement.parcours, reponses);
  const question = liste[Math.min(index, liste.length - 1)];
  const total = totalEstime(etablissement.parcours, reponses);
  const couleur = etablissement.couleur_primaire;
  const encre = texteSur(couleur);

  useEffect(() => {
    document.documentElement.lang = langue;
  }, [langue]);

  async function generer(finales: Reponses) {
    setPhase("chargement");
    setErreurLimite(false);
    try {
      const res = await fetch("/api/avis/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...source, langue, reponses: finales }),
      });
      const data = await res.json();
      if (res.status === 429) setErreurLimite(true);
      setAvis(data.avis ?? "");
      setSessionId(data.sessionId ?? null);
      setIaIndisponible(!data.avis);
    } catch {
      setIaIndisponible(true);
    }
    setPhase("avis");
  }

  function repondre(reponse: Reponse | null) {
    const suivantes = { ...reponses };
    if (reponse) suivantes[question.id] = reponse;
    else delete suivantes[question.id];
    setReponses(suivantes);
    const nouvelleListe = etapes(etablissement.parcours, suivantes);
    if (index + 1 < nouvelleListe.length) setIndex(index + 1);
    else if (lireNote(suivantes) !== null) generer(suivantes);
  }

  function copierEtSuivre() {
    // Le lien s'ouvre nativement : aucun blocage de fenêtre sur mobile.
    copierTexte(avis).then((ok) => setCopie(ok ? "ok" : "echec"));
    if (sessionId) {
      fetch("/api/avis/copie", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, avisFinal: avis }),
        keepalive: true,
      }).catch(() => {});
    }
  }

  const lienGoogle =
    etablissement.google_review_url ||
    `https://www.google.com/search?q=${encodeURIComponent(etablissement.nom[langue])}`;

  return (
    <div className="flex w-full max-w-md flex-col overflow-hidden bg-white sm:rounded-[1.75rem] sm:border sm:border-zinc-200 sm:shadow-xl">
      <header
        className="flex items-center justify-between gap-3 px-5 py-5 sm:px-6"
        style={{ backgroundColor: couleur, color: encre }}
      >
        <div className="flex min-w-0 items-center gap-3">
          {etablissement.logo_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={etablissement.logo_url} alt="" className="h-11 w-11 shrink-0 rounded-xl bg-white object-contain p-1" />
          )}
          <p className="break-words text-base font-semibold">{etablissement.nom[langue]}</p>
        </div>
        {phase === "questions" && (
          <div className="flex shrink-0 gap-1 text-xs font-semibold">
            {(["fr", "en"] as const).map((l) => (
              <button
                key={l}
                onClick={() => setLangue(l)}
                aria-pressed={langue === l}
                className={`rounded px-2.5 py-1.5 ${langue === l ? "ring-1 ring-current" : "opacity-60"}`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        )}
      </header>

      {phase === "questions" && question && (
        <>
          <div
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={total}
            aria-valuenow={index + 1}
            className="h-1.5 w-full bg-zinc-100"
          >
            <div className="h-full transition-all" style={{ width: `${((index + 1) / total) * 100}%`, backgroundColor: couleur }} />
          </div>
          <div className="p-5 sm:p-6">
            <div className="mb-3 flex items-center justify-between text-xs text-zinc-500">
              <span aria-live="polite">{t.progression(index + 1, total)}</span>
              {index > 0 && (
                <button onClick={() => setIndex(index - 1)} className="py-1 font-medium hover:text-nuit">
                  {t.retour}
                </button>
              )}
            </div>
            <Etape
              key={question.id}
              question={question}
              langue={langue}
              initiale={reponses[question.id]}
              couleur={couleur}
              derniere={index + 1 === liste.length}
              onRepondre={repondre}
            />
          </div>
        </>
      )}

      {phase === "chargement" && (
        <div className="flex flex-col items-center gap-4 p-14 text-center" role="status">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-200" style={{ borderTopColor: couleur }} />
          <p className="text-sm text-zinc-500">{t.chargement}</p>
        </div>
      )}

      {phase === "avis" && (
        <div className="p-5 sm:p-6">
          <label htmlFor="avis" className="mb-3 block text-sm font-semibold text-nuit">
            {iaIndisponible ? (erreurLimite ? t.limite : t.avisVide) : t.avisTitre}
          </label>
          <textarea
            id="avis"
            value={avis}
            onChange={(e) => {
              setAvis(e.target.value);
              setCopie("non");
            }}
            rows={7}
            placeholder={t.avisPlaceholder}
            className="w-full resize-y rounded-xl border border-zinc-200 p-4 text-base text-zinc-700 focus:border-zinc-400 focus:outline-none"
          />
          {iaIndisponible && (
            <button onClick={() => generer(reponses)} className="mt-2 text-sm font-medium text-zinc-600 underline">
              {t.reessayer}
            </button>
          )}
          <p className="mt-4 rounded-xl bg-zinc-100 px-4 py-3 text-sm text-zinc-700">{t.consigne}</p>
          <p aria-live="assertive" className="mt-3 text-center text-sm font-semibold">
            {copie === "ok" && <span className="text-emerald-700">{t.copie}</span>}
            {copie === "echec" && <span className="text-red-600">{t.echecCopie}</span>}
          </p>
          {avis.trim() ? (
            <a
              href={lienGoogle}
              target="_blank"
              rel="noopener noreferrer"
              onClick={copierEtSuivre}
              className="mt-2 flex min-h-12 w-full items-center justify-center rounded-full px-4 py-3 text-center text-sm font-semibold"
              style={{ backgroundColor: couleur, color: encre }}
            >
              {copie === "ok" ? t.rouvrir : t.copierOuvrir}
            </a>
          ) : (
            <span
              aria-disabled="true"
              className="mt-2 flex min-h-12 w-full items-center justify-center rounded-full text-sm font-semibold opacity-40"
              style={{ backgroundColor: couleur, color: encre }}
            >
              {t.copierOuvrir}
            </span>
          )}
        </div>
      )}

      <p className="pb-4 text-center text-[11px] text-zinc-400">{t.propulse}</p>
    </div>
  );
}

function Etape({
  question,
  langue,
  initiale,
  couleur,
  derniere,
  onRepondre,
}: {
  question: Question;
  langue: Langue;
  initiale: Reponse | undefined;
  couleur: string;
  derniere: boolean;
  onRepondre: (reponse: Reponse | null) => void;
}) {
  const t = TEXTES[langue];
  const [ids, setIds] = useState<string[]>(initiale?.ids ?? []);
  const [autre, setAutre] = useState(initiale?.autre ?? "");
  const [libre, setLibre] = useState(initiale?.texte ?? "");
  const encre = texteSur(couleur);
  const multiple = question.type === "choix_multiple";
  const styleActif = { backgroundColor: couleur, borderColor: couleur, color: encre };
  const classeBouton = "min-h-12 w-full rounded-xl border px-4 py-3 text-left text-sm transition-colors";
  const boutonSuite = "mt-5 flex min-h-12 w-full items-center justify-center rounded-full text-sm font-semibold disabled:opacity-30";
  const libelleSuite = derniere ? t.terminer : t.suivant;

  const titre = <h1 className="text-lg font-semibold text-nuit">{question.texte[langue]}</h1>;

  if (question.type === "note") {
    return (
      <div>
        {titre}
        <div className="mt-6 grid grid-cols-5 gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              onClick={() => onRepondre({ ids: [String(n)] })}
              aria-label={`${n}/5`}
              className="flex h-14 flex-col items-center justify-center rounded-xl border border-zinc-200 text-base font-semibold text-zinc-700"
              style={ids[0] === String(n) ? styleActif : undefined}
            >
              {n}
              <span aria-hidden="true" className="text-xs leading-none">★</span>
            </button>
          ))}
        </div>
        <div className="mt-2 flex justify-between gap-4 text-xs text-zinc-500">
          <span>{t.note1}</span>
          <span className="text-right">{t.note5}</span>
        </div>
      </div>
    );
  }

  if (question.type === "texte_libre") {
    return (
      <div>
        {titre}
        <p className="mt-1 text-xs text-zinc-500">{t.facultatif}</p>
        <textarea
          value={libre}
          onChange={(e) => setLibre(e.target.value)}
          rows={4}
          maxLength={1000}
          aria-label={question.texte[langue]}
          placeholder={t.champTexte}
          className="mt-4 w-full resize-none rounded-xl border border-zinc-200 p-4 text-base text-zinc-700 focus:border-zinc-400 focus:outline-none"
        />
        <button
          onClick={() => onRepondre(libre.trim() ? { texte: libre.trim() } : null)}
          className={boutonSuite}
          style={{ backgroundColor: couleur, color: encre }}
        >
          {derniere ? t.terminer : libre.trim() ? t.suivant : t.passer}
        </button>
      </div>
    );
  }

  const choix = (question.options ?? []).map((o) => ({ id: o.id, label: o.label[langue] }));
  if (question.autre !== false) choix.push({ id: ID_AUTRE, label: t.autre });
  const autreChoisi = ids.includes(ID_AUTRE);

  function choisir(id: string) {
    if (multiple) {
      setIds((prec) => (prec.includes(id) ? prec.filter((i) => i !== id) : [...prec, id]));
    } else if (id === ID_AUTRE) {
      setIds([id]);
    } else {
      onRepondre({ ids: [id] });
    }
  }

  return (
    <div>
      {titre}
      {multiple && <p className="mt-1 text-xs text-zinc-500">{t.plusieursChoix}</p>}
      <div className="mt-4 space-y-2.5">
        {choix.map((c) => {
          const actif = ids.includes(c.id);
          return (
            <button
              key={c.id}
              onClick={() => choisir(c.id)}
              aria-pressed={actif}
              className={`${classeBouton} ${actif ? "" : "border-zinc-200 bg-zinc-50 text-zinc-700"}`}
              style={actif ? styleActif : undefined}
            >
              {c.label}
            </button>
          );
        })}
      </div>
      {autreChoisi && (
        <input
          autoFocus
          value={autre}
          onChange={(e) => setAutre(e.target.value)}
          maxLength={300}
          aria-label={t.precisez}
          placeholder={t.precisez}
          className="mt-3 w-full rounded-xl border border-zinc-200 px-4 py-3 text-base focus:border-zinc-400 focus:outline-none"
        />
      )}
      {(multiple || autreChoisi) && (
        <button
          onClick={() => onRepondre({ ids, ...(autreChoisi && autre.trim() ? { autre: autre.trim() } : {}) })}
          disabled={ids.length === 0}
          className={boutonSuite}
          style={{ backgroundColor: couleur, color: encre }}
        >
          {libelleSuite}
        </button>
      )}
    </div>
  );
}
