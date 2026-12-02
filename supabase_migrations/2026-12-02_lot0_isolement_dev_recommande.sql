-- Lot 0 (02/12/2026) — PROPOSITION DE MIGRATION SERVEUR (NON APPLIQUÉE — ATTEND ACCORD BENJAMIN)
-- Projet Supabase : cxjfyaorkkxemjnollnj
-- Objet : compléter côté base / RLS les garde-fous clients d'isolement DEV déjà posés en Lot 0 :
--   1. Colonne `espace` sur `checkup_journal` (défaut 'prod') pour séparer d'éventuels relevés DEV.
--   2. Garde Storage (bucket `photos`) recommandée si un jour des clés/rôles DEV distincts sont utilisés.
--
-- IMPORTANT : ne pas appliquer sans validation explicite de Benjamin.

-- 1. Isolation optionnelle de `checkup_journal` par espace (rétro-compatible : défaut 'prod')
alter table if exists public.checkup_journal
  add column if not exists espace text not null default 'prod';

create index if not exists idx_checkup_journal_espace_ts
  on public.checkup_journal (espace, ts desc);

-- Note Storage (bucket `photos`) :
-- Aujourd'hui PROD et DEV partagent le même projet Supabase (`cxjfyaorkkxemjnollnj`) et le même
-- compte utilisateur authentifié (`suivi_est_membre()`). Les politiques Storage RLS ne distinguent
-- pas le Referer/Origin navigateur. Le préfixage `dev/...` et l'interdiction DELETE hors `SY_ESPACE/`
-- sont donc garantis côté client (bilan_economique.html v4.175.0). Une isolation serveur stricte
-- sur `storage.objects` nécessiterait soit un second bucket dédié `photos-dev`, soit un projet
-- Supabase DEV séparé.
