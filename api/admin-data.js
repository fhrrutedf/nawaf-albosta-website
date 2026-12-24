const { supabaseFetch, getConfig } = require('../lib/supabase');
const { verifySession } = require('../lib/auth');

function parseBody(body) {
  if (!body) return {};
  if (typeof body === 'string') {
    try { return JSON.parse(body); } catch { return {}; }
  }
  return body;
}

const legacyScope = {
  leads: '&consultation_identity=is.null',
  workshop_requests: '&consultation=is.null',
  course_orders: ''
};

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  if (!verifySession(req)) {
    return res.status(401).json({ ok: false, error: 'غير مصرح. يرجى تسجيل الدخول.' });
  }
  if (!getConfig(true).hasSecret) {
    return res.status(503).json({
      ok: false,
      needsSecretKey: true,
      error: 'أضف SUPABASE_SECRET_KEY في إعدادات Vercel لعرض وإدارة الطلبات الحية.'
    });
  }

  if (req.query?.view === 'consultations') {
    const states = ['new', 'review', 'more_info', 'qualified', 'not_now', 'closed'];
    let name, body;
    if (req.method === 'GET') {
      const { q = '', status = '', page = '1' } = req.query;
      if (typeof q !== 'string' || q.length > 100 || (status && !states.includes(status)) ||
          typeof page !== 'string' || !/^\d{1,5}$/.test(page) || +page < 1) {
        return res.status(400).json({ ok:false, error:'مرشح غير صالح.' });
      }
      name = 'list_consultations';
      body = { p_query:q.trim(), p_status:status, p_page:+page };
    } else if (req.method === 'PATCH') {
      const { id, status, note = '' } = parseBody(req.body) || {};
      if (!/^[1-9]\d{0,14}$/.test(String(id)) || !states.includes(status) || typeof note !== 'string' || note.length > 1000) {
        return res.status(400).json({ ok:false,error:'بيانات تحديث غير صالحة.' });
      }
      name = 'update_consultation';
      body = { p_id:id,p_status:status,p_note:note.trim() };
    } else return res.status(405).json({ok:false});
    try {
      const result = await supabaseFetch('rpc/' + name, {method:'POST',useSecret:true,body});
      if (!result.ok) throw new Error('RPC failed');
      if (result.data === false) return res.status(404).json({ok:false,error:'الطلب غير موجود.'});
      return res.status(200).json({ok:true,...(name === 'list_consultations' ? result.data : {})});
    } catch { return res.status(502).json({ok:false,error:'تعذّر الاتصال بقاعدة الطلبات.'}); }
  }

  if (req.method === 'GET') {
    try {
      const [leadsRes, workshopsRes, ordersRes, eventsRes, settingsRes] = await Promise.all([
        supabaseFetch('leads?select=*&consultation_identity=is.null&order=created_at.desc&limit=50', { useSecret: true }),
        supabaseFetch('workshop_requests?select=*&consultation=is.null&order=created_at.desc&limit=50', { useSecret: true }),
        supabaseFetch('course_orders?select=*&order=created_at.desc&limit=50', { useSecret: true }),
        // webhook_response is selected so the admin events tab can show the
        // per-channel detail (a 'dispatched' row may still hide a partial
        // failure, e.g. telegram:ok | owner_email:smtp:error).
        supabaseFetch('automation_events?select=id,event_type,entity_table,entity_id,webhook_status,webhook_response,created_at&order=created_at.desc&limit=30', { useSecret: true }),
        supabaseFetch('site_settings?select=value&key=eq.b2b_config', { useSecret: true })
      ]);
      const b2bConfig = Array.isArray(settingsRes.data) && settingsRes.data[0]?.value ? settingsRes.data[0].value : {};
      return res.status(200).json({
        ok: true,
        leads: Array.isArray(leadsRes.data) ? leadsRes.data : [],
        workshops: Array.isArray(workshopsRes.data) ? workshopsRes.data : [],
        orders: Array.isArray(ordersRes.data) ? ordersRes.data : [],
        events: Array.isArray(eventsRes.data) ? eventsRes.data : [],
        b2b_config: b2bConfig
      });
    } catch {
      return res.status(502).json({ ok: false, error: 'تعذّر جلب البيانات من Supabase.' });
    }
  }

  if (req.method === 'PATCH') {
    const { table, id, status } = parseBody(req.body);
    const allowed = {
      leads: ['new', 'contacted', 'qualified', 'archived'],
      workshop_requests: ['new', 'contacted', 'scheduled', 'completed', 'cancelled']
    };
    if (!allowed[table] || !Number.isInteger(Number(id)) || !allowed[table].includes(status)) {
      return res.status(400).json({ ok: false, error: 'بيانات التحديث غير صالحة.' });
    }
    const upd = await supabaseFetch(`${table}?id=eq.${Number(id)}${legacyScope[table]}`, {
      method: 'PATCH',
      useSecret: true,
      body: { status }
    });
    if (!upd.ok) return res.status(502).json({ ok: false, error: 'تعذّر تحديث الحالة.' });
    return res.status(200).json({ ok: true });
  }

  if (req.method === 'DELETE') {
    const { table, id } = parseBody(req.body);
    const allowed = ['leads', 'workshop_requests', 'course_orders'];
    if (!allowed.includes(table) || !Number.isInteger(Number(id))) {
      return res.status(400).json({ ok: false, error: 'بيانات الحذف غير صالحة.' });
    }
    const del = await supabaseFetch(`${table}?id=eq.${Number(id)}${legacyScope[table]}`, {
      method: 'DELETE',
      useSecret: true
    });
    if (!del.ok) return res.status(502).json({ ok: false, error: 'تعذّر حذف السجل.' });
    return res.status(200).json({ ok: true });
  }

  if (req.method === 'PUT') {
    const { institutes_pdf_url = '', case_studies = [] } = parseBody(req.body);
    const cleanStudies = Array.isArray(case_studies)
      ? case_studies.filter(c => c && c.title && c.before && c.after).slice(0, 12).map(c => ({
          title: String(c.title).trim().slice(0, 180),
          before: String(c.before).trim().slice(0, 500),
          after: String(c.after).trim().slice(0, 500)
        }))
      : [];
    const value = {
      institutes_pdf_url: String(institutes_pdf_url).trim().slice(0, 1000),
      case_studies: cleanStudies
    };
    const save = await supabaseFetch('site_settings?on_conflict=key', {
      method: 'POST',
      useSecret: true,
      headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
      body: { key: 'b2b_config', value, updated_at: new Date().toISOString() }
    });
    if (!save.ok) return res.status(502).json({ ok: false, error: 'تعذّر حفظ إعدادات B2B.' });
    return res.status(200).json({ ok: true, b2b_config: value });
  }

  return res.status(405).json({ ok: false });
};
