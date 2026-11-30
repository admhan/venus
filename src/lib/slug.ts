export function slugifier(texte: string): string {
  return texte
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** Adresses utilisées par le site lui-même : un établissement ne peut pas les prendre. */
export const SLUGS_RESERVES = new Set([
  "en", "fr", "api", "admin", "commercial", "dashboard", "espace", "connexion", "inscription",
  "paiement", "auth", "demo", "metiers", "industries", "legal",
]);
