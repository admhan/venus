# Mise en production et transfert

> **Installation sur de nouveaux comptes :** suivre [guide-installation.md](guide-installation.md)
> et [prompt-installation-claude.md](prompt-installation-claude.md). Ce document reste la
> référence technique, notamment pour une base qui contient déjà des données.

À suivre **dans l'ordre**. Ne fusionnez pas la branche dans `main` avant l'étape 6 : le nouveau
code a besoin de la nouvelle base, et chaque envoi sur `main` déploie le site.

## 1. Comptes à mettre au nom de la cliente

| Service | Remarque |
|---|---|
| Stripe | Le compte doit être celui de **son entreprise** (c'est elle qui encaisse et facture). |
| Vercel | Un usage commercial exige l'offre **Pro**. |
| Supabase | L'offre **Pro** est recommandée : l'offre gratuite met en pause les projets inactifs et n'inclut pas de sauvegardes automatiques. |
| Resend | E-mails. Vérifier le domaine `getstarnote.com`. |
| Google AI Studio | Clé Gemini avec facturation activée (offre payante, à vérifier pour la confidentialité des données). |
| Nom de domaine, GitHub | Transférer la propriété. |

Après le transfert, **créer de nouvelles clés** et supprimer les anciennes. Dans Vercel, passer
`STRIPE_WEBHOOK_SECRET` et `GEMINI_API_KEY` en « Sensitive » (Vercel les signale comme lisibles).

## 2. Base de données (Supabase)

1. Faire une sauvegarde si la base contient déjà des données.
2. SQL Editor : exécuter `supabase/schema.sql` **seulement si la base est vide**, puis
   `supabase/migrations/002_livraison.sql`.
3. Vérifier que le stockage contient un bucket public `logos`.

Les anciennes questions personnalisées (table `questions`) ne sont pas reprises : chaque
établissement repart du modèle de sa catégorie (« beauté » pour les anciens, modifiable dans
l'administration). Supprimer dans l'administration ou la base les établissements de démonstration
restants.

## 3. Comptes et e-mails (Supabase → Authentication)

1. Fournisseur Email : activer **Confirm email** (indispensable : c'est la vérification d'adresse).
2. URL Configuration : *Site URL* `https://www.getstarnote.com` ; *Redirect URLs*
   `https://www.getstarnote.com/auth/callback**`.
3. **SMTP personnalisé** (par exemple Resend). L'envoi intégré de Supabase est très limité et ne
   convient pas à la production.
4. Modèles « Confirm signup » et « Reset password » : les personnaliser, sans mention d'un ancien
   établissement. Pour deux langues dans un même modèle :
   `{{ if eq .Data.langue "en" }}…English…{{ else }}…Français…{{ end }}`
   (la langue n'est connue que pour les comptes créés avec la nouvelle version).
5. Créer le compte administrateur : *Add user*, avec « Auto confirm », pour l'adresse indiquée
   dans `ADMIN_EMAILS`.

## 4. Variables Vercel

Voir `.env.example`. **Nouvelles** : `ADMIN_EMAILS`, `RESEND_API_KEY`, `EMAIL_FROM`,
`CRON_SECRET`. Vérifier `NEXT_PUBLIC_SITE_URL=https://www.getstarnote.com`.
`STRIPE_PRICE_ID_MENSUEL` et `STRIPE_PRICE_ID_ANNUEL` ne servent plus.

## 5. Stripe

1. **Webhook** vers `https://www.getstarnote.com/api/stripe/webhook`, avec ces événements :
   `checkout.session.completed`, `customer.subscription.updated`,
   `customer.subscription.deleted`, `invoice.created`, `invoice.finalized`, `invoice.paid`,
   `invoice.payment_failed`.
   **L'ancien webhook n'écoute pas les événements de facture : sans eux, le paiement en plusieurs
   fois ne s'arrête pas après la dernière échéance** (seule la tâche quotidienne le rattraperait).
2. Billing → recouvrement : activer les nouvelles tentatives automatiques (« Smart Retries ») sur
   au moins 2 semaines et les e-mails d'échec de paiement. Après la dernière tentative, laisser
   l'abonnement **en retard de paiement** (ne pas l'annuler).
3. Billing → factures : choisir une **numérotation continue au niveau du compte** (par défaut,
   elle est propre à chaque client). Renseigner le nom public et le logo.
4. E-mails : le site envoie déjà chaque facture ; désactiver l'envoi des reçus et factures par
   Stripe pour éviter les doublons.
5. Portail client : l'activer, avec la mise à jour du moyen de paiement, et **désactiver la
   résiliation** (elle se fait dans l'espace Starnote).

## 6. Déployer

Fusionner la branche `livraison-cliente` dans `main`. La tâche quotidienne est déclarée dans
`vercel.json`. Se connecter, ouvrir **Administration → Réglages** : tout doit être au vert, puis
suivre la section 2 du tutoriel.

## 7. Sauvegardes

- Avec Supabase Pro : sauvegardes quotidiennes incluses (vérifier dans *Database → Backups*).
- En complément, `.github/workflows/sauvegarde-base.yml` exporte la base chaque nuit, chiffrée,
  et la garde 30 jours. Créer les secrets GitHub `SUPABASE_DB_URL` (chaîne « Session pooler ») et
  `BACKUP_PASSPHRASE` (à conserver aussi hors de GitHub), puis lancer une première exécution à la
  main (*Actions → Sauvegarde de la base → Run workflow*). GitHub désactive les tâches planifiées
  d'un dépôt resté 60 jours sans activité : le vérifier de temps en temps.
- Restauration, à tester une fois sur un projet vide :
  `gpg -d base-AAAA-MM-JJ.dump.gpg > base.dump` puis
  `pg_restore --no-owner --clean --if-exists -d "$CHAINE_DE_CONNEXION" base.dump`.
- Les **logos** (stockage) ne sont pas inclus dans ces sauvegardes.

## 8. Recette avant ouverture (en conditions réelles)

- [ ] Inscription avec une vraie adresse : e-mail de confirmation reçu, lien fonctionnel.
- [ ] « Mot de passe oublié » : e-mail reçu, nouveau mot de passe accepté.
- [ ] Paiement en 3 fois avec une carte de test Stripe (en mode test), puis un paiement réel,
      remboursé ensuite.
- [ ] Facture reçue par e-mail : mentions vendeur, informations client, mention 293 B.
- [ ] Questionnaire sur un iPhone et un Android : copie de l'avis puis ouverture de Google.
- [ ] QR code imprimé et carte NFC.
- [ ] Un commercial crée un client et ne voit que les siens.

## À prévoir ensuite

- **Facturation électronique** : le raccordement à une plateforme agréée reste à développer dans
  `src/lib/facturation/plateforme-agreee.ts`. Faire confirmer le calendrier d'obligation par le
  comptable.
- **Autres durées d'abonnement** : ajouter une formule dans `src/lib/abonnement/formules.ts` et
  l'écran de choix correspondant.
