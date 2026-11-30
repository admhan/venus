import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe/client";
import { synchroniserAbonnement } from "@/lib/stripe/abonnement";
import { abonnementDeFacture, traiterFacturePayee } from "@/lib/facturation/enregistrer";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { envoyerRelance } from "@/lib/emails";
import { JOURS_DE_GRACE } from "@/lib/abonnement/etat";
import type { Entreprise } from "@/lib/types/db";

export async function POST(request: Request) {
  const payload = await request.text();
  const signature = request.headers.get("stripe-signature");
  const secretWebhook = process.env.STRIPE_WEBHOOK_SECRET;
  if (!signature || !secretWebhook) return NextResponse.json({ error: "Webhook non configuré" }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(payload, signature, secretWebhook);
  } catch {
    return NextResponse.json({ error: "Signature invalide" }, { status: 400 });
  }

  // Une erreur renvoie un code 500 : Stripe renverra la notification plus tard.
  if (!isSupabaseConfigured()) return NextResponse.json({ error: "Base non configurée" }, { status: 500 });
  await traiter(event);
  return NextResponse.json({ received: true });
}

async function traiter(event: Stripe.Event) {
  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      const id = typeof session.subscription === "string" ? session.subscription : session.subscription?.id;
      if (!id) return;
      if (session.metadata?.entreprise_id) {
        await createAdminClient()
          .from("entreprises")
          .update({ cgv_acceptees_le: new Date().toISOString() })
          .eq("id", session.metadata.entreprise_id)
          .is("cgv_acceptees_le", null);
      }
      await synchroniserAbonnement(id);
      return;
    }
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      await synchroniserAbonnement(event.data.object.id);
      return;
    case "invoice.created":
    case "invoice.finalized":
    case "invoice.paid":
    case "invoice.payment_failed": {
      // On relit la facture avec la version d'API du SDK, quelle que soit celle du webhook.
      const facture = await getStripe().invoices.retrieve(event.data.object.id!).catch(() => null);
      if (!facture) return;
      const abonnementId = abonnementDeFacture(facture);
      if (!abonnementId) return;
      await synchroniserAbonnement(abonnementId);
      if (event.type === "invoice.paid") await traiterFacturePayee(facture.id!);
      if (event.type === "invoice.payment_failed") await relancer(event.id, abonnementId, facture.hosted_invoice_url ?? null);
    }
  }
}

async function relancer(evenementId: string, abonnementId: string, lien: string | null) {
  const db = createAdminClient();
  const { error } = await db.from("evenements_stripe").insert({ id: evenementId });
  if (error) return; // déjà traité
  const { data: e } = await db
    .from("entreprises")
    .select("*")
    .eq("stripe_subscription_id", abonnementId)
    .maybeSingle<Entreprise>();
  if (!e?.impaye_depuis) return;
  const limite = new Date(Date.parse(e.impaye_depuis) + JOURS_DE_GRACE * 86_400_000);
  await envoyerRelance(e, lien, limite, limite.getTime() < Date.now());
}
