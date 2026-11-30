/** Couleurs dominantes d'une image (navigateur), pour proposer la charte du logo. */
export async function couleursDominantes(fichier: Blob, combien = 5): Promise<string[]> {
  const image = await createImageBitmap(fichier);
  const toile = document.createElement("canvas");
  toile.width = toile.height = 64;
  const ctx = toile.getContext("2d");
  if (!ctx) return [];
  ctx.drawImage(image, 0, 0, 64, 64);
  const { data } = ctx.getImageData(0, 0, 64, 64);

  const groupes = new Map<string, { n: number; r: number; v: number; b: number }>();
  for (let i = 0; i < data.length; i += 4) {
    const [r, v, b, a] = data.slice(i, i + 4);
    if (a < 200 || (r > 235 && v > 235 && b > 235)) continue; // transparent ou blanc
    const cle = `${r >> 5}-${v >> 5}-${b >> 5}`;
    const g = groupes.get(cle) ?? { n: 0, r: 0, v: 0, b: 0 };
    groupes.set(cle, { n: g.n + 1, r: g.r + r, v: g.v + v, b: g.b + b });
  }
  return [...groupes.values()]
    .sort((a, b) => b.n - a.n)
    .slice(0, combien)
    .map((g) => `#${[g.r, g.v, g.b].map((c) => Math.round(c / g.n).toString(16).padStart(2, "0")).join("")}`);
}
