# Starnote

Aide les commerces et prestataires à recueillir de vrais avis Google grâce à un questionnaire en
entonnoir et à une rédaction assistée par IA.

**Installation sur de nouveaux comptes : [docs/guide-installation.md](docs/guide-installation.md)
et [docs/prompt-installation-claude.md](docs/prompt-installation-claude.md).**

**Reprise du projet (état, décisions, ce qui reste) : [docs/contexte-projet.md](docs/contexte-projet.md).**

**Mise en production et utilisation : [docs/mise-en-production.md](docs/mise-en-production.md)
et [docs/tutoriel-administrateur.md](docs/tutoriel-administrateur.md).**

## Stack

Next.js (App Router) · Supabase (base, comptes, logos) · Stripe (abonnements, factures) ·
Gemini (avis et traductions) · Resend (e-mails).

## En local

```bash
npm install
npm run dev
npm test
```

Sans configuration, le site public et les démos (`/demo`, `/demo/beaute`…) fonctionnent.
Pour le reste, copier `.env.example` vers `.env.local`, puis exécuter dans l'éditeur SQL de
Supabase `supabase/schema.sql` et ensuite `supabase/migrations/002_livraison.sql`.

## Repères

| Sujet | Emplacement |
|---|---|
| Textes, questions et réponses des catégories | `src/content/categories.ts` |
| Textes de l'interface FR / EN | `src/dictionaries/` |
| Moteur du questionnaire en entonnoir | `src/lib/parcours/` |
| Statuts et règles d'abonnement | `src/lib/abonnement/` |
| Paiement fractionné | `src/lib/stripe/echeancier.ts` |
| Droits (établissement, commercial, admin) | `src/lib/auth/roles.ts` |
| Raccordement à une plateforme agréée | `src/lib/facturation/plateforme-agreee.ts` |

La version anglaise n'a pas de pages dupliquées : `src/proxy.ts` sert `/en/...` avec la langue
anglaise.
