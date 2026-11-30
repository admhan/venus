# Guide d'installation

Tout se fait sur Mac, dans **l'application Claude (onglet Code)** et dans le navigateur.
**Vous n'avez pas à utiliser le Terminal.**

Vous préparez vos comptes, puis vous copiez le [prompt](prompt-installation-claude.md).
Claude fait le maximum et vous dit quand agir. Les clés **Supabase, Stripe et Resend du site**
sont ajoutées automatiquement par des intégrations Vercel.

## Ce qui reste forcément à vous

| Action | Pourquoi |
|---|---|
| Créer vos comptes, accepter les conditions, payer, valider la double authentification | Ils doivent être à votre nom |
| Vérification de votre entreprise et IBAN dans Stripe | Obligatoire pour encaisser |
| Autoriser les connecteurs et les intégrations | C'est vous qui donnez les accès |
| **3 copies de clés** (Gemini, secret du webhook Stripe, mot de passe SMTP pour Supabase) et **1 valeur à inventer** (`CRON_SECRET`) | Claude ne doit pas manipuler les secrets |
| Le domaine chez OVH | Aucun connecteur OVH n'est prévu ici |

> **Ne collez jamais une clé ou un mot de passe dans la conversation avec Claude.** Copiez-les
> directement du site qui les donne vers le site qui les demande.

Les menus évoluent : si un écran a changé, demandez à Claude de vous orienter.

## Avant le prompt

### 1. Devenir propriétaire du code

Avoir accès au dépôt comme collaborateur **ne suffit pas** : il doit être sur votre compte.

1. Le propriétaire actuel : dépôt → **Settings → Danger Zone → Transfer ownership**, vers votre
   compte. S'il demande de retirer d'abord votre accès de collaborateur, il le fait.
2. Vous acceptez l'e-mail de GitHub **dans les 24 heures**.
3. Le propriétaire actuel déconnecte GitHub de son ancien projet Vercel
   (**Settings → Git → Disconnect**), pour que vos envois ne déploient plus chez lui.

Le dépôt est actuellement **public** : toute personne peut lire le code. Pour le rendre privé :
**Settings → General → Danger Zone → Change visibility**.

### 2. Comptes

Avec votre adresse professionnelle, double authentification activée, codes de secours rangés
dans un gestionnaire de mots de passe.

- [ ] **GitHub**
- [ ] **Vercel**, offre **Pro** pour un usage commercial
- [ ] **Stripe**, au nom de votre entreprise (les tests peuvent commencer pendant sa vérification)
- [ ] **Google AI Studio** (Gemini)
- [ ] **OVH** (le domaine `getstarnote.com` y est enregistré)
- [ ] Un abonnement **Claude** donnant accès à l'onglet Code (Pro, Max, Ultra, Team ou
      Enterprise)

**Supabase** (base de données) et **Resend** (e-mails) se mettent en place depuis Vercel pendant
l'installation ; Resend peut demander un compte. La base Supabase est alors gérée et facturée
via votre Vercel. Choisissez l'offre **Pro** si possible : l'offre gratuite met en pause les
projets inactifs et n'inclut pas de sauvegardes automatiques.

### 3. Débloquer le domaine

Au 30 novembre 2026, `getstarnote.com` était bloqué (statut `clientHold`). Dans le compte OVH
qui le détient, ou dans ses e-mails (spams compris), cherchez la demande en attente ; sinon
ouvrez un ticket au support OVH.

### 4. Applications et connecteurs

