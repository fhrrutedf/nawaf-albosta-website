-- Institutes cooperation form (2026-12-09 rework): the form now sends two
-- selects — cooperation_type (3 cooperation models) and service_type (the
-- requested program, 6 values) — plus email, country, and a consent flag.
-- Apply to live Supabase BEFORE publishing the new /institutes page.
-- If this migration is not applied, api/workshop-request.js falls back to
-- saving with the legacy columns (new values appended to notes), so no
-- request is lost — but the columns should still be applied so the CRM
-- shows cooperation type / email / country as separate fields.
alter table public.workshop_requests
  add column if not exists cooperation_type text not null default '',
  add column if not exists email text not null default '',
  add column if not exists country text not null default '',
  add column if not exists consent boolean not null default false;
