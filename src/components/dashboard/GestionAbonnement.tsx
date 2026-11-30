"use client";

import { useState, useTransition } from "react";
import { changerResiliation, lienStripe } from "@/app/dashboard/actions";
import { boutonPrincipal, boutonSecondaire } from "@/components/ui";
import { getDict, type Locale } from "@/lib/i18n";

export function GestionAbonnement({ impaye, resiliable, resiliationDemandee, locale }: { impaye: boolean; resiliable: boolean; resiliationDemandee: boolean; locale: Locale }) {
  const dict = getDict(locale).dashboardSubscription;
  const [confirmation, setConfirmation] = useState(false);
  const [erreur, setErreur] = useState(false);
  const [enCours, demarrer] = useTransition();

  const ouvrir = (type: "facture" | "carte") =>
    demarrer(async () => {
      const { url } = await lienStripe(type);
      if (url) window.location.href = url;
      else setErreur(true);
    });
  const changer = (resilier: boolean) =>
    demarrer(async () => {
      const { ok } = await changerResiliation(resilier);
      setErreur(!ok);
      setConfirmation(false);
    });

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {impaye && (
          <button disabled={enCours} onClick={() => ouvrir("facture")} className={boutonPrincipal}>
            {dict.fixPayment}
          </button>
        )}
        {resiliable && (
          <button disabled={enCours} onClick={() => ouvrir("carte")} className={boutonSecondaire}>
            {dict.updateCard}
          </button>
        )}
        {resiliable && resiliationDemandee && (
          <button disabled={enCours} onClick={() => changer(false)} className={boutonSecondaire}>
            {dict.resume}
          </button>
        )}
        {resiliable && !resiliationDemandee && !confirmation && (
          <button onClick={() => setConfirmation(true)} className={`${boutonSecondaire} !text-red-600`}>
            {dict.cancel}
          </button>
        )}
      </div>
      {confirmation && (
        <div role="alertdialog" className="rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-900">{dict.cancelConfirm}</p>
          <div className="mt-3 flex gap-2">
            <button disabled={enCours} onClick={() => changer(true)} className="rounded-full bg-red-700 px-4 py-2 text-sm font-semibold text-white">
              {dict.confirm}
            </button>
            <button onClick={() => setConfirmation(false)} className={boutonSecondaire}>
              {dict.keep}
            </button>
          </div>
        </div>
      )}
      {erreur && <p className="text-sm text-red-600">{dict.error}</p>}
    </div>
  );
}
