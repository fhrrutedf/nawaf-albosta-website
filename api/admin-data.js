const { supabaseFetch, getConfig } = require('../lib/supabase');
const { verifySession } = require('../lib/auth');

function parseBody(body) {
  if (!body) return {};
  if (typeof body === 'string') {
    try { return JSON.parse(body); } catch { return {}; }
  }
  return body;
}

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

  if (req.method === 'GET') {
    try {
      const [leadsRes, workshopsRes, ordersRes, eventsRes, settingsRes] = await Promise.all([
        supabaseFetch('leads?select=*&order=created_at.desc&limit=50', { useSecret: true }),
        supabaseFetch('workshop_requests?select=*&order=created_at.desc&limit=50', { useSecret: true }),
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
    const upd = await supabaseFetch(`${table}?id=eq.${Number(id)}`, {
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
    const del = await supabaseFetch(`${table}?id=eq.${Number(id)}`, {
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
