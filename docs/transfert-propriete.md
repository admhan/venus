# Transférer la propriété à la cliente

**Principe : la cliente crée ses comptes avec son e-mail et sa carte, vous y invite le temps de
l'installation, puis vous retire.** Personne n'échange de mot de passe ni de clé secrète par
message.

À faire ensuite : [guide-installation.md](guide-installation.md), pas à pas sur de nouveaux comptes.

> **Installation neuve, sans données à reprendre :** le [guide](guide-installation.md) fait foi. Il
> passe par les intégrations Vercel (Supabase, Resend, Stripe), qui ajoutent les clés
> automatiquement. Les sections 3 à 6 ci-dessous servent surtout à transférer un existant.

## Avant de commencer

1. **Version à transférer** : celle de la branche `main`. Chaque envoi sur `main` déploie le site.
2. **La base actuelle contient-elle de vrais clients ?** La réponse décide de l'étape 3.
   La voir dans Vercel → projet `venus` → Storage → ouvrir dans Supabase → Table Editor.

## 1. Comptes que la cliente crée

GitHub, Supabase, Stripe, Vercel (offre Pro pour un usage commercial), Resend, Google AI Studio
et OVH (le domaine `getstarnote.com` est enregistré chez OVH). Activer la double authentification
partout.

## 2. GitHub (le code)

1. Dans le dépôt actuel : Settings → Danger Zone → **Transfer**, vers le compte de la cliente.
2. Elle accepte l'e-mail de confirmation **dans les 24 heures**.
3. Elle vous redonne un accès de collaborateur si nécessaire.
4. Sur votre ordinateur :
   `git remote set-url origin https://github.com/SON-COMPTE/venus.git`
5. Vérifier dans Settings les secrets Actions (ceux des sauvegardes sont à créer).

## 3. Supabase (base de données, comptes, logos)

La base actuelle a été créée depuis Vercel : son organisation Supabase est liée à **votre** équipe
Vercel.

### Cas A — aucune vraie donnée (le plus simple, recommandé)
La cliente crée un projet **directement sur supabase.com** (région européenne), puis on y exécute
`supabase/schema.sql` et `supabase/migrations/002_livraison.sql`. L'ancienne base se supprime à la
toute fin.

### Cas B — des données à conserver
On déplace le projet existant : données, adresse et clés sont conservées.

1. La cliente crée une organisation Supabase et vous y invite (rôle Owner, Administrator ou
   Developer). Vous utilisez **le même compte** que celui qui est propriétaire de la source.
2. Faire une sauvegarde.
3. Supabase → projet → Settings → General → **Transfer project**, vers son organisation.
   Le projet ne doit pas être relié à GitHub. **Le transfert ne s'annule pas.** Il retire le lien
   avec le projet Vercel : les variables devront être saisies à la main.
4. Vérifier les données, les comptes et les logos dans son organisation.

> ⚠️ **Ne désinstallez jamais l'intégration Supabase de Vercel avant d'avoir déplacé le projet :
> la désinstallation supprime tous les projets restés dans l'organisation gérée par Vercel.**

Une copie de base (dump) ne suffit pas à tout déplacer : les logos n'y sont pas.

## 4. Stripe (paiements)

**Ne transférez pas votre compte de test.** La cliente ouvre un compte Stripe au nom de **son
entreprise** (SIREN, IBAN, pièce d'identité), puis le fait activer. Elle vous invite comme membre
de l'équipe. On y configure le webhook et les réglages de la section 5 de
[mise-en-production.md](mise-en-production.md), et on saisit ses clés à la main dans Vercel
(sans l'intégration Stripe de Vercel). Aucun produit ni prix n'est à créer.

Si des paiements **réels** existent déjà sur un compte Stripe à vous, arrêtez-vous et contactez le
support Stripe avant toute manipulation : un changement d'entreprise ne se règle pas par un simple
changement de propriétaire.

## 5. Resend et Gemini

Comptes et clés créés par la cliente. Dans Resend, vérifier `getstarnote.com` : il donne des
enregistrements DNS à ajouter chez OVH.

## 6. Vercel (hébergement)

**Recommandé : un projet neuf chez elle**, sans reste de vos intégrations.

1. Dans son équipe Vercel : **Add New → Project**, importer son dépôt `venus`.
2. Saisir à la main toutes les variables de `.env.example`, avec **ses** clés, avant la mise
   en service. Marquer les clés secrètes « Sensitive ».
3. Tester sur l'adresse `.vercel.app`.
4. Déplacer le domaine : le retirer de votre projet, l'ajouter au sien, puis suivre les
   instructions DNS (et de vérification) affichées par Vercel. Prévoir une courte coupure.

**Autre possibilité : transférer le projet existant** (projet → Settings → General → Transfer).
Il faut être propriétaire de l'équipe source et membre de l'équipe d'arrivée. Vercel annonce un
transfert sans coupure, avec les déploiements, variables, domaines et tâches planifiées. Les
**intégrations ne suivent pas** et sont à réinstaller ; toutes les variables venues de
Supabase et Stripe seraient à contrôler une par une.

## 7. Nom de domaine (OVH)

Se connecter au compte OVH qui le détient. La cliente doit devenir **titulaire** du domaine, et pas
seulement contact : suivre la procédure OVH de changement de titulaire, puis de changement des
contacts administrateur, technique et facturation. Vérifier dans l'aide OVH les délais et blocages
éventuels. Le DNS doit rester identique pendant l'opération. Faire cette étape **après** la mise en
ligne.

## 8. Clôture

- [ ] Recette complète réussie (section 8 de mise-en-production.md).
- [ ] La cliente est propriétaire et paie chaque service.
- [ ] Toutes les clés sont les siennes ; vos anciennes clés sont supprimées.
- [ ] Vos accès sont retirés (ou conservés par écrit pour la maintenance), y compris votre adresse
      dans `ADMIN_EMAILS` et vos comptes de test.
- [ ] Anciens projets Vercel et Supabase supprimés **seulement après** quelques jours de bon
      fonctionnement et une sauvegarde.
- [ ] **Document signé de cession des droits sur le code.** Donner les accès ne transfère pas à lui
      seul la propriété intellectuelle : en droit français, la cession se fait par écrit en
      précisant les droits cédés. Faire relire ce document par un juriste.

## Sources
- [Vercel : transférer un projet](https://vercel.com/docs/projects/transferring-projects)
- [Supabase : transférer un projet](https://supabase.com/docs/guides/platform/project-transfer)
- [Supabase : projet géré par Vercel](https://supabase.com/docs/guides/platform/project-transfer/vercel-marketplace)
- [Vercel : intégration Stripe](https://vercel.com/docs/integrations/ecommerce/stripe)
- [GitHub : transférer un dépôt](https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository)
- [Stripe : changement d'entreprise](https://support.stripe.com/questions/company-ownership-change)
