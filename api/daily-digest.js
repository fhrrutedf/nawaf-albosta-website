const { createHash, timingSafeEqual } = require('node:crypto');
const { supabaseFetch, getConfig } = require('../lib/supabase');
const { sendTelegram } = require('../lib/automation');

const digest = value => createHash('sha256').update(value).digest();

function isAuthorized(req) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.authorization;
  return Boolean(secret && typeof auth === 'string' && auth.startsWith('Bearer ') &&
    timingSafeEqual(digest(auth.slice(7)), digest(secret)));
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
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
      // webhook_response is needed to tell a PARTIAL failure apart from a
      // clean dispatch: a 'dispatched' row whose summary still contains a
      // channel error (e.g. telegram:ok | owner_email:smtp:error) counts
      // as partial, not as success.
      supabaseFetch(`automation_events?select=id,webhook_status,webhook_response&created_at=gte.${encodeURIComponent(since)}`, { useSecret: true })
    ]);

    const events = Array.isArray(evRes.data) ? evRes.data : [];
    const automationFailed = events.filter(e => e.webhook_status === 'failed').length;
    const automationPartial = events.filter(e =>
      e.webhook_status === 'dispatched' && /:(error|http_\d+)/.test(String(e.webhook_response || ''))).length;
    const automationSkipped = events.filter(e => e.webhook_status === 'skipped').length;

    const summary = {
      leads24h: Array.isArray(leadsRes.data) ? leadsRes.data.length : 0,
      workshops24h: Array.isArray(wsRes.data) ? wsRes.data.length : 0,
      orders24h: Array.isArray(ordRes.data) ? ordRes.data.length : 0,
      paidOrders24h: Array.isArray(ordRes.data) ? ordRes.data.filter(o => o.payment_status === 'paid').length : 0,
      events24h: events.length,
      automationFailed24h: automationFailed,
      automationPartial24h: automationPartial,
      automationSkipped24h: automationSkipped
    };

    const text = [
      '📊 *الملخص اليومي لموقع نواف البوسطة (آخر ٢٤ ساعة)*',
      `• *عملاء محتملون جدد:* ${summary.leads24h}`,
      `• *طلبات ورشات:* ${summary.workshops24h}`,
      `• *طلبات الكورسات:* ${summary.orders24h} (مدفوع: ${summary.paidOrders24h})`,
      `• *أحداث الأتمتة المسجلة:* ${summary.events24h}`,
      `• *فشل الأتمتة (كلي):* ${summary.automationFailed24h} · *جزئي:* ${summary.automationPartial24h} · *متخطاة (بلا إعدادات):* ${summary.automationSkipped24h}`,
      ...(summary.automationFailed24h > 0
        ? ['⚠️ *تنبيه: أحداث أتمتة فشلت كلياً خلال ٢٤ ساعة — راجع لوحة الإدارة (تبويب الأحداث) قبل أن يضيع طلب عميل.*']
        : [])
    ].join('\n');

    const telegram = await sendTelegram(text);
    return res.status(200).json({ ok: true, summary, telegram });
  } catch {
    return res.status(502).json({ ok: false, error: 'تعذّر إنشاء الملخص اليومي.' });
  }
};
