-- Institutes form (playbook rework 2026-12-09): the form now sends batch_type
-- (دفعة داخلية / دفعة خارجية / دفعة مختلطة) instead of cooperation_type.
-- PENDING — apply to live Supabase (SQL Editor) BEFORE publishing the new
-- /institutes page, so the CRM shows the batch type as a separate field.
-- If this migration is not applied, api/workshop-request.js falls back to
-- saving with the legacy columns (batch type appended to notes), so no
-- request is lost — but the column should still be applied.
alter table public.workshop_requests
  add column if not exists batch_type text not null default '';
