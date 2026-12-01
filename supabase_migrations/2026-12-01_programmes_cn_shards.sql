-- ============================================================================
-- Suivi d'optimisation — Programmes CN par OP (v4.174.0, 01/12/2026)
--
-- Aucune nouvelle table :
--  · chaque fiche programme vit en shard JSON dans `public.sync_shards`
--    (`kind = 'pg'`, id = `pg:<opId>:<progId>`), synchronisée par `sync_push` / `sync_pull` ;
--  · le contenu texte brut de chaque version (.spf, .mpf, .nc, .txt…) vit dans
--    `public.sync_blobs` (`p_sha` + `p_data` texte, déduplication SHA gratuite).
--
-- Cette migration est purement additive et idempotente :
--  1. index léger `(espace, kind)` sur `sync_shards` pour lister rapidement les shards `pg` ;
--  2. garde-fou léger sur `sync_shards` validant qu'un shard `kind = 'pg'` non supprimé
--     porte bien un objet JSON structuré (`id`, `nom`, tableau `versions`).
-- ============================================================================

create index if not exists sync_shards_kind_idx
  on public.sync_shards (espace, kind);

create or replace function public.sync_valider_shard_programme() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.kind = 'pg' and not coalesce(new.supprime, false) then
    if new.body is null or jsonb_typeof(new.body) <> 'object' then
      raise exception 'shard programme invalide : objet JSON attendu' using errcode = '22023';
    end if;
    if coalesce(trim(new.body ->> 'nom'), '') = '' then
      raise exception 'shard programme invalide : nom manquant' using errcode = '22023';
    end if;
    if new.body -> 'versions' is null or jsonb_typeof(new.body -> 'versions') <> 'array' then
      raise exception 'shard programme invalide : tableau versions attendu' using errcode = '22023';
    end if;
  end if;
  return new;
end $$;

revoke all on function public.sync_valider_shard_programme() from public, anon, authenticated;

drop trigger if exists sync_shards_valider_pg on public.sync_shards;
create trigger sync_shards_valider_pg
  before insert or update on public.sync_shards
  for each row execute function public.sync_valider_shard_programme();
