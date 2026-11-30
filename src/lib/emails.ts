import "server-only";
import { echapper, envoyerEmail } from "@/lib/email";
import { formaterDate, formaterPrix, localizedHref } from "@/lib/i18n";
import { getSiteUrl } from "@/lib/site-url";
import type { Entreprise } from "@/lib/types/db";

const destinataires = (e: Entreprise) => [e.facturation?.email_facturation || e.email_contact];

export async function envoyerFacture(
  e: Entreprise,
  facture: { numero: string | null; montantCentimes: number; urlPdf: string | null; urlEnLigne: string | null }
) {
  const en = e.langue === "en";
  const prix = formaterPrix(facture.montantCentimes, e.langue);
  let piecesJointes: { filename: string; content: string }[] | undefined;
  if (facture.urlPdf) {
    const res = await fetch(facture.urlPdf).catch(() => null);
    if (res?.ok) {
      piecesJointes = [
        {
          filename: `${en ? "invoice" : "facture"}-${facture.numero ?? "starnote"}.pdf`,
          content: Buffer.from(await res.arrayBuffer()).toString("base64"),
        },
      ];
    }
  }
  // Sans le PDF, on n'envoie rien : la tâche quotidienne réessaiera.
  if (!piecesJointes) return false;
  return envoyerEmail({
    a: destinataires(e),
    sujet: en ? `Your Starnote invoice ${facture.numero ?? ""}` : `Votre facture Starnote ${facture.numero ?? ""}`,
    html: `<p>${en ? "Hello" : "Bonjour"},</p><p>${
      en ? `We've received your payment of ${prix}. Your invoice is attached.` : `Nous avons bien reçu votre paiement de ${prix}. Votre facture est jointe.`
    }</p>${facture.urlEnLigne ? `<p><a href="${facture.urlEnLigne}">${en ? "View online" : "La consulter en ligne"}</a></p>` : ""}`,
    piecesJointes,
  });
}

export async function envoyerRelance(e: Entreprise, lien: string | null, dateLimite: Date, suspendu: boolean) {
  const en = e.langue === "en";
  const url = lien || `${getSiteUrl()}${localizedHref(e.langue, "/dashboard/abonnement")}`;
  const message = suspendu
    ? en
      ? "Your access is suspended because a payment is outstanding. It will be restored as soon as it is settled."
      : "Votre accès est suspendu en raison d'un paiement en attente. Il sera rétabli dès la régularisation."
    : en
      ? `A payment for your subscription failed. Please settle it before ${formaterDate(dateLimite, "en")} to avoid suspension.`
      : `Un prélèvement de votre abonnement a échoué. Régularisez avant le ${formaterDate(dateLimite)} pour éviter la suspension.`;
  return envoyerEmail({
    a: [...destinataires(e), e.email_contact],
    sujet: suspendu
      ? en ? "Your Starnote access is suspended" : "Votre accès Starnote est suspendu"
      : en ? "Starnote: payment failed" : "Starnote : échec de paiement",
    html: `<p>${en ? "Hello" : "Bonjour"} ${echapper(e.nom)},</p><p>${message}</p><p><a href="${url}">${en ? "Settle payment" : "Régulariser mon paiement"}</a></p>`,
  });
}

export async function envoyerLienPaiement(e: Entreprise, lien: string) {
  const en = e.langue === "en";
  return envoyerEmail({
    a: e.email_contact,
    sujet: en ? "Activate your Starnote page" : "Activez votre page Starnote",
    html: `<p>${en ? "Hello" : "Bonjour"},</p><p>${
      en ? `The Starnote page for ${echapper(e.nom)} is ready.` : `La page Starnote de ${echapper(e.nom)} est prête.`
    }</p><p><a href="${lien}">${en ? "Complete my subscription" : "Finaliser mon abonnement"}</a></p>`,
  });
}
