-- Run in the SQL Editor of a new, dedicated Supabase project.
begin;
create table if not exists public.vision_boards (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  state jsonb not null check (jsonb_typeof(state)='object' and octet_length(state::text) <= 2097152),
  revision integer not null default 1 check (revision > 0)
);
alter table public.vision_boards enable row level security;
revoke all on public.vision_boards from public, anon, authenticated;
grant usage on schema public to authenticated;
grant select, insert, update (state, revision) on public.vision_boards to authenticated;
drop policy if exists vision_read on public.vision_boards;
drop policy if exists vision_insert on public.vision_boards;
drop policy if exists vision_update on public.vision_boards;
create policy vision_read on public.vision_boards for select to authenticated
  using ((select auth.uid()) = user_id);
create policy vision_insert on public.vision_boards for insert to authenticated
  with check ((select auth.uid()) = user_id and revision = 1);
create policy vision_update on public.vision_boards for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
commit;
