import { NextResponse } from "next/server";
import { tropDeRequetes } from "@/lib/limite";

interface Etablissement {
  siret: string;
  adresse?: string;
  code_postal?: string;
  libelle_commune?: string;
}

/** Remplissage automatique depuis l'annuaire public des entreprises (data.gouv). */
export async function GET(request: Request) {
  const siret = (new URL(request.url).searchParams.get("siret") || "").replace(/\s/g, "");
  if (!/^(\d{9}|\d{14})$/.test(siret)) return NextResponse.json({ error: "siret" }, { status: 400 });
  if (tropDeRequetes(request, "annuaire", 30)) return NextResponse.json({ error: "rateLimit" }, { status: 429 });

  try {
    const res = await fetch(`https://recherche-entreprises.api.gouv.fr/search?q=${siret}&per_page=1`, {
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return NextResponse.json({ error: "unavailable" }, { status: 503 });
    const resultat = (await res.json()).results?.[0];
    if (!resultat || !String(resultat.siege?.siret).startsWith(siret.slice(0, 9))) {
      return NextResponse.json({ error: "notFound" }, { status: 404 });
    }
    const etab: Etablissement =
      resultat.matching_etablissements?.find((e: Etablissement) => e.siret === siret) ?? resultat.siege;
    // Un SIRET précis qui n'existe pas ne doit pas renvoyer l'adresse d'un autre site.
    if (siret.length === 14 && etab.siret !== siret) {
      return NextResponse.json({ error: "notFound" }, { status: 404 });
    }
    const fin = `${etab.code_postal ?? ""} ${etab.libelle_commune ?? ""}`.trim();
    const complete = etab.adresse ?? "";
    return NextResponse.json({
      raison_sociale: resultat.nom_raison_sociale || resultat.nom_complet || "",
      adresse: fin && complete.endsWith(fin) ? complete.slice(0, -fin.length).trim() : complete,
      code_postal: etab.code_postal ?? "",
      ville: etab.libelle_commune ?? "",
    });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
