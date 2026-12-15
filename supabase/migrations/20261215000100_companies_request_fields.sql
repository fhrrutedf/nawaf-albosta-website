-- Companies page request fields (2026-12-15): preferred contact method and
-- optional company details from /companies. Additive and idempotent.
-- Until this is applied to live Supabase, api/workshop-request.js appends
-- these values to notes, so no request data is lost; the RPC below then
-- also stores them in dedicated columns for the CRM.
alter table public.workshop_requests
  add column if not exists preferred_contact text not null default '',
  add column if not exists employees text not null default '',
  add column if not exists department text not null default '',
  add column if not exists sector text not null default '',
  add column if not exists preferred_time text not null default '',
  add column if not exists systems text not null default '';

create or replace function public.store_workshop_intent(p_key uuid, p_hash text, p_record jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  receipt private.workshop_intake_receipts%rowtype;
  lead_id bigint;
begin
  insert into private.workshop_intake_receipts(intent_key, payload_hash)
  values (p_key, p_hash) on conflict (intent_key) do nothing returning * into receipt;
  if found then
    insert into public.workshop_requests (
      organization_name, teachers_count, city, contact_name, service_type, team_size,
      phone, notes, channel, cooperation_type, batch_type, email, country, consent, subject,
      preferred_contact, employees, department, sector, preferred_time, systems
    ) values (
      p_record->>'organization_name', (p_record->>'teachers_count')::integer,
      p_record->>'city', p_record->>'contact_name', p_record->>'service_type', p_record->>'team_size',
      p_record->>'phone', p_record->>'notes', p_record->>'channel', p_record->>'cooperation_type',
      p_record->>'batch_type', p_record->>'email', p_record->>'country',
      (p_record->>'consent')::boolean, p_record->>'subject',
      coalesce(p_record->>'preferred_contact', ''), coalesce(p_record->>'employees', ''),
      coalesce(p_record->>'department', ''), coalesce(p_record->>'sector', ''),
      coalesce(p_record->>'preferred_time', ''), coalesce(p_record->>'systems', '')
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
revoke all on function public.store_workshop_intent(uuid,text,jsonb) from public, anon, authenticated;
grant execute on function public.store_workshop_intent(uuid,text,jsonb) to service_role;
