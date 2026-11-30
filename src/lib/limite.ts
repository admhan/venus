/**
 * Limiteur de débit en mémoire. Sur Vercel il est propre à chaque instance :
 * il freine les abus évidents sans constituer une protection absolue.
 */
const compteurs = new Map<string, { n: number; fin: number }>();

export function tropDeRequetes(request: Request, nom: string, max: number, fenetreMs = 600_000): boolean {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const cle = `${nom}:${ip}`;
  const maintenant = Date.now();
  if (compteurs.size > 5000) compteurs.clear();
  const c = compteurs.get(cle);
  if (!c || c.fin < maintenant) {
    compteurs.set(cle, { n: 1, fin: maintenant + fenetreMs });
    return false;
  }
  c.n += 1;
  return c.n > max;
}
