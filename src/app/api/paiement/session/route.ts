import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { autoriserPaiement } from "@/lib/auth/paiement";
import { creerSessionPaiement, ErreurPaiement } from "@/lib/stripe/abonnement";
import { isStripeConfigured } from "@/lib/stripe/client";
import { FORMULE_PAR_DEFAUT } from "@/lib/abonnement/formules";
import { lireReglages, vendeurComplet } from "@/lib/reglages";

const corps = z.object({
  jeton: z.string(),
  echeances: z.number().refine((n) => (FORMULE_PAR_DEFAUT.echeances as readonly number[]).includes(n)),
  cgv: z.literal(true),
  locale: z.enum(["fr", "en"]),
});

const refus = (erreur: string, status = 400) => NextResponse.json({ error: erreur }, { status });

export async function POST(request: Request) {
  const parsed = corps.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return refus("invalidRequest");
  if (!isStripeConfigured()) return refus("unavailable", 503);

  const e = await autoriserPaiement(parsed.data.jeton);
  if (!e || !e.facturation) return refus("invalidRequest", 403);

  // En paiement réel, aucune facture ne doit partir sans les mentions du vendeur.
  if (process.env.STRIPE_SECRET_KEY?.startsWith("sk_live_") && !vendeurComplet((await lireReglages()).vendeur)) {
    console.error("Paiement bloqué : informations du vendeur incomplètes (Administration → Réglages)");
    return refus("unavailable", 503);
  }

  await createAdminClient().from("entreprises").update({ cgv_acceptees_le: new Date().toISOString() }).eq("id", e.id);
  try {
    return NextResponse.json({ url: await creerSessionPaiement(e, parsed.data.echeances, parsed.data.locale) });
  } catch (error) {
    if (error instanceof ErreurPaiement) return refus(error.cle === "vatInvalid" ? "vatInvalid" : "unavailable");
    console.error("paiement/session", error);
    return refus("unavailable", 503);
  }
}
