import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";

export async function updateSession(
  request: NextRequest,
  requestHeaders: Headers,
  reecriture: URL | null = null
) {
  const construire = () => {
    // Les cookies rafraîchis doivent aussi parvenir à la page rendue.
    requestHeaders.set("cookie", request.cookies.toString());
    const init = { request: { headers: requestHeaders } };
    return reecriture ? NextResponse.rewrite(reecriture, init) : NextResponse.next(init);
  };
  let response = construire();

  if (!isSupabaseConfigured()) return response;

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = construire();
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  await supabase.auth.getUser();

  return response;
}
