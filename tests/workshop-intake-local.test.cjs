/* NODE_PATH=/path/to/isolated/node_modules node --test tests/workshop-intake-local.test.cjs
   Optional dev install (not a production dependency): @electric-sql/pglite@0.3.15.
   All fetch calls not explicitly mocked are rejected. No production connection names used. */
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const http = require('node:http');
const { test } = require('node:test');
const { randomUUID } = require('node:crypto');
async function openFixture() {
  const localSocket = process.env.WORKSHOP_TEST_PG_SOCKET;
  const localPassword = process.env.WORKSHOP_TEST_PG_LOCAL_PASSWORD;
  const localPort = Number(process.env.WORKSHOP_TEST_PG_LOCAL_PORT);
  if (localSocket || localPassword) {
    // Refuse TCP, production DSNs and arbitrary locations: this mode only
    // opens the self-contained Unix-socket cluster prepared by the test runner.
    if (localSocket && !/^\/tmp\/manasa-pg-[a-zA-Z0-9._-]+\/socket$/.test(localSocket)) throw new Error('Invalid local fixture socket');
    if (!localSocket && (!/^[a-f0-9]{64}$/.test(localPassword) || !Number.isInteger(localPort) || localPort < 49152 || localPort > 65535)) throw new Error('Invalid local fixture settings');
    const { Pool } = require('pg');
    const pool = new Pool({ host: localSocket || '127.0.0.1', port: localSocket ? 55681 : localPort, database: 'postgres', user: 'fixture_owner', password: localSocket ? '' : localPassword });
    return {
      engine: 'native PostgreSQL (separate pooled connections)',
      query: (sql, params) => pool.query(sql, params),
      exec: sql => pool.query(sql),
      close: () => pool.end(),
      queryAs: async (role, sql, params) => {
        if (!['anon','authenticated','service_role'].includes(role)) throw new Error('Unexpected fixture role');
        const client = await pool.connect();
        try { await client.query('set role ' + role); return await client.query(sql, params); }
        finally { await client.query('reset role'); client.release(); }
      }
    };
  }
  const { PGlite } = require('@electric-sql/pglite');
  const db = new PGlite();
  db.engine = 'PostgreSQL WASM (single database connection)';
  db.queryAs = async (role, sql, params) => {
    if (!['anon','authenticated','service_role'].includes(role)) throw new Error('Unexpected fixture role');
    await db.exec('set role ' + role);
    try { return await db.query(sql, params); } finally { await db.exec('reset role'); }
  };
  return db;
}

