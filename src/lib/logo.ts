import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

const TAILLE_MAX = 1024 * 1024;

/** Type déduit des premiers octets, jamais du nom de fichier. Le SVG est exclu (scripts possibles). */
function typeImage(o: Uint8Array): { mime: string; ext: string } | null {
  if (o[0] === 0x89 && o[1] === 0x50 && o[2] === 0x4e && o[3] === 0x47) return { mime: "image/png", ext: "png" };
  if (o[0] === 0xff && o[1] === 0xd8 && o[2] === 0xff) return { mime: "image/jpeg", ext: "jpg" };
  const ascii = (a: number, b: number) => String.fromCharCode(...o.slice(a, b));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return { mime: "image/webp", ext: "webp" };
  return null;
}

export async function enregistrerLogo(entrepriseId: string, fichier: File): Promise<string | null> {
  if (fichier.size === 0 || fichier.size > TAILLE_MAX) return null;
  const octets = new Uint8Array(await fichier.arrayBuffer());
  const type = typeImage(octets);
  if (!type) return null;

  const db = createAdminClient();
  const chemin = `${entrepriseId}/${Date.now()}.${type.ext}`;
  const { error } = await db.storage.from("logos").upload(chemin, octets, { contentType: type.mime });
  if (error) {
    console.error("logo: envoi impossible", error.message);
    return null;
  }
  const url = db.storage.from("logos").getPublicUrl(chemin).data.publicUrl;
  const { error: erreurMaj } = await db.from("entreprises").update({ logo_url: url }).eq("id", entrepriseId);
  return erreurMaj ? null : url;
}
