-- MATCHDAY: optimize row-level security checks and ownership lookups.
-- The policy predicates remain identical in meaning: each authenticated user
-- can only access rows whose user_id matches auth.uid().

create index if not exists matches_user_id_idx on public.matches (user_id);
create index if not exists plans_user_id_idx on public.plans (user_id);

drop policy if exists "Cada usuario ve sus partidos" on public.matches;
create policy "Cada usuario ve sus partidos"
on public.matches for select to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Cada usuario añade sus partidos" on public.matches;
create policy "Cada usuario añade sus partidos"
on public.matches for insert to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Cada usuario modifica sus partidos" on public.matches;
create policy "Cada usuario modifica sus partidos"
on public.matches for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Cada usuario elimina sus partidos" on public.matches;
create policy "Cada usuario elimina sus partidos"
on public.matches for delete to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Cada usuario ve sus planes" on public.plans;
create policy "Cada usuario ve sus planes"
on public.plans for select to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Cada usuario añade sus planes" on public.plans;
create policy "Cada usuario añade sus planes"
on public.plans for insert to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Cada usuario modifica sus planes" on public.plans;
create policy "Cada usuario modifica sus planes"
on public.plans for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Cada usuario elimina sus planes" on public.plans;
create policy "Cada usuario elimina sus planes"
on public.plans for delete to authenticated
using ((select auth.uid()) = user_id);
