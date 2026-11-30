# Starnote — Votre guide d'administration

Ce guide ne demande aucune connaissance technique.

## 1. Se connecter

1. Allez sur **getstarnote.com/connexion**.
2. Saisissez votre e-mail et votre mot de passe.
3. Vous arrivez dans l'**Administration**, avec quatre menus : *Établissements*, *Commerciaux*, *Réglages* et *Pages légales*.

Mot de passe oublié ? Saisissez votre e-mail, cliquez sur **« Mot de passe oublié ? »**, puis ouvrez le lien reçu **sur le même appareil**.

## 2. À faire avant votre première vente

Ouvrez **Réglages**.

1. **État de la configuration** : toutes les lignes doivent avoir une coche verte ✓. Un symbole ⚠ indique ce qui manque.
2. **Informations du vendeur** : elles figurent sur chaque facture. Remplissez au moins le nom, l'adresse, le SIREN et l'e-mail. Si vous êtes entrepreneur individuel, ajoutez « EI » après votre nom. Tant que ces champs sont vides, le paiement réel est bloqué.
3. **Prix annuels** : un prix par catégorie. Un nouveau prix ne change pas les abonnements déjà souscrits.
4. **TVA** : laissez la case **décochée**.

Ouvrez ensuite **Pages légales**. Chaque page marquée « à compléter » contient des passages [entre crochets] : remplacez-les, en français et en anglais, puis cliquez sur **Publier**. Les textes fournis sont des modèles : faites-les relire par un juriste.

## 3. Voir vos établissements

Le menu **Établissements** affiche pour chacun le nom, la catégorie, l'abonnement, la date de renouvellement et le commercial. La barre de recherche fonctionne avec un nom ou un e-mail.

| Abonnement | Signification |
|---|---|
| Actif | Tout va bien, la page est en ligne. |
| Impayé | Un prélèvement a échoué. La page reste en ligne 14 jours, puis elle est coupée jusqu'au paiement. |
| Résilié | L'abonnement est terminé. |
| En attente de paiement | Le gérant n'a pas encore payé. |
| Suspendu | Vous avez coupé l'accès vous-même. |

## 4. Créer un établissement

1. En bas de la liste, ouvrez **Créer un établissement**.
2. Saisissez le nom, l'e-mail du gérant, la catégorie, la langue, les prestations et, si vous les avez, le logo et le lien d'avis Google.
3. Choisissez un commercial, ou « Aucun ».
4. Cliquez sur **Créer**, puis copiez le **lien de paiement** et envoyez-le au gérant.

Avec ce lien, le gérant choisit son mot de passe, remplit ses informations de facturation, confirme son e-mail et paie.

## 5. Modifier, suspendre ou prolonger

Cliquez sur **Gérer** à côté de l'établissement.

- **Fiche** : nom, adresse de la page, catégorie, e-mail, lien Google. Deux précautions : changer l'**adresse de la page** rend les QR codes et cartes NFC déjà imprimés inutilisables, et changer la **catégorie** remet le questionnaire à zéro.
- **Accorder ou prolonger l'accès** : choisissez une date (période offerte, paiement par virement…). Videz la date pour retirer cet accès.
- **Suspendre** : la page est coupée immédiatement. **Les prélèvements continuent.** Pour les arrêter, annulez aussi l'abonnement dans votre compte Stripe.
- **Réattribuer** : changez le commercial. Les prochaines commissions iront au nouveau ; les anciennes restent à l'ancien.

## 6. Aider un client « en tant que » lui

1. Cliquez sur **Voir son espace** (ou **Accéder à son espace « en tant que »**).
2. Vous voyez exactement ce qu'il voit et vous pouvez tout modifier. Un bandeau foncé vous rappelle que vous êtes dans son espace.
3. Cliquez sur **Quitter** pour revenir à l'administration. La session s'arrête d'elle-même au bout d'une heure.

Attention : vos modifications sont réelles, y compris une résiliation.

## 7. L'espace d'un établissement

- **Vue d'ensemble** : nombre de questionnaires complétés, nombre de clics vers Google, QR code à télécharger, lien pour la carte NFC, lien à copier ou à envoyer par SMS ou e-mail.
- **Questionnaire** :
  - cocher les prestations proposées ;
  - ouvrir une prestation pour modifier ses questions et réponses ;
  - **+ Sous-question** sous une réponse : la question n'apparaît que si le client choisit cette réponse ;
  - quand vous modifiez le français, l'anglais s'efface et sera **traduit automatiquement** à l'enregistrement (relisez-le) ;
  - **Rétablir le modèle** annule vos changements sur une prestation ;
  - toujours cliquer sur **Enregistrer**.
