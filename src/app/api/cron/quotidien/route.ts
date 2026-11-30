import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isStripeConfigured } from "@/lib/stripe/client";
import { factureEnAttente, synchroniserAbonnement } from "@/lib/stripe/abonnement";
import { envoyerFactureEnAttente } from "@/lib/facturation/enregistrer";
import { envoyerRelance } from "@/lib/emails";
import { JOURS_DE_GRACE } from "@/lib/abonnement/etat";
import type { Entreprise, Facture } from "@/lib/types/db";

export const maxDuration = 60;

// Jours après le premier échec : deux relances, un dernier rappel, puis l'avis de suspension.
const JOURS_RELANCE = [3, 7, 12, JOURS_DE_GRACE];

/** Filet de sécurité quotidien (planifié dans vercel.json). */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const db = createAdminClient();
  const bilan = { synchronises: 0, relances: 0, factures: 0, erreurs: 0 };

  if (isStripeConfigured()) {
    const { data } = await db
      .from("entreprises")
      .select("*")
      .not("stripe_subscription_id", "is", null)
      .neq("statut_abonnement", "resilie");
    for (const e of (data ?? []) as Entreprise[]) {
      if (!e.stripe_subscription_id) continue;
      try {
        await synchroniserAbonnement(e.stripe_subscription_id);
        bilan.synchronises++;
        if (e.statut_abonnement === "impaye" && e.impaye_depuis) {
          const jours = Math.floor((Date.now() - Date.parse(e.impaye_depuis)) / 86_400_000);
          if (JOURS_RELANCE.includes(jours)) {
            const limite = new Date(Date.parse(e.impaye_depuis) + JOURS_DE_GRACE * 86_400_000);
            await envoyerRelance(e, await factureEnAttente(e), limite, jours >= JOURS_DE_GRACE);
            bilan.relances++;
          }
        }
      } catch (error) {
        console.error("cron: établissement", e.id, error);
        bilan.erreurs++;
      }
    }
  }

  const { data: factures } = await db.from("factures").select("*").is("envoyee_le", null).limit(50);
  for (const f of (factures ?? []) as Facture[]) {
    const { data: e } = await db.from("entreprises").select("*").eq("id", f.entreprise_id).maybeSingle<Entreprise>();
    if (e) {
      await envoyerFactureEnAttente(e, f);
      bilan.factures++;
    }
  }
  return NextResponse.json(bilan);
}
