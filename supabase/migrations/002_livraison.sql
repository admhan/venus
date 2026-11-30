-- Migration « livraison » — à exécuter UNE FOIS dans l'éditeur SQL Supabase,
-- après supabase/schema.sql. Elle peut être relancée sans risque.

-- ─── Commerciaux ────────────────────────────────────────────────────────────
create table if not exists commerciaux (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users (id) on delete set null,
  nom text not null,
  email text unique not null,
  taux_commission numeric(5,2) not null default 20 check (taux_commission between 0 and 100),
  actif boolean not null default true,
  code_parrainage text unique not null,
  created_at timestamptz not null default now()
);

-- ─── Établissements ─────────────────────────────────────────────────────────
alter table entreprises
  add column if not exists categorie text not null default 'beaute',
  add column if not exists parcours jsonb,
  add column if not exists couleur_fond text not null default '#f4f4f5',
  add column if not exists commercial_id uuid references commerciaux (id) on delete set null,
  add column if not exists langue text not null default 'fr',
  add column if not exists jeton_paiement uuid not null default gen_random_uuid(),
  add column if not exists facturation jsonb,
  add column if not exists echeances integer not null default 1,
  add column if not exists statut_abonnement text not null default 'aucun',
  add column if not exists periode_debut timestamptz,
  add column if not exists periode_fin timestamptz,
  add column if not exists resiliation_demandee boolean not null default false,
  add column if not exists impaye_depuis timestamptz,
  add column if not exists acces_manuel_jusqu_au timestamptz,
  add column if not exists suspendu_manuellement boolean not null default false,
  add column if not exists lien_paiement_envoye_le timestamptz,
  add column if not exists cgv_acceptees_le timestamptz;

-- Reprise des établissements déjà créés avec l'ancienne version
update entreprises set statut_abonnement = 'actif'
  where statut = 'actif' and statut_abonnement = 'aucun' and coalesce(stripe_subscription_id, '') <> '';
update entreprises set suspendu_manuellement = true
  where statut = 'suspendu';
-- L'ancienne colonne « statut » n'est plus lue par l'application.
alter table entreprises alter column statut set default 'en_attente_paiement';

alter table entreprises drop constraint if exists entreprises_statut_abonnement_check;
alter table entreprises add constraint entreprises_statut_abonnement_check
  check (statut_abonnement in ('aucun', 'actif', 'impaye', 'resilie'));

create unique index if not exists idx_entreprises_jeton on entreprises (jeton_paiement);
create index if not exists idx_entreprises_commercial on entreprises (commercial_id);
create index if not exists idx_entreprises_user on entreprises (user_id);

alter table avis_sessions
  add column if not exists clic_google_le timestamptz;

-- ─── Factures ───────────────────────────────────────────────────────────────
create table if not exists factures (
  id uuid primary key default gen_random_uuid(),
  entreprise_id uuid references entreprises (id) on delete set null,
  stripe_invoice_id text unique not null,
  numero text,
  montant_ht_centimes integer not null,
  montant_tva_centimes integer not null default 0,
  montant_ttc_centimes integer not null,
  devise text not null default 'eur',
  payee_le timestamptz not null default now(),
  url_pdf text,
  url_en_ligne text,
  -- Copie figée (vendeur, acheteur, lignes, mentions) pour la future plateforme agréée
  instantane jsonb not null default '{}'::jsonb,
  envoyee_le timestamptz,
  transmission_statut text not null default 'non_transmise',
  transmission_reference text,
  created_at timestamptz not null default now()
);

-- ─── Commissions ────────────────────────────────────────────────────────────
create table if not exists commissions (
  id uuid primary key default gen_random_uuid(),
  commercial_id uuid not null references commerciaux (id) on delete cascade,
  entreprise_id uuid references entreprises (id) on delete set null,
  facture_id uuid unique references factures (id) on delete cascade,
  type text not null check (type in ('vente', 'renouvellement')),
  base_centimes integer not null,
  taux numeric(5,2) not null,
  montant_centimes integer not null,
  statut text not null default 'due' check (statut in ('due', 'payee', 'annulee')),
  payee_le timestamptz,
  created_at timestamptz not null default now()
);

-- ─── Réglages et pages légales ──────────────────────────────────────────────
create table if not exists reglages (
  cle text primary key,
  valeur jsonb not null,
  maj_le timestamptz not null default now()
);

create table if not exists pages_legales (
  cle text not null,
  langue text not null check (langue in ('fr', 'en')),
  titre text not null,
  contenu text not null,
  maj_le timestamptz not null default now(),
  primary key (cle, langue)
);

-- ─── Sécurité ───────────────────────────────────────────────────────────────
-- Toutes les écritures passent désormais par le serveur, après contrôle des droits.
-- L'ancienne politique permettait à un client de modifier TOUTE sa ligne
-- (y compris son statut d'abonnement) directement depuis son navigateur.
drop policy if exists "entreprise_modifie_ses_donnees" on entreprises;
drop policy if exists "entreprise_modifie_ses_questions" on questions;

-- RLS activée sans politique : tables accessibles uniquement par le serveur.
alter table commerciaux enable row level security;
alter table factures enable row level security;
alter table commissions enable row level security;
alter table reglages enable row level security;
alter table pages_legales enable row level security;

-- ─── Logos ──────────────────────────────────────────────────────────────────
do $$
begin
  if exists (select 1 from information_schema.tables where table_schema = 'storage' and table_name = 'buckets') then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('logos', 'logos', true, 1048576, array['image/png', 'image/jpeg', 'image/webp'])
    on conflict (id) do nothing;
  end if;
end $$;

-- Évite d'envoyer deux fois la même relance quand Stripe répète une notification
create table if not exists evenements_stripe (
  id text primary key,
  recu_le timestamptz not null default now()
);
alter table evenements_stripe enable row level security;
