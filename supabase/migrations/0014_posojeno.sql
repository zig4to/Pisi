-- Pisi: Posodil sem — kaj sem komu posodil
--
-- Osebni seznam (RLS user_id = auth.uid()), kot Nabava v 0007_nabava.sql.
-- `returned_at` označi vrnjeno stvar.
-- public.set_updated_at() je iz 0001_init.sql — ne redefiniramo je.

create table public.pisi_posojeno (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  borrower text not null,
  note text not null default '',
  lent_on date not null default current_date,
  returned_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index pisi_posojeno_user_id_idx on public.pisi_posojeno(user_id);

create trigger pisi_posojeno_set_updated_at
  before update on public.pisi_posojeno
  for each row execute function public.set_updated_at();

alter table public.pisi_posojeno enable row level security;

create policy "pisi_posojeno_select_own" on public.pisi_posojeno
  for select using (user_id = auth.uid());
create policy "pisi_posojeno_insert_own" on public.pisi_posojeno
  for insert with check (user_id = auth.uid());
create policy "pisi_posojeno_update_own" on public.pisi_posojeno
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "pisi_posojeno_delete_own" on public.pisi_posojeno
  for delete using (user_id = auth.uid());

grant select, insert, update, delete on public.pisi_posojeno to authenticated;
