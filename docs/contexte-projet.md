# Reprise du projet : ce qui a déjà été fait

Document à lire par Claude (ou par tout développeur) avant d'intervenir. État au
30 novembre 2026. Aucune clé ni donnée personnelle n'y figure : **chaque installation utilise ses
propres comptes et ses propres clés**.

## Le produit

Starnote aide un établissement à recueillir de vrais avis Google : son client répond à un
questionnaire, une IA propose un avis fidèle aux réponses, le client le relit, le copie et le
publie lui-même. La version à publier est la branche `main`. Voir [README](../README.md) pour
l'organisation du code.

## Ce qui est développé

| Domaine | Contenu |
|---|---|
| Site public | Accueil générique, section « Vous êtes… », 3 étapes, démo neutre ; une page et une démo par catégorie (beauté et bien-être ; garages, carrosseries et contrôle technique ; artisans du bâtiment ; restauration) ; anglais complet sous `/en` |
| Questionnaire | Embranchements selon la prestation, « Question X sur Y », « Autre chose » avec texte libre, logo et couleurs par établissement, « Copier et ouvrir Google » avec confirmation de copie |
| Inscription | Lien Google `https://g.page/r/…/review` obligatoire, vérification de l'e-mail, informations de facturation, remplissage par SIRET, numéro de TVA |
| Paiement | Abonnement annuel en 1, 3 ou 4 fois ; relances puis suspension après 14 jours d'impayé ; factures envoyées par le site ; mention 293 B ; Stripe Tax activable dans les réglages |
| Espace client | Statistiques, QR code, lien NFC et lien à partager, questionnaire modifiable, paramètres, carte bancaire, résiliation en fin d'année |
| Espace commercial | Création de clients, lien de paiement, statuts, parrainage, commissions |
| Administration | Établissements (créer, modifier, suspendre, prolonger, accès « en tant que »), commerciaux, commissions, réglages, pages légales |
| Sécurité | Écritures uniquement côté serveur après contrôle des droits, RLS, bandeau cookies, tâche de sauvegarde chiffrée |

## Décisions prises : ne pas les remettre en cause sans demande explicite

- **Aucun tri des avis**, ni dans les démos ni dans le produit : chaque client est invité à publier
  sur Google, quelle que soit sa note. L'ancien formulaire de retour privé a été supprimé.
- Le ton de l'avis proposé suit la note du client.
- Abonnement **annuel** ; le paiement en 3 ou 4 fois correspond à des mensualités consécutives,
  puis rien jusqu'à l'anniversaire (point à confirmer par la propriétaire).
- La refonte de l'accueil d'octobre 2026 (ancienne version) n'a volontairement pas été reprise.

## Vérifié

- Types, lint, 11 tests automatiques et construction du site.
- Installation sur base vierge et migration d'une ancienne base, dans une base de test locale qui
  **simule** Supabase, avec blocage des écritures directes par les clients.
- Échéances 1, 3 et 4 fois, échec puis régularisation, résiliation : sur Stripe en **mode test**
  avec des horloges de test.
- Parcours dans le navigateur avec Supabase simulé et notifications Stripe signées à la main :
  inscription, espaces client, commercial et administrateur. Rédaction des avis avec Gemini.
- `npm run verifier` : 20 contrôles réussis sur un serveur local.

## Non vérifié : à tester sur la nouvelle installation

- Supabase réel ; e-mails réels (confirmation, mot de passe oublié, factures, relances).
- Saisie d'une carte sur la page Stripe ; portail de mise à jour de la carte ; Stripe Tax activé.
- Vrais téléphones (iPhone et Android), QR code imprimé, carte NFC.
- Tâche de sauvegarde (jamais exécutée) et restauration.
- Le parcours d'installation avec les connecteurs et les intégrations sur des comptes neufs.

## Encore provisoire

- Textes, questions, réponses et prix des catégories dans `src/content/categories.ts` (600 € par
  an au départ ; les prix se changent dans Administration → Réglages).
- Noms des établissements de démonstration (certains ont été inventés).
- Textes légaux : modèles à compléter et à faire relire.
- Raccordement à une plateforme de facturation électronique agréée : non développé
  (`src/lib/facturation/plateforme-agreee.ts`).

## Pièges connus de l'ancienne installation

- Le domaine `getstarnote.com` portait le statut `clientHold` chez OVH : site introuvable.
- La base Supabase, en offre gratuite, avait été mise en pause : les déploiements Vercel
  échouaient en moins d'une seconde avec « Resource provisioning failed ».
- Le webhook Stripe doit écouter les événements de facture, sinon l'arrêt des mensualités n'est
  rattrapé que par la tâche quotidienne.
- Les variables `STRIPE_PRICE_ID_MENSUEL` et `STRIPE_PRICE_ID_ANNUEL` ne servent plus.
- Les anciennes questions personnalisées (table `questions`) ne sont pas reprises.