1. **Claude** : [télécharger pour Mac](https://claude.ai/claude-code/desktop-download?platform=mac),
   installez, connectez-vous, cliquez sur l'onglet **Code**.
2. **Node.js** : sur <https://nodejs.org>, installateur macOS de la version **LTS**. Relancez
   ensuite Claude.
3. **Git** : la plupart des Mac l'ont déjà. Si macOS propose les « outils de développement en
   ligne de commande », acceptez.
4. **Connecteurs** : **+** à côté de la zone de message → **Connectors → Browse connectors** (ou
   **Add connectors**). Connectez-vous avec **vos** comptes.

| Connecteur | Adresse pour un [connecteur personnalisé](https://support.claude.com/en/articles/11175166-getting-started-with-custom-connectors-using-remote-mcp) |
|---|---|
| Vercel | `https://mcp.vercel.com` |
| Supabase | `https://mcp.supabase.com/mcp` |
| Resend | `https://mcp.resend.com/mcp` |
| Stripe (environnement de **test**) | `https://mcp.stripe.com/` |

Vercel est le plus important au départ. Si les autres comptes n'existent pas encore, Claude vous
fera brancher leurs connecteurs plus tard. La gestion se trouve dans **Customize → Connectors**.

## Lancer Claude

1. Dans le Finder, créez un dossier vide `starnote`.
2. Claude → onglet **Code** → **+ New** → environnement **Local** → **Open folder…**.
3. Mode **Manual** (sous la zone de message) : Claude demande votre accord avant de modifier un
   fichier ou de lancer une commande. Lisez chaque demande ; n'utilisez pas
   **Bypass permissions**.
4. Copiez tout le bloc du [prompt](prompt-installation-claude.md) et envoyez-le.

Suivez ensuite Claude. Les réglages ci-dessous servent de référence quand il vous y renvoie.

## Réglages de référence

### A. Connexion des utilisateurs (Supabase → Authentication)

Supabase s'ouvre depuis Vercel → **Storage** → votre base.

1. Fournisseur **Email** : activez **Confirm email**.
2. **URL Configuration** : *Site URL* = `https://www.getstarnote.com` ; *Redirect URLs* =
   `https://www.getstarnote.com/auth/callback**`.
3. **SMTP personnalisé**, après vérification du domaine : hôte `smtp.resend.com`, port `465`,
   utilisateur `resend`, mot de passe = une **nouvelle** clé API créée dans Resend, que vous
   copiez vous-même *(copie 1)*.
4. Modèles **Confirm signup** et **Reset password** ; pour deux langues dans un même modèle :
   `{{ if eq .Data.langue "en" }}…English…{{ else }}…Français…{{ end }}`
5. **Users → Add user**, avec **Auto confirm** : votre compte administrateur, avec exactement
   l'adresse de `ADMIN_EMAILS`, et un mot de passe que vous choisissez.

### B. Clés à ajouter (Vercel → projet → Settings → Environment Variables)

Pour **Production**, option **Sensitive**.

| Nom | Où l'obtenir |
|---|---|
| `GEMINI_API_KEY` | <https://aistudio.google.com/apikey> → **Create API key** ; facturation : **Set up billing** *(copie 2)* |
| `CRON_SECRET` | À inventer : dans votre gestionnaire de mots de passe, au moins 32 caractères, lettres et chiffres |
| `STRIPE_WEBHOOK_SECRET` | Au réglage C *(copie 3)* |

Vérifiez dans Gemini les conditions de traitement des données avant de recevoir de vrais clients.

### C. Stripe (d'abord en mode test)

Travaillez dans **le même environnement de test** que celui relié par l'intégration Vercel.

1. **Webhook** (Developers → Webhooks) : `https://www.getstarnote.com/api/stripe/webhook`, avec
   exactement : `checkout.session.completed`, `customer.subscription.updated`,
   `customer.subscription.deleted`, `invoice.created`, `invoice.finalized`, `invoice.paid`,
   `invoice.payment_failed`. Copiez son secret `whsec_…` dans Vercel.
2. **Recouvrement** : *Smart Retries* sur au moins 2 semaines et e-mails d'échec de paiement.
   Après la dernière tentative, laisser l'abonnement **en retard**, sans l'annuler.
3. **Factures** : numérotation continue au niveau du compte ; nom public et logo.
4. Désactiver les reçus et factures envoyés par Stripe : le site les envoie déjà.
5. **Portail client** : mise à jour du moyen de paiement activée, **résiliation désactivée**.

Aucun produit ni prix à créer : les prix se règlent dans Administration → Réglages. Après un
changement de variable, un redéploiement est nécessaire (Claude le fait).

### D. Sauvegardes

Avec les sauvegardes quotidiennes de Supabase Pro, désactivez la tâche GitHub (**Actions →
Sauvegarde de la base → ⋯ → Disable workflow**), sinon elle échouera faute de réglages.
Vérifiez d'abord que les sauvegardes apparaissent dans Supabase → **Database → Backups**.

Sans offre Pro, créez dans GitHub → **Settings → Secrets and variables → Actions** :
`SUPABASE_DB_URL` (Supabase → **Connect** → **Session pooler**) et `BACKUP_PASSPHRASE` (gardez-en
une copie hors de GitHub). Cela demande des copies de plus. Les logos ne sont pas inclus.

## Tester avant d'ouvrir (mode test)

- [ ] Inscription avec une vraie adresse : e-mail de confirmation reçu, lien fonctionnel.
- [ ] « Mot de passe oublié » : e-mail reçu, nouveau mot de passe accepté.
- [ ] Paiement en 3 fois, carte de test `4242 4242 4242 4242`, date future, 3 chiffres.
- [ ] Facture reçue : informations vendeur et client, mention de TVA correcte.
- [ ] Mise à jour de la carte et résiliation depuis l'espace client.
- [ ] Questionnaire sur iPhone **et** Android : copie de l'avis puis ouverture de Google.
- [ ] Français et anglais ; logo et couleurs ; QR code imprimé et carte NFC.
- [ ] Un commercial crée un client et ne voit que les siens.

## Passer en réel

Seulement si les tests réussissent et que :

- [ ] Stripe a activé votre compte et votre IBAN est enregistré ;
- [ ] les textes, prix et noms de démonstration **provisoires** sont validés ;
- [ ] mentions légales, CGV et confidentialité sont complétées et relues par un juriste ;
- [ ] un comptable a confirmé votre régime de TVA et vos obligations de facturation.

Puis : dans l'intégration Stripe de Vercel, reliez votre compte **réel** (**Import Existing
Stripe Account**) et vérifiez que la clé de production a bien été mise à jour. Refaites le
réglage C en mode réel, remplacez `STRIPE_WEBHOOK_SECRET` et redéployez. Supprimez les comptes
créés en test, qui ne sont pas valables en réel. Faites un vrai paiement, puis remboursez-le et
annulez l'abonnement.

## Finir le transfert

- [ ] OVH : devenez **titulaire** du domaine et remplacez les contacts administrateur,
      technique et facturation, sans changer les réglages DNS.
- [ ] Chaque service est à votre nom et payé avec votre moyen de paiement.
- [ ] Retirez les accès inutiles, y compris dans `ADMIN_EMAILS` et les connecteurs.
- [ ] L'ancien développeur supprime ses anciens projets et clés **seulement après** quelques
      jours de bon fonctionnement.
- [ ] **Cession écrite et signée des droits sur le code**, précisant les droits cédés, relue par
      un juriste. Transférer le dépôt ne suffit pas.

Utilisation quotidienne : [tutoriel administrateur](tutoriel-administrateur.md).

## Sources
- [Application Claude sur Mac](https://code.claude.com/docs/en/desktop-quickstart)
- [Supabase dans Vercel](https://supabase.com/docs/guides/integrations/vercel-marketplace)
- [Stripe dans Vercel](https://vercel.com/docs/integrations/ecommerce/stripe)
- [Resend dans Vercel](https://vercel.com/marketplace/resend)
- [Tâche planifiée Vercel](https://vercel.com/docs/cron-jobs/manage-cron-jobs)
- [Resend comme SMTP de Supabase](https://resend.com/docs/send-with-supabase-smtp)
- [Clé Gemini](https://aistudio.google.com/docs/api-key)
- Connecteurs : [Vercel](https://vercel.com/docs/agent-resources/vercel-mcp),
  [Supabase](https://supabase.com/docs/guides/getting-started/mcp),
  [Resend](https://resend.com/docs/mcp-server), [Stripe](https://docs.stripe.com/mcp)
