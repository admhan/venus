import "server-only";

export function echapper(texte: string): string {
  return texte.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

/** Envoi via Resend. Renvoie false (sans interrompre le parcours) si l'envoi échoue. */
export async function envoyerEmail(message: {
  a: string | string[];
  sujet: string;
  html: string;
  piecesJointes?: { filename: string; content: string }[];
}): Promise<boolean> {
  const cle = process.env.RESEND_API_KEY;
  if (!cle) {
    console.warn(`E-mail non envoyé (RESEND_API_KEY absente) : ${message.sujet}`);
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${cle}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || "Starnote <factures@getstarnote.com>",
        to: [...new Set([message.a].flat())],
        subject: message.sujet,
        html: `<div style="font-family:system-ui,sans-serif;color:#0b1b33;line-height:1.5">${message.html}</div>`,
        attachments: message.piecesJointes,
      }),
    });
    if (!res.ok) console.error("Resend a refusé l'e-mail", res.status, await res.text());
    return res.ok;
  } catch (error) {
    console.error("Envoi d'e-mail impossible", error);
    return false;
  }
}
