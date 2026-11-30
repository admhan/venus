/**
 * Textes par défaut des pages légales. Ils sont modifiables depuis
 * Administration → Pages légales (la version enregistrée remplace celle-ci).
 * Les passages [entre crochets] doivent être complétés et le tout relu par un juriste.
 * Mise en forme : « ## Titre », puis des paragraphes séparés par une ligne vide.
 */
import type { Locale } from "@/lib/i18n";

export const PAGES_LEGALES = ["mentions-legales", "cgv", "confidentialite", "cookies"] as const;
export type ClePageLegale = (typeof PAGES_LEGALES)[number];

export const TEXTES_LEGAUX: Record<ClePageLegale, Record<Locale, { titre: string; contenu: string }>> = {
  "mentions-legales": {
    fr: {
      titre: "Mentions légales",
      contenu: `## Éditeur du site
[Nom ou raison sociale], [forme juridique]
[Adresse]
SIREN : [numéro]
E-mail : [adresse] — Téléphone : [numéro]
Directeur de la publication : [nom]

## Hébergement
Site : Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis.
Base de données : Supabase Inc.

## Propriété intellectuelle
Les contenus du site sont protégés. Toute reproduction sans autorisation est interdite.`,
    },
    en: {
      titre: "Legal notice",
      contenu: `## Publisher
[Name or company name], [legal form]
[Address]
SIREN: [number]
Email: [address] — Phone: [number]
Publication director: [name]

## Hosting
Website: Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, USA.
Database: Supabase Inc.

## Intellectual property
The content of this website is protected. Reproduction without permission is prohibited.`,
    },
  },
  cgv: {
    fr: {
      titre: "Conditions générales de vente et d'utilisation",
      contenu: `## Objet
Starnote fournit aux professionnels un questionnaire en ligne qui aide leurs clients à rédiger un avis et à le publier sur Google.

## Abonnement
L'abonnement est conclu pour un an et reconduit tacitement chaque année. Il peut être résilié à tout moment depuis l'espace client ; la résiliation prend effet à la fin de l'année en cours.

## Prix et paiement
Le prix est celui affiché lors de la souscription. Il est payable en une fois, ou en 3 ou 4 prélèvements mensuels sans frais via Stripe. Le paiement fractionné ne réduit pas la durée d'engagement : toutes les échéances de l'année restent dues.

## Défaut de paiement
En cas d'échec d'un prélèvement, des relances sont envoyées. Sans régularisation sous 14 jours, l'accès est suspendu jusqu'au paiement. Pénalités de retard : trois fois le taux d'intérêt légal ; indemnité forfaitaire de recouvrement : 40 €.

## Utilisation
L'établissement s'engage à respecter les règles de Google sur les avis : n'offrir aucune contrepartie, ne pas rédiger d'avis à la place de ses clients et ne pas trier les clients selon leur satisfaction.

## Responsabilité, droit applicable
[À compléter : limitation de responsabilité, droit applicable, tribunal compétent.]`,
    },
    en: {
      titre: "Terms of sale and use",
      contenu: `## Purpose
Starnote provides businesses with an online questionnaire that helps their customers write a review and post it on Google.

## Subscription
The subscription runs for one year and renews automatically each year. It can be cancelled at any time from the customer account; cancellation takes effect at the end of the current year.

## Price and payment
The price is the one shown at checkout. It is payable at once, or in 3 or 4 monthly payments at no extra cost through Stripe. Paying in instalments does not shorten the commitment: all of the year's instalments remain due.

## Failed payments
If a payment fails, reminders are sent. If it isn't settled within 14 days, access is suspended until payment. Late-payment penalties: three times the French legal interest rate; fixed recovery fee: €40.

## Use of the service
The business agrees to follow Google's review rules: no incentives, no reviews written on customers' behalf, and no filtering of customers by satisfaction.

## Liability and governing law
[To be completed: limitation of liability, governing law, competent court.]`,
    },
  },
  confidentialite: {
    fr: {
      titre: "Politique de confidentialité",
      contenu: `## Responsable du traitement
[Nom, adresse, e-mail de contact]

## Données traitées
Clients professionnels : compte, coordonnées, informations de facturation. Les paiements sont traités par Stripe ; nous ne voyons jamais les numéros de carte.
Clients des établissements : réponses au questionnaire, avis généré et clic vers Google. Aucun compte n'est créé et il ne leur est pas demandé de s'identifier. Le champ libre ne doit pas contenir de données sensibles.

## Finalités et bases légales
Fourniture du service (contrat), facturation (obligation légale), amélioration du service (intérêt légitime).

## Sous-traitants
Vercel (hébergement), Supabase (base de données), Stripe (paiement), Google Gemini (rédaction des avis à partir des réponses), Resend (envoi d'e-mails). Certains sont établis hors de l'Union européenne, avec les garanties prévues par le RGPD.

## Durées de conservation
[À compléter.] Les factures sont conservées 10 ans.

## Vos droits
Accès, rectification, effacement, opposition, portabilité : écrivez à [e-mail]. Vous pouvez saisir la CNIL (cnil.fr).`,
    },
    en: {
      titre: "Privacy policy",
      contenu: `## Data controller
[Name, address, contact email]

## Data processed
Business customers: account, contact and billing details. Payments are handled by Stripe; we never see card numbers.
Customers of those businesses: questionnaire answers, generated review and click through to Google. No account is created and they aren't asked to identify themselves. The free-text field should not contain sensitive data.

## Purposes and legal bases
Providing the service (contract), invoicing (legal obligation), improving the service (legitimate interest).

## Processors
Vercel (hosting), Supabase (database), Stripe (payments), Google Gemini (drafting reviews from answers), Resend (email delivery). Some are located outside the European Union, with the safeguards required by the GDPR.

## Retention
[To be completed.] Invoices are kept for 10 years.

## Your rights
Access, rectification, erasure, objection, portability: write to [email]. You may lodge a complaint with the French data protection authority (cnil.fr).`,
    },
  },
  cookies: {
    fr: {
      titre: "Cookies",
      contenu:
        "Ce site utilise uniquement les cookies nécessaires à son fonctionnement (connexion à votre espace et paiement sécurisé). Aucun cookie publicitaire ni de mesure d'audience.",
    },
    en: {
      titre: "Cookies",
      contenu:
        "This site only uses the cookies it needs to work (signing in to your account and secure payment). No advertising or analytics cookies.",
    },
  },
};
