import "server-only";
import { cache } from "react";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { TEXTES_LEGAUX, type ClePageLegale } from "@/content/legal";
import type { Locale } from "@/lib/i18n";

export const lirePageLegale = cache(async (cle: ClePageLegale, langue: Locale) => {
  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const { data } = await createAdminClient()
      .from("pages_legales")
      .select("titre, contenu")
      .eq("cle", cle)
      .eq("langue", langue)
      .maybeSingle();
    if (data) return data as { titre: string; contenu: string };
  }
  return TEXTES_LEGAUX[cle][langue];
});
