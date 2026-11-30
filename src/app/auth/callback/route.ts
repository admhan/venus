import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next");
  const destination = next && /^\/(?![\/\\])/.test(next) ? next : "/espace";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      // Lien ouvert sur un autre appareil : l'adresse est confirmée, il reste à se connecter.
      const connexion = destination.startsWith("/en/") ? "/en/connexion" : "/connexion";
      return NextResponse.redirect(`${origin}${connexion}?suite=${encodeURIComponent(destination)}`);
    }
  }
  return NextResponse.redirect(`${origin}${destination}`);
}
