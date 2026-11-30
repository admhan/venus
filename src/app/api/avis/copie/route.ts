import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";

const bodySchema = z.object({ sessionId: z.string().uuid(), avisFinal: z.string().max(5000) });

/** Enregistre le clic vers Google (seul le premier clic d'une session compte). */
export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalidRequest" }, { status: 400 });
  if (!isSupabaseConfigured()) return NextResponse.json({ ok: true });

  const maintenant = new Date().toISOString();
  const { error } = await createAdminClient()
    .from("avis_sessions")
    .update({
      statut: "copie_google",
      avis_final: parsed.data.avisFinal,
      clic_google_le: maintenant,
      updated_at: maintenant,
    })
    .eq("id", parsed.data.sessionId)
    .is("clic_google_le", null);
  if (error) console.error("avis/copie: mise à jour échouée", error.message);
  return NextResponse.json({ ok: true });
}
