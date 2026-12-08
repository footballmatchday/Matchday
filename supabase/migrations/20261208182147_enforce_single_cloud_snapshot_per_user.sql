-- MATCHDAY stores one JSON snapshot per user in each table.
-- Enforce that invariant so simultaneous browser tabs cannot create duplicate
-- snapshots; the client writes with upsert(onConflict: user_id).

drop index if exists public.matches_user_id_idx;
create unique index if not exists matches_user_id_uidx on public.matches (user_id);

drop index if exists public.plans_user_id_idx;
create unique index if not exists plans_user_id_uidx on public.plans (user_id);
