# Guide d'installation : ce que vous faites vous-même

Tout se fait sur Mac, dans **l'application Claude (onglet Code)** et dans le navigateur.
**Vous n'avez pas à utiliser le Terminal.**

Claude installe le plus possible à partir du [prompt](prompt-installation-claude.md). Ce guide
couvre ce qu'il ne peut pas ou ne doit pas faire : comptes, paiements, clés secrètes, domaine.
La personne qui vous accompagne peut suivre en partage d'écran, mais **c'est vous qui saisissez
les mots de passe, les codes, les clés et les informations bancaires**.

> **Ne collez jamais une clé secrète dans la conversation avec Claude**, ni dans un e-mail ou un
> message. Copiez-la directement du site qui la donne vers le site qui la demande.

Les menus des services évoluent : si un écran a changé, demandez à Claude de vous orienter.

## Partie 1 — Préparer (avant de lancer Claude)

### A. Comptes

Créez-les avec votre adresse professionnelle, activez la double authentification et gardez les
codes de secours dans un gestionnaire de mots de passe.

- [ ] **GitHub** (le code)
- [ ] **Supabase** (base de données). Offre **Pro** recommandée : l'offre gratuite met en pause
      les projets inactifs et n'inclut pas de sauvegardes automatiques.
- [ ] **Vercel** (hébergement). Offre **Pro** pour un usage commercial.
- [ ] **Resend** (e-mails)
- [ ] **Stripe** (paiements), au nom de votre entreprise. Les tests peuvent commencer pendant que
      Stripe vérifie votre activité.
- [ ] **Google AI Studio** (rédaction des avis par Gemini)
- [ ] **OVH** (le domaine `getstarnote.com` y est enregistré)
- [ ] Un abonnement **Claude** donnant accès à l'onglet Code (Pro, Max, Ultra, Team ou
      Enterprise ; l'offre gratuite n'est pas citée)

### B. Devenir propriétaire du code

Avoir accès au dépôt comme collaborateur **ne suffit pas** : il doit être sur votre compte.

1. Le propriétaire actuel : dépôt → **Settings → Danger Zone → Transfer ownership**, vers votre
   compte. S'il demande de retirer d'abord votre accès de collaborateur, il le fait.
2. Vous acceptez l'e-mail de GitHub **dans les 24 heures**.
3. Le propriétaire actuel déconnecte GitHub de son ancien projet Vercel
   (**Settings → Git → Disconnect**), pour que vos envois ne déploient plus chez lui.
4. S'il vous aide pour la maintenance, invitez-le de nouveau comme collaborateur.

Le dépôt est actuellement **public** : toute personne peut lire le code. Pour le rendre privé :
**Settings → General → Danger Zone → Change visibility**.

### C. Débloquer le domaine

Au 30 novembre 2026, `getstarnote.com` est bloqué (statut `clientHold`) et le site est
introuvable. Dans le compte OVH qui le détient, ou dans ses e-mails (spams compris), cherchez la
demande en attente, souvent la validation de l'adresse du titulaire ; sinon ouvrez un ticket au
support OVH. Le changement de titulaire à votre nom se fait ensuite (partie 6).

### D. Installer les applications

