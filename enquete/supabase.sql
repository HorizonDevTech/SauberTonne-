create table public.reponses (
  id uuid primary key default gen_random_uuid(),
  cree_le timestamptz not null default now(),
  reponses jsonb not null check (pg_column_size(reponses) < 8000)
);
alter table public.reponses enable row level security;
revoke all on public.reponses from anon, authenticated;
grant insert (reponses) on public.reponses to anon;
create policy "envoi anonyme" on public.reponses for insert to anon with check (true);
