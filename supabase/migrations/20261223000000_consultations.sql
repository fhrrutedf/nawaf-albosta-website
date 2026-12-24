alter table public.leads alter column email drop not null;
alter table public.leads add column if not exists consultation_identity jsonb;
create unique index if not exists leads_consultation_identity_key
  on public.leads (consultation_identity) where consultation_identity is not null;

alter table public.workshop_requests
  add column if not exists lead_id bigint references public.leads(id) on delete set null,
  add column if not exists consultation jsonb,
  add column if not exists consultation_status text check (consultation_status in
    ('new','review','more_info','qualified','not_now','closed')),
  add column if not exists consultation_history jsonb not null default '[]';
create index if not exists consultation_queue_idx on public.workshop_requests
  (consultation_status, created_at desc, id desc) where consultation is not null;
create index if not exists workshop_contact_idx on public.workshop_requests (lead_id);

create or replace function public.store_consultation_intent(p_key uuid, p_hash text, p_record jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  receipt jsonb;
  contact_id bigint;
  identity_data jsonb;
begin
  receipt := public.store_workshop_intent(p_key,p_hash,p_record);
  if receipt->>'result' <> 'stored' then return receipt; end if;
  identity_data := jsonb_build_array(
    lower(trim(p_record->>'contact_name')), lower(trim(p_record->>'organization_name')),
    lower(trim(p_record->>'country')), lower(trim(coalesce(p_record->>'email',''))),
    translate(regexp_replace(coalesce(p_record->>'phone',''), '[^0-9٠-٩۰-۹]', '', 'g'),
      '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹','01234567890123456789'));
  insert into public.leads(name,email,phone,role,source,campaign,consent,consultation_identity)
  values (p_record->>'contact_name',nullif(lower(trim(p_record->>'email')),''),
    coalesce(p_record->>'phone',''),'consultation','consultation','consultation',true,identity_data)
  on conflict (consultation_identity) where consultation_identity is not null
    do update set consultation_identity = excluded.consultation_identity
  returning id into contact_id;
  update public.workshop_requests
    set lead_id = contact_id, consultation_status = 'new',
        consultation = (p_record->'consultation') || jsonb_build_object('consent_at',now(),'source','/consultation'),
        consultation_history = jsonb_build_array(jsonb_build_object('status','new','at',now(),'note',''))
    where id = (receipt->>'request_id')::bigint;
  return receipt;
end;
$$;

create or replace function public.list_consultations(p_query text, p_status text, p_page integer)
returns jsonb language sql security definer set search_path = '' as $$
  with matches as (
    select w.id,w.lead_id,w.contact_name,w.organization_name,w.country,w.phone,w.email,
      w.notes,w.consultation,w.consultation_status,w.consultation_history,w.created_at,
      w.preferred_contact,w.consent,r.dispatch_state notification
    from public.workshop_requests w
    left join private.workshop_intake_receipts r on r.workshop_id=w.id
    where w.consultation is not null and (p_status='' or w.consultation_status=p_status)
      and (p_query='' or strpos(lower(concat_ws(' ',w.contact_name,w.organization_name,w.email,w.phone,w.notes)),lower(p_query))>0)
  ),
  results as (select * from matches order by created_at desc,id desc limit 20 offset (p_page-1)*20)
  select jsonb_build_object('rows',coalesce((select jsonb_agg(results order by created_at desc,id desc) from results),'[]'),
    'total',(select count(*) from matches));
$$;

create or replace function public.update_consultation(p_id bigint,p_status text,p_note text)
returns boolean language sql security definer set search_path = '' as $$
  with changed as (
    update public.workshop_requests set consultation_status=p_status,
      consultation_history=consultation_history || jsonb_build_array(jsonb_build_object('status',p_status,'at',now(),'note',p_note))
    where id=p_id and consultation is not null returning id
  ) select exists(select 1 from changed);
$$;
revoke all on function public.store_consultation_intent(uuid,text,jsonb),public.list_consultations(text,text,integer),
  public.update_consultation(bigint,text,text) from public,anon,authenticated;
grant execute on function public.store_consultation_intent(uuid,text,jsonb),public.list_consultations(text,text,integer),
  public.update_consultation(bigint,text,text) to service_role;
