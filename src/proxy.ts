import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

const PAGES_CONNECTEES = ["/dashboard", "/admin", "/commercial", "/espace", "/paiement"];

/**
 * La version anglaise n'a pas de pages dupliquées : /en/xxx affiche la page /xxx
 * avec la langue « en » transmise dans l'en-tête x-locale.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const anglais = pathname === "/en" || pathname.startsWith("/en/");
  const chemin = anglais
    ? pathname.slice(3).replace(/^\/industries\//, "/metiers/") || "/"
    : pathname;

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-locale", anglais ? "en" : "fr");

  const reecriture = anglais ? new URL(`${chemin}${request.nextUrl.search}`, request.url) : null;

  if (PAGES_CONNECTEES.some((p) => chemin === p || chemin.startsWith(`${p}/`))) {
    return updateSession(request, requestHeaders, reecriture);
  }

  const init = { request: { headers: requestHeaders } };
  return reecriture ? NextResponse.rewrite(reecriture, init) : NextResponse.next(init);
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
