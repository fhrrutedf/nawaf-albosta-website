-- Additive rollout. 20261209000000 and 20261209000001 must precede this migration.
-- Keep existing rows, triggers and CRM contract; only service-role RPCs may use intake receipts.
alter table public.workshop_requests add column if not exists subject text;

create table if not exists private.workshop_intake_receipts (
  intent_key uuid primary key,
  payload_hash text not null check (payload_hash ~ '^[0-9a-f]{64}$'),
  workshop_id bigint references public.workshop_requests(id) on delete set null,
  created_at timestamptz not null default now(),
  dispatch_state text not null default 'pending' check (dispatch_state in ('pending','dispatching','ok','partial','failed','skipped')),
  dispatch_changed_at timestamptz not null default now(),
  -- Only aggregate/provider status metadata, never a request body or a secret.
  dispatch_result jsonb not null default '{}'::jsonb
);
alter table private.workshop_intake_receipts enable row level security;
revoke all on private.workshop_intake_receipts from public, anon, authenticated;

create or replace function public.store_workshop_intent(p_key uuid, p_hash text, p_record jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  receipt private.workshop_intake_receipts%rowtype;
  lead_id bigint;
begin
  -- INSERT conflict resolution serializes concurrent callers. Subsequent SELECT in this
  -- volatile PL/pgSQL function sees the committed winner under READ COMMITTED.
  insert into private.workshop_intake_receipts(intent_key, payload_hash)
  values (p_key, p_hash) on conflict (intent_key) do nothing returning * into receipt;
  if found then
    insert into public.workshop_requests (
      organization_name, teachers_count, city, contact_name, service_type, team_size,
      phone, notes, channel, cooperation_type, batch_type, email, country, consent, subject
    ) values (
      p_record->>'organization_name', (p_record->>'teachers_count')::integer,
      p_record->>'city', p_record->>'contact_name', p_record->>'service_type', p_record->>'team_size',
      p_record->>'phone', p_record->>'notes', p_record->>'channel', p_record->>'cooperation_type',
      p_record->>'batch_type', p_record->>'email', p_record->>'country',
      (p_record->>'consent')::boolean, p_record->>'subject'
    ) returning id into lead_id;
    update private.workshop_intake_receipts set workshop_id = lead_id where intent_key = p_key;
    return jsonb_build_object('result','stored','request_id',lead_id::text,'dispatch_state','pending');
  end if;
  select * into strict receipt from private.workshop_intake_receipts where intent_key = p_key;
  if receipt.payload_hash <> p_hash or receipt.workshop_id is null then
    return jsonb_build_object('result','conflict');
  end if;
  return jsonb_build_object('result','replayed','request_id',receipt.workshop_id::text,'dispatch_state',receipt.dispatch_state);
end;
$$;

create or replace function public.claim_workshop_notification(p_key uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare lead_id bigint;
begin
  update private.workshop_intake_receipts set dispatch_state = 'dispatching', dispatch_changed_at = now()
    where intent_key = p_key and workshop_id is not null and dispatch_state = 'pending'
    returning workshop_id into lead_id;
  if not found then return false; end if;
  update public.automation_events set webhook_response = 'dispatching: delivery unconfirmed; reconcile before retry'
    where entity_table = 'workshop_requests' and entity_id = lead_id and event_type = 'workshop.requested';
  return true;
end;
$$;

create or replace function public.finish_workshop_notification(p_key uuid, p_result jsonb)
returns boolean language plpgsql security definer set search_path = '' as $$
declare lead_id bigint; outcome text := p_result->>'status';
begin
  if outcome is null or outcome not in ('ok','partial','failed','skipped') then return false; end if;
  update private.workshop_intake_receipts
    set dispatch_state = outcome, dispatch_result = p_result, dispatch_changed_at = now()
    where intent_key = p_key and dispatch_state = 'dispatching'
    returning workshop_id into lead_id;
  if not found then return false; end if;
  update public.automation_events
    set webhook_status = case when outcome in ('ok','partial') then 'dispatched' else outcome end,
        webhook_response = left(coalesce(p_result->>'summary',''),500)
    where entity_table = 'workshop_requests' and entity_id = lead_id and event_type = 'workshop.requested';
  return true;
end;
$$;
revoke all on function public.store_workshop_intent(uuid,text,jsonb) from public, anon, authenticated;
revoke all on function public.claim_workshop_notification(uuid) from public, anon, authenticated;
revoke all on function public.finish_workshop_notification(uuid,jsonb) from public, anon, authenticated;
grant execute on function public.store_workshop_intent(uuid,text,jsonb) to service_role;
grant execute on function public.claim_workshop_notification(uuid) to service_role;
grant execute on function public.finish_workshop_notification(uuid,jsonb) to service_role;
