const { createHash, timingSafeEqual } = require('node:crypto');
const { supabaseFetch, getConfig } = require('../lib/supabase');
const { sendTelegram } = require('../lib/automation');

const digest = value => createHash('sha256').update(value).digest();

function isAuthorized(req) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';

  if (process.env.CRON_SECRET && auth.startsWith('Bearer ') && timingSafeEqual(digest(token), digest(process.env.CRON_SECRET))) {
    return true;
  }
  if (process.env.CONTENT_EDITOR_PASSWORD && auth.startsWith('Bearer ') && timingSafeEqual(digest(token), digest(process.env.CONTENT_EDITOR_PASSWORD))) {
    return true;
  }
  return Boolean(req.headers['x-vercel-cron']);
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!['GET', 'POST'].includes(req.method)) return res.status(405).json({ ok: false });
  if (!isAuthorized(req)) return res.status(401).json({ ok: false, error: 'غير مصرح.' });
  if (!getConfig(true).hasSecret) {
    return res.status(503).json({ ok: false, error: 'SUPABASE_SECRET_KEY غير مفعّل.' });
  }

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  try {
    const [leadsRes, wsRes, ordRes, evRes] = await Promise.all([
      supabaseFetch(`leads?select=id&created_at=gte.${encodeURIComponent(since)}`, { useSecret: true }),
      supabaseFetch(`workshop_requests?select=id&created_at=gte.${encodeURIComponent(since)}`, { useSecret: true }),
      supabaseFetch(`course_orders?select=id,payment_status&created_at=gte.${encodeURIComponent(since)}`, { useSecret: true }),
      supabaseFetch(`automation_events?select=id&created_at=gte.${encodeURIComponent(since)}`, { useSecret: true })
    ]);

    const summary = {
      leads24h: Array.isArray(leadsRes.data) ? leadsRes.data.length : 0,
      workshops24h: Array.isArray(wsRes.data) ? wsRes.data.length : 0,
      orders24h: Array.isArray(ordRes.data) ? ordRes.data.length : 0,
      paidOrders24h: Array.isArray(ordRes.data) ? ordRes.data.filter(o => o.payment_status === 'paid').length : 0,
      events24h: Array.isArray(evRes.data) ? evRes.data.length : 0
    };

    const text = [
      '📊 *الملخص اليومي لموقع نواف البوسطة (آخر ٢٤ ساعة)*',
      `• *عملاء محتملون جدد:* ${summary.leads24h}`,
      `• *طلبات ورشات:* ${summary.workshops24h}`,
      `• *طلبات الكورسات:* ${summary.orders24h} (مدفوع: ${summary.paidOrders24h})`,
      `• *أحداث الأتمتة المسجلة:* ${summary.events24h}`
    ].join('\n');

    const telegram = await sendTelegram(text);
    return res.status(200).json({ ok: true, summary, telegram });
  } catch {
    return res.status(502).json({ ok: false, error: 'تعذّر إنشاء الملخص اليومي.' });
  }
};