test('isolated workshop route, Postgres migrations and provider fixtures', async t => {
  const db = await openFixture();
  t.diagnostic(db.engine);
  await t.after(() => db.close());
  await db.exec(`create role anon;
    create role authenticated;
    create role service_role;
    grant usage on schema public to anon,authenticated,service_role;
    alter default privileges in schema public grant select,insert,update,delete on tables to anon,authenticated,service_role;`);
  const dir = new URL('../supabase/migrations/', 'file://' + __filename);
  const files = (await fs.readdir(dir)).sort();
  for (const file of files.slice(0, -1)) await db.exec(await fs.readFile(new URL(file, dir), 'utf8'));
  const { rows: [{ id: legacyId }] } = await db.query("insert into public.workshop_requests(organization_name,city,notes) values ('Legacy','استفسار عام','نص سابق | نوع الدفعة: دفعة خارجية') returning id");
  await db.exec(await fs.readFile(new URL(files.at(-1), dir), 'utf8'));
  // Reapplying the intake migration must not destroy rows or tables.
  await db.exec(await fs.readFile(new URL(files.at(-1), dir), 'utf8'));
  const { rows: [legacy] } = await db.query('select * from public.workshop_requests where id=$1', [legacyId]);
  assert.equal(legacy.organization_name, 'Legacy');
  assert.equal(legacy.subject, null);
  assert.equal(legacy.notes, 'نص سابق | نوع الدفعة: دفعة خارجية');
  await t.test('RPCs are not executable by anon/authenticated; private table not accessible', async () => {
    const { rows } = await db.query(`select
      has_function_privilege('anon','public.store_workshop_intent(uuid,text,jsonb)','execute') as a_submit,
      has_function_privilege('authenticated','public.claim_workshop_notification(uuid)','execute') as a_claim,
      has_function_privilege('anon','public.finish_workshop_notification(uuid,jsonb)','execute') as a_finish,
      has_function_privilege('service_role','public.store_workshop_intent(uuid,text,jsonb)','execute') as s_submit,
      has_table_privilege('anon','private.workshop_intake_receipts','select') as a_select,
      has_table_privilege('authenticated','private.workshop_intake_receipts','insert') as a_insert,
      has_table_privilege('anon','public.workshop_requests','insert') as a_legacy_bypass,
      (select relrowsecurity from pg_class where oid='private.workshop_intake_receipts'::regclass) as rls`);
    assert.deepEqual(rows[0], { a_submit:false, a_claim:false, a_finish:false, s_submit:true, a_select:false, a_insert:false, a_legacy_bypass:false, rls:true });
    const { rows: [r] } = await db.queryAs('service_role', 'select public.claim_workshop_notification($1::uuid) result', [randomUUID()]);
    assert.equal(r.result, false);
  });

  Object.assign(process.env, {
    SUPABASE_URL: 'http://fixture.invalid', SUPABASE_SECRET_KEY: 'mock-db-only',
    TELEGRAM_BOT_TOKEN: 'mock-telegram-only', TELEGRAM_CHAT_ID: 'not-an-actual-chat',
    OWNER_EMAIL: 'owner@example.test', RESEND_API_KEY: 'mock-email-only'
  });
  for (const key of ['AUTOMATION_WEBHOOK_URL','AUTOMATION_WEBHOOK_TOKEN','SMTP_HOST','SMTP_USER','SMTP_PASS']) delete process.env[key];
  const nativeFetch = global.fetch;
  const calls = [];
  let mode = '';
  let failProvider = false;
  let delayProvider = false;
  const json = (v, status=200) => Response.json(v, { status });
  global.fetch = async (target, init) => {
    const url = new URL(target);
    if (url.hostname === '127.0.0.1') return nativeFetch(target, init);
    const data = init?.body ? JSON.parse(init.body) : null;
    if (url.hostname === 'api.telegram.org' || url.hostname === 'api.resend.com') {
      calls.push({ provider:url.hostname, body:data, key:init.headers['Idempotency-Key'] });
      if (delayProvider) await new Promise(r=>setTimeout(r, 80));
      return json({}, failProvider ? 503 : 200);
    }
    assert.equal(url.hostname, 'fixture.invalid', 'test prevents real external connections');
    if (url.pathname === '/rest/v1/rpc/consume_request_limit') {
      const { rows:[r] } = await db.query('select public.consume_request_limit($1,$2,$3) result', [data.bucket_key,data.window_seconds,data.max_hits]);
      return json(r.result);
    }
    if (url.pathname === '/rest/v1/rpc/store_consultation_intent') {
      const { rows:[r] } = await db.queryAs('service_role',
        'select public.store_consultation_intent($1::uuid,$2,$3::jsonb) result',
        [data.p_key,data.p_hash,JSON.stringify(data.p_record)]);
      return json(r.result);
    }
    if (url.pathname === '/rest/v1/rpc/store_workshop_intent') {
      if (mode === 'storage-reject') return json({ code:'PGRST202' }, 503);
      const { rows:[r] } = await db.query('select public.store_workshop_intent($1::uuid,$2,$3::jsonb) result',[data.p_key,data.p_hash,JSON.stringify(data.p_record)]);
      if (mode === 'storage-response-lost') { mode=''; throw new Error('test response lost after commit'); }
      return json(r.result);
    }
    if (url.pathname === '/rest/v1/rpc/claim_workshop_notification') {
      if (mode === 'claim-disconnected') throw new Error('test claim failure before storage');
      const { rows:[r] } = await db.query('select public.claim_workshop_notification($1::uuid) result',[data.p_key]);
      if (mode === 'claim-response-lost') { mode=''; throw new Error('test response lost after claim'); }
      return json(r.result);
    }
    if (url.pathname === '/rest/v1/rpc/finish_workshop_notification') {
      const { rows:[r] } = await db.query('select public.finish_workshop_notification($1::uuid,$2::jsonb) result',[data.p_key,JSON.stringify(data.p_result)]);
      return json(r.result);
    }
    if (url.pathname === '/rest/v1/automation_events' && init.method === 'PATCH') {
      const vals = ['entity_table','entity_id','event_type'].map(k=>url.searchParams.get(k).slice(3));
      const { rows } = await db.query('update public.automation_events set webhook_status=$4,webhook_response=$5 where entity_table=$1 and entity_id=$2 and event_type=$3 returning id',[...vals,data.webhook_status,data.webhook_response]);
      return json(rows);
    }
    throw new Error('Unexpected mocked route: ' + url.pathname);
  };
  t.after(() => { global.fetch = nativeFetch; });
  const handler = require('../api/workshop-request');
  const server = http.createServer(async (req,res) => {
    const parts = [];
    for await (const part of req) parts.push(part);
    req.body = Buffer.concat(parts).toString();
    res.status = num => { res.statusCode=num; return res; };
    res.json = body => { res.setHeader('content-type','application/json'); res.end(JSON.stringify(body)); };
    await handler(req,res);
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  t.after(() => new Promise(r=>server.close(r)));
  const base = `http://127.0.0.1:${server.address().port}/api/workshop-request`;
  let requestIpCounter = 1;
  async function send(data,key=randomUUID(),ip='mock-'+requestIpCounter++) {
    const r=await nativeFetch(base, { method:'POST', headers: { 'Content-Type':'application/json','x-vercel-forwarded-for':ip, ...(key ? { 'Idempotency-Key':key } : {}) }, body:JSON.stringify(data) });
    return { status:r.status, body:await r.json() };
  }
  const fixture = { organization_name:'معهد وهمي', contact_name:'موظف اختبار', service_type:'الذكاء الاصطناعي للمعلمين', email:'lead@example.test', consent:true };
  // The API appends the optional marketing preference to the original notes.
  const storedNotes = text => text + '\n— تفاصيل إضافية —\nموافقة تسويقية اختيارية: لا';
  async function rows(filter) {
    return (await db.query('select * from public.workshop_requests where notes=$1',[storedNotes(filter)])).rows;
  }
  await t.test('companies request: service, consent, preferred channel, storage and RLS', async () => {
    const request = {...fixture, organization_name:'Synthetic B2B', source_page:'/companies',
      service_type:'الحل المتكامل: بناء النظام وتدريب الفريق', country:'سوريا', preferred_contact:'email'};
    for (const changes of [{contact_name:''},{country:''},{consent:false},{service_type:''},
      {service_type:'تدريب معلمين'},{preferred_contact:''},{preferred_contact:'whatsapp'},
      {email:'invalid'},{website:'bot'}]) {
      assert.equal((await send({...request,...changes})).status,400, JSON.stringify(changes));
    }
    const sql = "select service_type from public.workshop_requests where organization_name='Synthetic B2B'";
    assert.equal((await db.query(sql)).rows.length,0);
    assert.equal((await send(request)).status,200);
    assert.deepEqual((await db.query(sql)).rows,[{service_type:request.service_type}]);
    const policies = await db.query("select relrowsecurity from pg_class where oid='public.workshop_requests'::regclass");
    assert.equal(policies.rows[0].relrowsecurity,true);
    for (const role of ['anon','authenticated']) {
      assert.equal((await db.queryAs(role,sql)).rows.length,0);
      await assert.rejects(db.queryAs(role,"insert into public.workshop_requests(organization_name) values ('Denied')"),{code:'42501'});
      await assert.rejects(db.queryAs(role,'select * from private.workshop_intake_receipts'),{code:'42501'});
      await assert.rejects(db.queryAs(role,'select public.claim_workshop_notification($1::uuid)',[randomUUID()]),{code:'42501'});
    }
  });
  await t.test('consultation: phone-only, concurrent retries, contact links, permissions and administration', async () => {
    const input = {
      consultation_service:'automation', service_context:'Synthetic process', technical:'لا أعرف',
      contact_name:'Synthetic Contact', organization_name:'Synthetic Organization', country:'سوريا',
      preferred_contact:'whatsapp', phone:'+963900000001', consent:true, marketing_consent:false,
      notes:'Synthetic intake test'
    };
    for (const invalid of [{consultation_service:'invalid'},{phone:''},{country:''},{consent:false},{service_context:''},{website:'bot'}]) {
      assert.equal((await send({...input,...invalid})).status,400);
    }
    const key=randomUUID();
    const before=calls.length;
    const copies=await Promise.all([send(input,key),send(input,key)]);
    assert.ok(copies.every(x=>x.status===200));
    assert.equal(copies[0].body.request_id,copies[1].body.request_id);
    assert.equal((await send({...input,budget:'different'},key)).status,409);
    const other=await Promise.all([send({...input,notes:'Another valid request'}),send({...input,notes:'Concurrent valid request'})]);
    assert.ok(other.every(x=>x.status===200));
    assert.equal((await send({...input,contact_name:'Different contact'})).status,200);
    assert.equal(calls.length,before);
    const query="select id,lead_id from public.workshop_requests where consultation is not null order by id";
    const requests=(await db.query(query)).rows;
    assert.equal(requests.length,4);
    assert.equal(new Set(requests.slice(0,3).map(x=>x.lead_id)).size,1);
    assert.notEqual(requests[0].lead_id,requests[3].lead_id);
    assert.equal((await db.query('select email from public.leads where id=$1',[requests[0].lead_id])).rows[0].email,null);
    for(const role of ['anon','authenticated']) {
      assert.equal((await db.queryAs(role,query)).rows.length,0);
      assert.equal((await db.queryAs(role,"select id from public.leads where campaign='consultation'")).rows.length,0);
      await assert.rejects(db.queryAs(role,"select public.list_consultations('','',1)"),{code:'42501'});
      await assert.rejects(db.queryAs(role,"select public.update_consultation(1,'closed','')"),{code:'42501'});
      await assert.rejects(db.queryAs(role,"select public.store_consultation_intent($1,'hash','{}')",[randomUUID()]),{code:'42501'});
    }
    const id=requests[0].id;
    assert.equal((await db.queryAs('service_role',"select public.update_consultation($1,'review','Fixture note') updated",[id])).rows[0].updated,true);
    const list=(await db.queryAs('service_role',"select public.list_consultations('synthetic','review',1) result")).rows[0].result;
    assert.equal(list.total,1);
    assert.equal(list.rows[0].notification,'skipped');
    assert.equal(list.rows[0].consultation_history.at(-1).note,'Fixture note');
    assert.equal((await db.queryAs('service_role',"select public.list_consultations('','',2) result")).rows[0].result.rows.length,0);
  });
  await t.test('phone OR email; no default batch/city/country; validation, honeypot, rate-limit', async () => {
    assert.equal((await send({...fixture,contact_name:''})).status,400);
    assert.equal((await send({...fixture,email:'wrong'})).status,400);
    assert.equal((await send({...fixture,batch_type:'غير معروف'})).status,400);
    assert.equal((await send({...fixture,consent:false})).status,400);
    assert.equal((await send({...fixture,email:''})).status,400);
    assert.equal((await send({...fixture,website:'trap'})).status,400);
    assert.equal((await send({...fixture,teachers_count:'15 people'})).status,400);
    assert.equal((await send(fixture,'')).status,400);
    const arPhone = await send({...fixture,email:'',phone:'+٩٦٦ ٥٥٥ ٠٠٠ ٠٠٠',notes:'phone-or-email'});
    assert.equal(arPhone.status,200);
    const [stored] = await rows('phone-or-email');
    assert.equal(stored.batch_type,'');
    assert.equal(stored.city,'');
    assert.equal(stored.country,'');
    assert.equal(stored.service_type,fixture.service_type);
    for(let i=0;i<8;i++) assert.equal((await send({...fixture, notes:'rate'},randomUUID(),'mock-rate')).status,200);
    assert.equal((await send({...fixture, notes:'rate'},randomUUID(),'mock-rate')).status,429);
    assert.equal((await rows('rate')).length,8);
  });
  await t.test('concurrent retries store and notify exactly once; conflicting payload rejected', async () => {
    const key=randomUUID();
    const before=calls.length;
    const data={...fixture,batch_type:'دفعة خارجية',notes:'concurrency'};
    delayProvider=true;
    const replies=await Promise.all(Array.from({length:6},()=>send(data,key)));
    delayProvider=false;
    assert.ok(replies.every(x=>x.status===200 && x.body.ok));
    assert.equal(new Set(replies.map(x=>x.body.request_id)).size,1);
    assert.equal(replies.filter(x=>x.body.replayed===false).length,1);
    assert.equal((await rows('concurrency')).length,1);
    assert.equal(calls.length-before,2);
    assert.equal((await send({...data,notes:'mutated'},key)).status,409);
    assert.equal((await rows('mutated')).length,0);
    const newIntent=await send(data);
    assert.equal(newIntent.status,200);
    assert.notEqual(newIntent.body.request_id,replies[0].body.request_id);
    assert.equal((await rows('concurrency')).length,2);
  });
  await t.test('storage reject is visible, and uncertain response retries the committed row', async () => {
    const before=calls.length; const key=randomUUID();
    mode='storage-reject';
    const failure=await send({...fixture,notes:'storage'},key);
    assert.equal(failure.status,503); assert.equal(failure.body.ok,false); assert.equal(failure.body.retryable,true);
    assert.equal(calls.length,before);
    assert.equal((await rows('storage')).length,0);
    mode='storage-response-lost';
    const lost=await send({...fixture,notes:'storage'},key);
    assert.equal(lost.status,503);
    assert.equal(calls.length,before);
    assert.equal((await rows('storage')).length,1);
    const recovered=await send({...fixture,notes:'storage'},key);
    assert.equal(recovered.status,200); assert.equal(recovered.body.replayed,true);
    assert.equal((await rows('storage')).length,1);
    assert.equal(calls.length,before+2);
  });
  await t.test('database failure rolls back the durable receipt together with the lead', async () => {
    const key=randomUUID();
    const before=(await db.query('select count(*) n from private.workshop_intake_receipts')).rows[0].n;
    await assert.rejects(db.query('select public.store_workshop_intent($1::uuid,$2,$3::jsonb) result',[key,'a'.repeat(64),JSON.stringify({organization_name:'Invalid fixture',teachers_count:-1})]));
    assert.equal((await db.query('select count(*) n from private.workshop_intake_receipts')).rows[0].n,before);
    assert.equal((await db.query("select id from public.workshop_requests where organization_name='Invalid fixture'")).rows.length,0);
    const saved=await send({...fixture,notes:'after-atomic-rollback'},key);
    assert.equal(saved.status,200);
    assert.equal((await rows('after-atomic-rollback')).length,1);
  });
  await t.test('all provider failures retain request and are logged, no automatic re-send', async () => {
    const before=calls.length; const key=randomUUID();
    const data={...fixture,service_type:'جلسة استشارية مجانية للشركات',batch_type:'',country:'سوريا',consent:true,notes:'outage'};
    assert.equal((await send({...data,consent:false})).status,400);
    failProvider=true;
    const good=await send(data,key);
    failProvider=false;
    assert.equal(good.status,200); assert.equal(good.body.ok,true); assert.equal(good.body.notification.status,'failed');
    assert.equal((await rows('outage')).length,1);
    assert.equal((await rows('outage'))[0].service_type,data.service_type);
    const { rows: [event] } = await db.query('select webhook_status,webhook_response from public.automation_events where entity_id=$1',[good.body.request_id]);
    assert.equal(event.webhook_status,'failed'); assert.match(event.webhook_response,/telegram:http_503/); assert.match(event.webhook_response,/owner_email:resend:http_503/);
    const x=await send(data,key);
    assert.equal(x.body.request_id,good.body.request_id); assert.equal(x.body.notification.status,'failed');
    assert.equal(calls.length,before+2);
    assert.equal(calls.at(-1).key,`manasa-workshop-${good.body.request_id}-owner`);
  });
  await t.test('a confirmed pending notification can recover; ambiguous claim never duplicates external delivery', async () => {
    const before=calls.length; const data={...fixture,notes:'claim'}; const key=randomUUID();
    mode='claim-disconnected';
    const a=await send(data,key);
    assert.equal(a.body.notification.status,'pending');
    mode='';
    assert.equal((await send(data,key)).body.notification.status,'ok');
    assert.equal(calls.length,before+2);
    const other=randomUUID();
    mode='claim-response-lost';
    assert.equal((await send(data,other)).body.notification.status,'pending');
    const unresolved=await send(data,other);
    assert.equal(unresolved.body.notification.status,'dispatching');
    const { rows:[event] }=await db.query('select webhook_status,webhook_response from public.automation_events where entity_id=$1',[unresolved.body.request_id]);
    assert.equal(event.webhook_status,'pending');
    assert.match(event.webhook_response,/reconcile before retry/);
    assert.equal(calls.length,before+2);
  });
  await t.test('legacy admin classification and dedicated subject keep notes and city distinct', async () => {
    const response=await send({organization_name:'شخص اختبار',contact_name:'شخص اختبار',phone:'0991234567',subject:'استفسار عام',notes:'الدولة: مجرد نص من المستخدم'});
    assert.equal(response.status,200);
    const { rows: [row] }=await db.query('select * from public.workshop_requests where id=$1',[response.body.request_id]);
    assert.equal(row.city,''); assert.equal(row.subject,'استفسار عام'); assert.equal(row.service_type,'تواصل عام');
    assert.equal(row.notes,storedNotes('الدولة: مجرد نص من المستخدم'));
    const src = await fs.readFile(new URL('../admin/admin.js','file://'+__filename),'utf8');
    const helpers = src.split('— BEGIN */')[1].split('/* CRM field helpers — END */')[0];
    const vm = require('node:vm');
    const { batchTypeOf, requestLabelOf, realCityOf, countryOf } = vm.runInNewContext(helpers+'\n({batchTypeOf,requestLabelOf,realCityOf,countryOf})');
    assert.equal(requestLabelOf(row),'استفسار عام'); assert.equal(countryOf(row),'');
    assert.equal(batchTypeOf(legacy),'دفعة خارجية'); assert.equal(realCityOf(legacy),'');
    assert.equal(requestLabelOf({ subject:'',service_type:'جلسة استشارية مجانية للشركات' }),'جلسة استشارية مجانية للشركات');
  });
});
