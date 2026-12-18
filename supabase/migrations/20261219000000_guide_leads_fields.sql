-- Guide landing leads: WhatsApp + most-repeated-task as real columns.
-- Until applied, api/campaign-lead.js falls back to legacy columns and
-- keeps both values in notes, so no lead data is lost either way.
alter table public.leads add column if not exists phone text not null default '';
alter table public.leads add column if not exists task text not null default '';
alter table public.leads alter column email drop not null;
create index if not exists idx_leads_campaign on public.leads (campaign, created_at desc);
