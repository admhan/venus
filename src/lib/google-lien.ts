const FORMAT = /^https:\/\/g\.page\/r\/[A-Za-z0-9_-]+\/review\/?$/;

export function lienAvisValide(lien: string): boolean {
  return FORMAT.test(lien.trim());
}
