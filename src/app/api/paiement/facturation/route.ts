import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { cleErreur, schemaFacturation } from "@/lib/facturation/schema";
import { lienAvisValide } from "@/lib/google-lien";
import { autoriserPaiement } from "@/lib/auth/paiement";

export async function POST(request: Request) {
  const corps = await request.json().catch(() => null);
  const facturation = schemaFacturation.safeParse(corps?.facturation);
  if (!facturation.success) return NextResponse.json({ error: cleErreur(facturation.error) }, { status: 400 });
  const e = await autoriserPaiement(String(corps?.jeton));
  if (!e) return NextResponse.json({ error: "invalidRequest" }, { status: 403 });

  const lien = typeof corps?.googleReviewUrl === "string" ? corps.googleReviewUrl.trim() : (e.google_review_url ?? "");
  if (!lienAvisValide(lien)) return NextResponse.json({ error: "googleLink" }, { status: 400 });

  const { error } = await createAdminClient().from("entreprises").update({ google_review_url: lien, facturation: facturation.data }).eq("id", e.id);
  return error ? NextResponse.json({ error: "unavailable" }, { status: 503 }) : NextResponse.json({ ok: true });
}