1. **Claude** : [télécharger pour Mac](https://claude.ai/claude-code/desktop-download?platform=mac),
   ouvrez le fichier, installez, puis lancez Claude depuis le dossier Applications et
   connectez-vous. Cliquez sur l'onglet **Code**.
2. **Node.js** : sur <https://nodejs.org>, téléchargez l'installateur macOS de la version **LTS**
   et suivez les écrans. Claude en a besoin pour tester le site. Relancez ensuite Claude.
3. **Git** : la plupart des Mac l'ont déjà. Si macOS propose d'installer les « outils de
   développement en ligne de commande », acceptez.

### E. Brancher les connecteurs

Dans l'application Claude, cliquez sur **+** à côté de la zone de message, puis
**Connectors → Browse connectors** (ou **Add connectors**). Ajoutez ces quatre services et
connectez-vous dans le navigateur avec **vos** comptes :

| Connecteur | Adresse, si l'application la demande pour un connecteur personnalisé |
|---|---|
| Supabase | `https://mcp.supabase.com/mcp` |
| Vercel | `https://mcp.vercel.com` |
| Stripe (environnement de **test**) | `https://mcp.stripe.com/` |
| Resend | `https://mcp.resend.com/mcp` |

Si un service n'est pas dans la liste, ajoutez un
[connecteur personnalisé](https://support.claude.com/en/articles/11175166-getting-started-with-custom-connectors-using-remote-mcp)
avec son adresse. Les libellés peuvent varier ; la gestion se trouve dans **Customize →
Connectors** (ou **Plugins**). Si un connecteur refuse de se brancher, Claude peut vous guider
dans le site du service à la place.

Vérifiez que seuls **vos** comptes sont connectés.

## Partie 2 — Lancer Claude

1. Dans le Finder, créez un dossier vide nommé `starnote`, par exemple dans Documents.
2. Dans Claude, onglet **Code**, démarrez une nouvelle session (**+ New**). Choisissez
   l'environnement **Local**, puis le dossier avec **Open folder…**.
3. Dans le sélecteur de mode, sous la zone de message, choisissez **Manual** : Claude demande
   alors votre accord avant de modifier un fichier ou de lancer une commande. Lisez chaque
   demande. N'utilisez pas **Bypass permissions**.
4. Ouvrez le [prompt](prompt-installation-claude.md), copiez tout le bloc avec le bouton de
   copie, collez-le et envoyez.

Claude récupère lui-même le projet et exécute les commandes nécessaires. Il vous renvoie vers la
partie 3 au bon moment. Pour reprendre un autre jour, rouvrez la même session, ou démarrez-en une
sur le même dossier avec la phrase donnée en haut du prompt.

## Partie 3 — Les réglages à faire à la main

### A. Connexion des utilisateurs (Supabase → Authentication)

1. Fournisseur **Email** : activez **Confirm email**. C'est la vérification des adresses.
2. **URL Configuration** : *Site URL* = `https://www.getstarnote.com` ; *Redirect URLs* =
   `https://www.getstarnote.com/auth/callback**`.
3. **SMTP personnalisé** (après la vérification du domaine dans Resend) : hôte
   `smtp.resend.com`, port `465`, utilisateur `resend`, mot de passe = une clé API Resend créée
   pour cet usage. Renseignez l'adresse et le nom de l'expéditeur.
4. Personnalisez les modèles **Confirm signup** et **Reset password**. Pour deux langues dans un
   même modèle :
   `{{ if eq .Data.langue "en" }}…English…{{ else }}…Français…{{ end }}`
5. **Users → Add user**, avec **Auto confirm** : créez votre compte administrateur, avec
   exactement l'adresse indiquée dans `ADMIN_EMAILS`.

### B. Clés secrètes (Vercel → votre projet → Settings → Environment Variables)

Pour **Production**, avec l'option **Sensitive** :

| Nom | Où l'obtenir |
|---|---|
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API keys : clé `service_role` ou clé *secret* |
| `GEMINI_API_KEY` | <https://aistudio.google.com/apikey> → **Create API key**. Pour la facturation : **Set up billing** |
| `RESEND_API_KEY` | Resend → API Keys, une clé distincte de celle du SMTP |
| `STRIPE_SECRET_KEY` | Stripe, environnement de test → Developers → API keys (`sk_test_…`) |
| `STRIPE_WEBHOOK_SECRET` | Obtenu au point C (`whsec_…`) |
| `CRON_SECRET` | Une longue valeur aléatoire (commande ci-dessous) |

Pour `CRON_SECRET`, créez dans votre gestionnaire de mots de passe un mot de passe d'au moins
32 caractères, **lettres et chiffres uniquement**, puis copiez-le dans Vercel.

Dans Gemini, vérifiez les conditions de traitement des données de l'offre choisie avant de
recevoir de vrais clients.

### C. Stripe (d'abord en mode test)

1. **Webhook** (Developers → Webhooks) : adresse
   `https://www.getstarnote.com/api/stripe/webhook`, avec exactement :
   `checkout.session.completed`, `customer.subscription.updated`,
   `customer.subscription.deleted`, `invoice.created`, `invoice.finalized`, `invoice.paid`,
   `invoice.payment_failed`. Copiez son secret `whsec_…` dans Vercel.
   **Sans les événements de facture, le paiement en plusieurs fois peut mal s'arrêter.**
2. **Recouvrement** : activez les nouvelles tentatives automatiques (*Smart Retries*) sur au
   moins 2 semaines et les e-mails d'échec de paiement. Après la dernière tentative, laissez
   l'abonnement **en retard de paiement**, sans l'annuler.
3. **Factures** : numérotation continue au niveau du compte ; nom public et logo.
4. Désactivez l'envoi des reçus et factures par Stripe : le site envoie déjà les factures.
5. **Portail client** : activez-le avec la mise à jour du moyen de paiement, et **désactivez la
   résiliation** (elle se fait dans l'espace Starnote).

Aucun produit ni prix n'est à créer : les prix se règlent dans Administration → Réglages.

Après avoir ajouté ou changé des variables, demandez à Claude de redéployer.

### D. Sauvegardes (GitHub → Settings → Secrets and variables → Actions)

- `SUPABASE_DB_URL` : Supabase → **Connect** → chaîne **Session pooler**, avec le mot de passe de
  la base.
- `BACKUP_PASSPHRASE` : une longue phrase secrète. **Conservez-en une copie hors de GitHub** :
  sans elle, les sauvegardes sont illisibles.

Les logos ne sont pas inclus dans ces sauvegardes.

## Partie 4 — Tester avant d'ouvrir (mode test)

- [ ] Inscription avec une vraie adresse : e-mail de confirmation reçu, lien fonctionnel.
- [ ] « Mot de passe oublié » : e-mail reçu, nouveau mot de passe accepté.
- [ ] Paiement en 3 fois avec la carte de test Stripe `4242 4242 4242 4242`, une date future et
      un code à 3 chiffres : l'établissement devient actif.
- [ ] Facture reçue par e-mail : informations vendeur et client, mention de TVA correcte.
- [ ] Mise à jour de la carte et résiliation depuis l'espace client.
- [ ] Questionnaire sur un iPhone **et** un Android : copie de l'avis, puis ouverture de Google.
- [ ] Parcours en français et en anglais.
- [ ] Logo et couleurs d'un établissement.
- [ ] QR code imprimé et carte NFC.
- [ ] Un commercial crée un client et ne voit que les siens.

## Partie 5 — Passer en réel

À faire seulement quand la partie 4 est réussie et que :

- [ ] Stripe a activé votre compte et votre IBAN est enregistré ;
- [ ] les textes, les prix et les noms de démonstration, encore **provisoires**, sont validés ;
- [ ] les mentions légales, CGV et pages de confidentialité sont complétées et relues par une
      personne compétente en droit ;
- [ ] votre régime de TVA et vos obligations de facturation sont confirmés par un comptable.

Puis : refaites la partie 3, point C, **en mode réel** (le webhook et ses réglages ne sont pas les
mêmes qu'en test), remplacez dans Vercel `STRIPE_SECRET_KEY` (`sk_live_…`) et
`STRIPE_WEBHOOK_SECRET`, redéployez. Les clients et abonnements créés en test ne sont pas
valables en réel : supprimez les comptes de test avant d'ouvrir. Faites enfin un vrai paiement,
puis remboursez-le et annulez l'abonnement correspondant dans Stripe.

## Partie 6 — Finir le transfert

- [ ] Dans OVH, devenez **titulaire** du domaine et remplacez les contacts administrateur,
      technique et facturation. Suivez l'aide OVH et gardez les mêmes réglages DNS.
- [ ] Chaque service est à votre nom et payé avec votre moyen de paiement.
- [ ] Retirez les accès que vous ne voulez pas conserver, y compris dans `ADMIN_EMAILS`.
- [ ] Débranchez les connecteurs dont vous n'avez plus besoin : dans Claude,
      **Customize → Connectors** (ou **Plugins**).
- [ ] L'ancien développeur supprime ses anciens projets et clés **seulement après** quelques jours
      de bon fonctionnement.
- [ ] Faites signer une **cession écrite des droits sur le code**, précisant les droits cédés, et
      faites-la relire par un juriste. Transférer le dépôt ne suffit pas.

Utilisation quotidienne du site : [tutoriel administrateur](tutoriel-administrateur.md).

## Sources
- [Application Claude sur Mac](https://code.claude.com/docs/en/desktop-quickstart)
- [Application Claude : réglages détaillés](https://code.claude.com/docs/en/desktop)
- [Connecteur Supabase](https://supabase.com/docs/guides/getting-started/mcp)
- [Connecteur Vercel](https://vercel.com/docs/agent-resources/vercel-mcp)
- [Connecteur Stripe](https://docs.stripe.com/mcp)
- [Connecteur Resend](https://resend.com/docs/mcp-server)
- [Resend comme SMTP de Supabase](https://resend.com/docs/send-with-supabase-smtp)
- [Clé Gemini](https://aistudio.google.com/docs/api-key)
- [Transférer un dépôt GitHub](https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository)
