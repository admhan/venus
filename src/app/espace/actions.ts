"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { COOKIE_EN_TANT_QUE } from "@/lib/auth/roles";

export async function seDeconnecter() {
  (await cookies()).delete(COOKIE_EN_TANT_QUE);
  await (await createClient()).auth.signOut();
  redirect("/connexion");
}