- **Apparence et réglages** : logo (image PNG, JPG ou WebP de moins de 1 Mo), couleur principale, couleur de fond, lien Google, langue. Après l'envoi du logo, le site propose les couleurs qu'il contient : un clic les applique. La police et la mise en page restent celles de Starnote.
- **Abonnement** : statut, factures, mise à jour de la carte, résiliation. La résiliation prend effet à la fin de l'année en cours ; les échéances de cette année restent dues.

### La carte NFC
Avec une application gratuite comme « NFC Tools » : **Écrire → Ajouter un enregistrement → URL**, collez le lien affiché, puis approchez la carte du téléphone.

### Le lien d'avis Google
Dans la fiche d'établissement Google : **« Demander des avis »**, puis copier le lien. Seul un lien de la forme `https://g.page/r/…/review` est accepté.

## 8. Vos commerciaux

### Créer un compte
**Commerciaux → Créer un commercial** : nom, e-mail, taux. Un **mot de passe provisoire** s'affiche **une seule fois** : transmettez-le. Le commercial peut ensuite le changer avec « Mot de passe oublié ? ».

### Au quotidien
- **Taux** : modifiez le chiffre puis **OK**. Le nouveau taux vaut pour les prochaines factures.
- **Désactiver** : le commercial n'a plus accès à son espace. Son historique est conservé.
- Cliquez sur son **nom** pour voir ses clients et ses ventes.

### Payer les commissions
1. Ouvrez la fiche du commercial.
2. Les commissions « Due » sont cochées. Décochez celles que vous ne payez pas.
3. Faites le virement depuis votre banque, puis cliquez sur **Marquer la sélection comme payée**. Le site n'envoie pas d'argent.

Une commission est créée **à chaque prélèvement réussi**, sur le montant hors taxes. En 3 fois, il y en a donc trois par an. En cas de remboursement fait dans Stripe, la commission n'est pas annulée automatiquement : ne la payez pas.

### Ce que voit le commercial
Uniquement **ses** clients, avec leur statut (en configuration, en attente de paiement, actif, à renouveler, expiré), ses commissions (dues, payées, à venir sur les renouvellements) et son lien de parrainage. « À renouveler » apparaît dans les 30 jours avant l'échéance ou après une demande de résiliation.

Pendant un rendez-vous : **Inscrire un client**, puis envoyer le lien de paiement. Le client lui est rattaché automatiquement, comme tout client inscrit avec son lien de parrainage.

## 9. Paiements, factures et impayés

- L'abonnement est **annuel**, réglé en 1, 3 ou 4 prélèvements mensuels. Il se renouvelle chaque année avec le même découpage.
- Après chaque paiement, la facture est envoyée par e-mail au client. Il la retrouve aussi dans son espace.
- En cas d'échec, des relances partent automatiquement. Après **14 jours**, la page est coupée. Elle revient dès le paiement.
- Les remboursements se font dans votre compte Stripe.

## 10. Le jour où vous devenez redevable de la TVA

Demandez d'abord confirmation à votre comptable de la date.

1. Dans Stripe : activez **Stripe Tax**, renseignez votre adresse et ajoutez votre immatriculation à la TVA en **France** (et les autres que votre comptable indiquera).
2. Dans Starnote → Réglages : ajoutez votre numéro de TVA dans « Autres mentions obligatoires », puis **Enregistrer**.
3. Cochez **« Je suis redevable de la TVA »**, puis **Enregistrer**.
4. Cliquez sur **Mettre à jour les abonnements existants**.
5. Vérifiez la facture suivante avec votre comptable.

Les prix deviennent des prix **hors taxes** : la TVA s'ajoute au montant prélevé. Pensez à prévenir vos clients et à vérifier vos CGV.

## 11. En cas de problème

| Problème | À vérifier |
|---|---|
| La page d'un client affiche « introuvable » | Son statut : impayé depuis plus de 14 jours, résilié ou suspendu. |
| Le client ne reçoit pas l'e-mail de confirmation | Les courriers indésirables, puis l'orthographe de l'adresse. |
| Pas de facture reçue | Réglages → « Envoi des e-mails ». La facture reste disponible dans l'espace du client. |
| La proposition d'avis ne s'affiche pas | L'IA est momentanément indisponible : le client peut écrire son avis lui-même ou réessayer. |
| Le bouton Google n'ouvre pas la bonne fiche | Le lien d'avis dans « Apparence et réglages ». |
