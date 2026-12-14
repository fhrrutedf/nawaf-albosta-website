-- Pricing Engine (internal, owner-only). Apply in Supabase SQL editor when ready.
-- Until applied, /api/pricing stores state in site_settings (or an unpublished
-- contents fallback) behind the owner session + secret key. These tables are the
-- normalized target schema; RLS is enabled with NO anon/authenticated policies,
-- so only the service/secret key (server-side) can read or write pricing data.

create table if not exists public.pricing_services (
  id text primary key, name text not null, category text not null,
  pricing_method text not null, base_price numeric(14,2), currency text not null default 'USD',
  hours_per_unit numeric(10,2), tiers jsonb not null default '[]'::jsonb,
  custom_fields jsonb not null default '[]'::jsonb, description text not null default '',
  scope text not null default '', deliverables text not null default '',
  is_trial boolean not null default false, is_active boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.pricing_cost_items (
  id text primary key, name text not null, kind text not null default '',
  scope text not null check (scope in ('direct','shared')),
  bearer text not null check (bearer in ('platform','client','reimbursed')),
  period text not null check (period in ('monthly','annual','project','hour')),
  amount numeric(14,2), allocation_pct numeric(6,2) not null default 100,
  is_unknown boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.pricing_addons (
  id text primary key, name text not null, amount numeric(14,2),
  pct numeric(6,2), hours numeric(10,2),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.pricing_currencies (
  code text primary key, name text not null, rate_per_usd numeric(18,6),
  rate_date date, source text not null default 'يدوي', decimals int not null default 2,
  updated_at timestamptz not null default now()
);
create table if not exists public.pricing_settings (
  key text primary key, value jsonb not null, updated_at timestamptz not null default now()
);
create table if not exists public.pricing_quotes (
  id text primary key, number text not null unique, version int not null default 1,
  rules_version int not null default 1,
  status text not null default 'draft' check (status in
    ('draft','review','ready','sent','negotiation','accepted','rejected','expired','project')),
  client jsonb not null default '{}'::jsonb, currency text not null default 'USD',
  fx_rate numeric(18,6), fx_rate_date date,
  lines jsonb not null default '[]'::jsonb, commissions jsonb not null default '[]'::jsonb,
  totals jsonb not null default '{}'::jsonb, actual jsonb not null default '{}'::jsonb,
  rejection_reason text not null default '', valid_until timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists idx_pricing_quotes_status on public.pricing_quotes (status, created_at desc);
create table if not exists public.pricing_payments (
  id bigint generated always as identity primary key,
  quote_id text not null references public.pricing_quotes(id) on delete restrict,
  label text not null, pct numeric(6,2), amount numeric(14,2) not null,
  paid_amount numeric(14,2) not null default 0, due_date date,
  method text not null default '', actual_fees numeric(14,2),
  status text not null default 'مستحقة', notes text not null default '',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.pricing_audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(), actor text not null default 'owner',
  action text not null, state_version int
);
-- No deletes of pricing history: payments/quotes use restrict; app never hard-deletes.

alter table public.pricing_services enable row level security;
alter table public.pricing_cost_items enable row level security;
alter table public.pricing_addons enable row level security;
alter table public.pricing_currencies enable row level security;
alter table public.pricing_settings enable row level security;
alter table public.pricing_quotes enable row level security;
alter table public.pricing_payments enable row level security;
alter table public.pricing_audit_log enable row level security;
-- Intentionally no policies for anon/authenticated: owner-only via secret key.
revoke all on public.pricing_services, public.pricing_cost_items, public.pricing_addons,
  public.pricing_currencies, public.pricing_settings, public.pricing_quotes,
  public.pricing_payments, public.pricing_audit_log from anon, authenticated;
