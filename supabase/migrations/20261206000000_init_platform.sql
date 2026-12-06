-- Migration: Initial platform schema, RLS policies, indexes, and automation triggers
-- Follows Supabase Postgres Best Practices

create schema if not exists private;

-- 1. Trigger function for updated_at (immutable search_path)
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. Contents table (articles, guides, courses)
create table if not exists public.contents (
  id bigint generated always as identity primary key,
  type text not null check (type in ('article', 'guide', 'course')),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null,
  description text not null,
  body text not null,
  link text not null default '',
  is_published boolean not null default true,
  published_at date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_contents_type_published
  on public.contents (type, is_published, published_at desc);

drop trigger if exists trg_contents_updated_at on public.contents;
create trigger trg_contents_updated_at
  before update on public.contents
  for each row execute function private.set_updated_at();

alter table public.contents enable row level security;

drop policy if exists "Public can read published contents" on public.contents;
create policy "Public can read published contents"
  on public.contents
  for select
  to anon, authenticated
  using (is_published = true);

-- 3. Leads table (campaign & guide signups)
create table if not exists public.leads (
  id bigint generated always as identity primary key,
  name text not null,
  email text not null,
  role text not null,
  source text not null default 'direct',
  campaign text not null default 'campaign-guide',
  consent boolean not null default false,
  status text not null default 'new' check (status in ('new', 'contacted', 'qualified', 'archived')),
  notes text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_leads_created_at on public.leads (created_at desc);
create index if not exists idx_leads_email on public.leads (email);

alter table public.leads enable row level security;

drop policy if exists "Public can submit consented leads" on public.leads;
create policy "Public can submit consented leads"
  on public.leads
  for insert
  to anon, authenticated
  with check (consent = true and length(trim(name)) >= 2 and length(trim(email)) >= 5);

-- 4. Workshop requests table (institutes & schools)
create table if not exists public.workshop_requests (
  id bigint generated always as identity primary key,
  organization_name text not null,
  teachers_count integer check (teachers_count is null or teachers_count > 0),
  city text not null default '',
  contact_name text not null default '',
  phone text not null default '',
  notes text not null default '',
  channel text not null default 'web',
  status text not null default 'new' check (status in ('new', 'contacted', 'scheduled', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists idx_workshop_requests_status_created
  on public.workshop_requests (status, created_at desc);

alter table public.workshop_requests enable row level security;

drop policy if exists "Public can submit workshop requests" on public.workshop_requests;
create policy "Public can submit workshop requests"
  on public.workshop_requests
  for insert
  to anon, authenticated
  with check (length(trim(organization_name)) >= 2);

-- 5. Course orders table (Tekram Pay & course enrollments)
create table if not exists public.course_orders (
  id bigint generated always as identity primary key,
  merchant_order_id text not null unique,
  course_slug text not null default 'ai-for-teachers',
  amount numeric(10,2) not null default 22.00,
  currency text not null default 'USD',
  customer_name text not null default '',
  customer_email text not null default '',
  customer_phone text not null default '',
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  raw_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_course_orders_status_created
  on public.course_orders (payment_status, created_at desc);

drop trigger if exists trg_course_orders_updated_at on public.course_orders;
create trigger trg_course_orders_updated_at
  before update on public.course_orders
  for each row execute function private.set_updated_at();

alter table public.course_orders enable row level security;

-- 6. Automation events table (central automation & webhook log)
create table if not exists public.automation_events (
  id bigint generated always as identity primary key,
  event_type text not null,
  entity_table text not null,
  entity_id bigint not null,
  payload jsonb not null default '{}'::jsonb,
  webhook_status text not null default 'pending' check (webhook_status in ('pending', 'dispatched', 'skipped', 'failed')),
  webhook_response text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_automation_events_type_created
  on public.automation_events (event_type, created_at desc);

alter table public.automation_events enable row level security;

-- 7. Postgres automation trigger function (logs every new lead, workshop, content, or paid order)
create or replace function private.log_automation_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_event_type text;
begin
  if tg_table_name = 'leads' then
    v_event_type := 'lead.created';
  elsif tg_table_name = 'workshop_requests' then
    v_event_type := 'workshop.requested';
  elsif tg_table_name = 'contents' then
    v_event_type := 'content.published';
  elsif tg_table_name = 'course_orders' then
    if tg_op = 'INSERT' then
      v_event_type := 'order.created';
    elsif new.payment_status = 'paid' and coalesce(old.payment_status, '') <> 'paid' then
      v_event_type := 'order.paid';
    else
      return new;
    end if;
  else
    v_event_type := tg_table_name || '.' || lower(tg_op);
  end if;

  insert into public.automation_events (event_type, entity_table, entity_id, payload)
  values (v_event_type, tg_table_name, new.id, to_jsonb(new));

  return new;
end;
$$;

drop trigger if exists trg_leads_automation on public.leads;
create trigger trg_leads_automation
  after insert on public.leads
  for each row execute function private.log_automation_event();

drop trigger if exists trg_workshop_requests_automation on public.workshop_requests;
create trigger trg_workshop_requests_automation
  after insert on public.workshop_requests
  for each row execute function private.log_automation_event();

drop trigger if exists trg_contents_automation on public.contents;
create trigger trg_contents_automation
  after insert on public.contents
  for each row execute function private.log_automation_event();

drop trigger if exists trg_course_orders_automation on public.course_orders;
create trigger trg_course_orders_automation
  after insert or update on public.course_orders
  for each row execute function private.log_automation_event();

-- Grant Data API table access explicitly (RLS still enforces row-level rules)
grant usage on schema public to anon, authenticated;
grant select on public.contents to anon, authenticated;
grant insert on public.leads, public.workshop_requests to anon, authenticated;
