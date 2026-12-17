-- MBM INTELLECT database foundation
-- Run in Supabase SQL Editor. Client apps must never write ledger balances directly.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  service_code text not null check (service_code in ('BUSINESS_AI','VOICE_AI','COMPLAINT_CONTROL')),
  subject text not null,
  details text not null,
  status text not null default 'new' check (status in ('new','in_review','in_progress','completed','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Immutable financial ledger. Only trusted server-side code using the service role
-- may create entries after verifying a real payment or authorized adjustment.
-- Enforce request-size limits in the database as well as in the browser.
-- NOT VALID preserves any historical rows while enforcing new inserts/updates.
alter table public.service_requests
  drop constraint if exists service_requests_subject_length_check;
alter table public.service_requests
  add constraint service_requests_subject_length_check
  check (char_length(subject) between 1 and 160) not valid;
alter table public.service_requests
  drop constraint if exists service_requests_details_length_check;
alter table public.service_requests
  add constraint service_requests_details_length_check
  check (char_length(details) between 1 and 5000) not valid;

create table if not exists public.ledger_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  amount numeric(18,2) not null check (amount > 0),
  currency char(3) not null check (currency in ('UZS','USD')),
  entry_type text not null check (entry_type in ('credit','debit')),
  status text not null default 'pending' check (status in ('pending','posted','reversed','failed')),
  reference text unique,
  description text,
  created_at timestamptz not null default now()
);

create index if not exists service_requests_user_created_idx on public.service_requests(user_id, created_at desc);
create index if not exists ledger_entries_user_created_idx on public.ledger_entries(user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.service_requests enable row level security;
alter table public.ledger_entries enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile" on public.profiles for select to authenticated using (auth.uid() = id);
drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "Users can view own requests" on public.service_requests;
create policy "Users can view own requests" on public.service_requests for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Users can create own requests" on public.service_requests;
create policy "Users can create own requests" on public.service_requests for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "Users can view own ledger entries" on public.ledger_entries;
create policy "Users can view own ledger entries" on public.ledger_entries for select to authenticated using (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = pg_catalog, public, pg_temp
as $$
begin
  insert into public.profiles(id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- No public policies allow clients to create, edit, or delete ledger entries.
