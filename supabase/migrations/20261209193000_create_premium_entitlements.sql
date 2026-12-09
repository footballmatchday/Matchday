-- Server-owned Premium subscription state.
-- Clients may read only their own entitlement; only trusted server code may write it.

create table if not exists public.premium_entitlements (
  user_id uuid primary key references auth.users(id) on delete cascade,
  status text not null default 'inactive'
    check (status in ('inactive','pending','active','grace_period','canceled','expired','revoked')),
  source text not null default 'google_play'
    check (source in ('google_play','test')),
  product_id text,
  expires_at timestamptz,
  last_verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.premium_entitlements enable row level security;

revoke all on table public.premium_entitlements from public, anon, authenticated;
grant select on table public.premium_entitlements to authenticated;
grant select, insert, update, delete on table public.premium_entitlements to service_role;

drop policy if exists "Users can read their own Premium entitlement" on public.premium_entitlements;
create policy "Users can read their own Premium entitlement"
  on public.premium_entitlements
  for select
  to authenticated
  using ((select auth.uid()) = user_id);
