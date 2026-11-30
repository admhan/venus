-- Contrôle de la base après installation. Lecture seule.
-- Chaque ligne doit afficher ok = true.

with controles (controle, ok) as (
  select 'Tables présentes',
    (select count(*) = 10 from information_schema.tables
     where table_schema = 'public' and table_name in
       ('entreprises', 'questions', 'avis_sessions', 'feedback_prive', 'commerciaux',
        'factures', 'commissions', 'reglages', 'pages_legales', 'evenements_stripe'))
  union all
  select 'Protection activée sur toutes les tables (RLS)',
    not exists (select 1 from pg_tables where schemaname = 'public' and not rowsecurity)
  union all
  select 'Aucune écriture directe par les clients',
    not exists (select 1 from pg_policies where schemaname = 'public' and cmd <> 'SELECT')
  union all
  select 'Espace de stockage « logos » public',
    exists (select 1 from storage.buckets where id = 'logos' and public)
)
select controle, ok from controles;
