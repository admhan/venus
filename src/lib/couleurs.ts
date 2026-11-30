export const FORMAT_COULEUR = /^#[0-9a-fA-F]{6}$/;

function luminance(hex: string): number {
  const [r, v, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * v + 0.0722 * b;
}

/** Texte blanc ou bleu nuit, selon ce qui reste le plus lisible sur la couleur donnée. */
export function texteSur(fond: string): string {
  if (!FORMAT_COULEUR.test(fond)) return "#ffffff";
  const l = luminance(fond);
  return 1.05 / (l + 0.05) >= (l + 0.05) / (luminance("#0b1b33") + 0.05) ? "#ffffff" : "#0b1b33";
}
