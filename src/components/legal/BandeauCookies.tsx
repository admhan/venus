"use client";

import { useSyncExternalStore } from "react";

const CLE = "starnote-cookies";
const EVENEMENT = "starnote-cookies-ok";

function abonner(rappel: () => void) {
  window.addEventListener(EVENEMENT, rappel);
  return () => window.removeEventListener(EVENEMENT, rappel);
}

function estAccepte(): boolean {
  try {
    return localStorage.getItem(CLE) === "1";
  } catch {
    return false;
  }
}

export function BandeauCookiesClient({
  texte,
  accepter,
  plus,
  lien,
}: {
  texte: string;
  accepter: string;
  plus: string;
  lien: string;
}) {
  // Côté serveur on considère le bandeau accepté : il n'apparaît qu'après lecture du choix.
  const accepte = useSyncExternalStore(abonner, estAccepte, () => true);
  if (accepte) return null;

  return (
    <div className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-2xl rounded-2xl border border-zinc-200 bg-white p-4 shadow-xl sm:flex sm:items-center sm:gap-4">
      <p className="text-sm text-zinc-600">
        {texte}{" "}
        <a href={lien} className="font-medium text-signal underline">
          {plus}
        </a>
      </p>
      <button
        onClick={() => {
          try {
            localStorage.setItem(CLE, "1");
          } catch {}
          window.dispatchEvent(new Event(EVENEMENT));
        }}
        className="mt-3 h-10 w-full shrink-0 rounded-full bg-nuit px-5 text-sm font-semibold text-white sm:mt-0 sm:w-auto"
      >
        {accepter}
      </button>
    </div>
  );
}
