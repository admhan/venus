"use client";

import { useState, useTransition } from "react";
import { LienPartage } from "@/components/dashboard/LienPartage";
import { boutonPrincipal, boutonSecondaire } from "@/components/ui";
import type { EtatAction } from "@/lib/gestion/types";

/** Formulaire d'administration : appelle une action serveur et affiche son résultat. */
export function FormulaireAction({
  action,
  bouton,
  children,
  secondaire,
  confirmer,
  className,
}: {
  action: (donnees: FormData) => Promise<EtatAction>;
  bouton: string;
  children?: React.ReactNode;
  secondaire?: boolean;
  confirmer?: string;
  className?: string;
}) {
  const [etat, setEtat] = useState<EtatAction>({});
  const [enCours, demarrer] = useTransition();

  return (
    <form
      className={className ?? "space-y-3"}
      // onSubmit plutôt que « action » : la saisie n'est pas effacée en cas d'erreur.
      onSubmit={(e) => {
        e.preventDefault();
        if (confirmer && !window.confirm(confirmer)) return;
        const donnees = new FormData(e.currentTarget);
        setEtat({});
        demarrer(async () => setEtat(await action(donnees)));
      }}
    >
      {children}
      <button disabled={enCours} className={secondaire ? boutonSecondaire : boutonPrincipal}>
        {enCours ? "…" : bouton}
      </button>
      {etat.erreur && (
        <p role="alert" className="text-sm font-medium text-red-600">
          {etat.erreur}
        </p>
      )}
      {etat.ok && (
        <p role="status" className="text-sm font-medium text-emerald-700">
          {etat.ok}
        </p>
      )}
      {etat.lien && <LienPartage lien={etat.lien} copier="Copier" copie="Copié !" />}
    </form>
  );
}
