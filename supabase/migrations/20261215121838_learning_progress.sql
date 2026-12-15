-- A single, versioned snapshot per account. No public profiles or billing data.
create table public.learning_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revision uuid not null default gen_random_uuid(),
  payload jsonb not null check (
    jsonb_typeof(payload) = 'object'
    and octet_length(payload::text) <= 5242880
    and (payload - array['eggs', 'architect', 'ruta']) = '{}'::jsonb
  )
);
alter table public.learning_progress enable row level security;
revoke all on public.learning_progress from public, anon, authenticated;
grant select, insert on public.learning_progress to authenticated;
grant update (payload, revision) on public.learning_progress to authenticated;

create policy "read personal learning" on public.learning_progress
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "create personal learning" on public.learning_progress
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "edit personal learning" on public.learning_progress
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
