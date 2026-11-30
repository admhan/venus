import { z } from "zod";
import { PAYS_PROPOSES, PAYS_UE } from "@/lib/facturation/pays";

export function luhnValide(chiffres: string): boolean {
  let somme = 0;
  for (let i = 0; i < chiffres.length; i++) {
    let n = Number(chiffres[chiffres.length - 1 - i]);
    if (i % 2 === 1) n = n * 2 > 9 ? n * 2 - 9 : n * 2;
    somme += n;
  }
  return somme % 10 === 0;
}

export function siretFrancaisValide(valeur: string): boolean {
  if (!/^(\d{9}|\d{14})$/.test(valeur)) return false;
  // Les établissements de La Poste ne respectent pas la clé de contrôle.
  return valeur.startsWith("356000000") || luhnValide(valeur);
}

/** Les messages sont des clés de dict.errors, pour être traduits à l'affichage. */
export const schemaFacturation = z
  .object({
    raison_sociale: z.string().trim().min(2).max(150),
    adresse: z.string().trim().min(3).max(200),
    code_postal: z.string().trim().min(2).max(20),
    ville: z.string().trim().min(1).max(100),
    pays: z.string().refine((p) => PAYS_PROPOSES.includes(p)),
    siret: z.string().trim().min(3).max(30),
    email_facturation: z.string().trim().email().max(200),
    tva_intra: z.string().max(20).default(""),
    representant: z.string().trim().min(2).max(120),
  })
  .transform((f) => ({
    ...f,
    siret: f.pays === "FR" ? f.siret.replace(/\s/g, "") : f.siret,
    tva_intra: f.tva_intra.replace(/[\s.-]/g, "").toUpperCase(),
  }))
  .superRefine((f, ctx) => {
    if (f.pays === "FR" && !siretFrancaisValide(f.siret)) {
      ctx.addIssue({ code: "custom", message: "siret" });
    }
    const ueHorsFrance = f.pays !== "FR" && PAYS_UE.includes(f.pays);
    if (ueHorsFrance && !f.tva_intra) ctx.addIssue({ code: "custom", message: "vatRequired" });
    if (f.tva_intra) {
      const prefixe = f.pays === "GR" ? "EL" : f.pays === "MC" ? "FR" : f.pays;
      if (!/^[A-Z]{2}[A-Z0-9+*]{2,13}$/.test(f.tva_intra) || (PAYS_UE.includes(f.pays) && !f.tva_intra.startsWith(prefixe))) {
        ctx.addIssue({ code: "custom", message: "vatInvalid" });
      }
    }
  });

/** Première erreur sous forme de clé traduisible. */
export function cleErreur(erreur: z.ZodError): string {
  const connue = erreur.issues.find((i) => ["siret", "vatRequired", "vatInvalid"].includes(i.message));
  return connue?.message ?? "invalidRequest";
}
