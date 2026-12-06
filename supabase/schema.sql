-- Resolute — database schema + row-level security.
-- Run this once in your Supabase project: Dashboard → SQL Editor → New query → paste → Run.

-- ----- Tables -----------------------------------------------------------

create table if not exists public.profiles (
  id          uuid primary key references auth.users on delete cascade,
  plan        text not null default 'free' check (plan in ('free','pro')),
  created_at  timestamptz not null default now()
);

create table if not exists public.resolutions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users on delete cascade,
  title       text not null,
  category    text not null,
  keystone    text not null,
  cue         text,
  created     date not null default current_date,
  archived    boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists resolutions_user_idx on public.resolutions (user_id);

create table if not exists public.check_ins (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users on delete cascade,
  resolution_id uuid not null references public.resolutions on delete cascade,
  day           date not null,
  created_at    timestamptz not null default now(),
  unique (resolution_id, day)
);
create index if not exists check_ins_user_idx on public.check_ins (user_id);

create table if not exists public.letters (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null unique references auth.users on delete cascade,
  body         text not null,
  sealed_until date,
  created_at   timestamptz not null default now()
);

-- ----- Row Level Security: every user sees only their own rows ----------

alter table public.profiles    enable row level security;
alter table public.resolutions enable row level security;
alter table public.check_ins   enable row level security;
alter table public.letters     enable row level security;

drop policy if exists "own profile"     on public.profiles;
drop policy if exists "own resolutions" on public.resolutions;
drop policy if exists "own check_ins"   on public.check_ins;
drop policy if exists "own letters"     on public.letters;

create policy "own profile"     on public.profiles
  for all using (auth.uid() = id)      with check (auth.uid() = id);
create policy "own resolutions" on public.resolutions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own check_ins"   on public.check_ins
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own letters"     on public.letters
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ----- Auto-create a profile row on signup ------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, plan) values (new.id, 'free')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
