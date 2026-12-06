const { createHash, timingSafeEqual } = require('node:crypto');
const { supabaseFetch, getConfig } = require('../lib/supabase');

const digest = value => createHash('sha256').update(value).digest();

function isAuthorized(req) {
  const expected = process.env.CONTENT_EDITOR_PASSWORD;
  if (!expected) return false;
  const auth = req.headers.authorization || '';
  const password = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  return auth.startsWith('Bearer ') && timingSafeEqual(digest(password), digest(expected));
}

function parseBody(body) {
  if (!body) return {};
  if (typeof body === 'string') {
    try { return JSON.parse(body); } catch { return {}; }
  }
  return body;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!isAuthorized(req)) {
    return res.status(401).json({ ok: false, error: 'كلمة المرور غير صحيحة أو غير مفعّلة.' });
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
      const [leadsRes, workshopsRes, ordersRes, eventsRes] = await Promise.all([
        supabaseFetch('leads?select=*&order=created_at.desc&limit=50', { useSecret: true }),
        supabaseFetch('workshop_requests?select=*&order=created_at.desc&limit=50', { useSecret: true }),
        supabaseFetch('course_orders?select=*&order=created_at.desc&limit=50', { useSecret: true }),
        supabaseFetch('automation_events?select=id,event_type,entity_table,entity_id,webhook_status,created_at&order=created_at.desc&limit=30', { useSecret: true })
      ]);
      return res.status(200).json({
        ok: true,
        leads: Array.isArray(leadsRes.data) ? leadsRes.data : [],
        workshops: Array.isArray(workshopsRes.data) ? workshopsRes.data : [],
        orders: Array.isArray(ordersRes.data) ? ordersRes.data : [],
        events: Array.isArray(eventsRes.data) ? eventsRes.data : []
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

  return res.status(405).json({ ok: false });
};
