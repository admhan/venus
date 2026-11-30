import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { slugifier, SLUGS_RESERVES } from "@/lib/slug";

export async function GET(request: Request) {
  const slug = slugifier(new URL(request.url).searchParams.get("slug") || "");
  if (!slug || SLUGS_RESERVES.has(slug)) return NextResponse.json({ disponible: false, slug });
  if (!isSupabaseConfigured()) return NextResponse.json({ disponible: true, slug });

  const { data, error } = await createAdminClient().from("entreprises").select("id").eq("slug", slug).maybeSingle();
  if (error) {
    console.error("slug-disponible: requête Supabase échouée", error.message);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
  return NextResponse.json({ disponible: !data, slug });
}
