-- MBM INTELLECT paid-platform foundation
-- Run after schema.sql in Supabase SQL Editor.
-- Only trusted server/webhook code may activate subscriptions or mark payments paid.

create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text,
  amount numeric(18,2) not null check (amount >= 0),
  currency char(3) not null default 'UZS' check (currency in ('UZS','USD')),
  billing_period text not null check (billing_period in ('month','year','one_time')),
  features jsonb not null default '[]'::jsonb,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.payment_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  plan_id uuid not null references public.plans(id) on delete restrict,
  provider text not null check (provider in ('click','payme')),
  amount numeric(18,2) not null check (amount > 0),
  currency char(3) not null check (currency in ('UZS','USD')),
  status text not null default 'pending' check (status in ('pending','paid','failed','cancelled','refunded')),
  provider_order_id text unique,
  provider_transaction_id text unique,
  checkout_url text,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  plan_id uuid not null references public.plans(id) on delete restrict,
  payment_order_id uuid unique references public.payment_orders(id) on delete restrict,
  status text not null default 'pending' check (status in ('pending','active','expired','cancelled')),
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at > starts_at)
);

create index if not exists payment_orders_user_created_idx
  on public.payment_orders(user_id, created_at desc);
create index if not exists subscriptions_user_status_idx
  on public.subscriptions(user_id, status, ends_at desc);

alter table public.plans enable row level security;
alter table public.payment_orders enable row level security;
alter table public.subscriptions enable row level security;

drop policy if exists "Anyone can view active plans" on public.plans;
create policy "Anyone can view active plans"
  on public.plans for select to anon, authenticated
  using (is_active = true);

drop policy if exists "Users can view own payment orders" on public.payment_orders;
create policy "Users can view own payment orders"
  on public.payment_orders for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can create own pending payment orders" on public.payment_orders;
create policy "Users can create own pending payment orders"
  on public.payment_orders for insert to authenticated
  with check (auth.uid() = user_id and status = 'pending' and paid_at is null
    and provider_transaction_id is null and checkout_url is null);

drop policy if exists "Users can view own subscriptions" on public.subscriptions;
create policy "Users can view own subscriptions"
  on public.subscriptions for select to authenticated
  using (auth.uid() = user_id);

-- Intentionally no browser policies for changing plan prices, marking orders paid,
-- activating subscriptions, or writing financial ledger entries.
-- Those actions must be performed by a verified server-side payment webhook.


-- Enforce the active plan's authoritative price in the database itself.
-- This prevents a browser client from creating a pending order with a modified amount.
create or replace function public.validate_payment_order()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  selected_plan public.plans%rowtype;
begin
  select * into selected_plan
  from public.plans
  where id = new.plan_id and is_active = true;

  if not found then
    raise exception 'Selected plan is not active or does not exist';
  end if;

  if new.amount <> selected_plan.amount
     or new.currency <> selected_plan.currency then
    raise exception 'Payment amount or currency does not match the active plan';
  end if;

  -- Client-created orders must always start unconfirmed.
  new.status := 'pending';
  new.paid_at := null;
  new.provider_order_id := null;
  new.provider_transaction_id := null;
  new.checkout_url := null;
  return new;
end;
$$;

drop trigger if exists validate_payment_order_before_insert on public.payment_orders;
create trigger validate_payment_order_before_insert
before insert on public.payment_orders
for each row execute function public.validate_payment_order();

revoke all on function public.validate_payment_order() from public;
