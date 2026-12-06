const { supabaseFetch, getConfig } = require('../lib/supabase');
const { dispatchAutomation } = require('../lib/automation');

function parseBody(body) {
  if (!body) return {};
  if (typeof body === 'string') {
    try { return JSON.parse(body); } catch { return {}; }
  }
  return body;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });

  if (!getConfig(true).hasSecret) {
    return res.status(202).json({ ok: true, stored: false, message: 'SUPABASE_SECRET_KEY not configured' });
  }

  const payload = parseBody(req.body);
  const orderId = String(payload.merchant_order_id || payload.order_id || '').trim();
  if (!orderId || orderId.length > 100) {
    return res.status(400).json({ ok: false, error: 'Missing merchant_order_id' });
  }

  const rawStatus = String(payload.status || payload.payment_status || 'pending').toLowerCase();
  const paymentStatus = ['paid', 'success', 'completed'].includes(rawStatus)
    ? 'paid'
    : ['failed', 'cancelled', 'expired'].includes(rawStatus)
      ? 'failed'
      : rawStatus === 'refunded'
        ? 'refunded'
        : 'pending';

  const record = {
    merchant_order_id: orderId,
    course_slug: String(payload.course_slug || 'ai-for-teachers').slice(0, 80),
    amount: Number(payload.amount) || 22,
    currency: String(payload.currency || 'USD').slice(0, 10),
    customer_name: String(payload.customer_name || payload.name || '').slice(0, 120),
    customer_email: String(payload.customer_email || payload.email || '').slice(0, 254),
    customer_phone: String(payload.customer_phone || payload.phone || '').slice(0, 40),
    payment_status: paymentStatus,
    raw_payload: payload
  };

  try {
    const dbRes = await supabaseFetch('course_orders?on_conflict=merchant_order_id', {
      method: 'POST',
      useSecret: true,
      headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
      body: record
    });
    if (!dbRes.ok) return res.status(502).json({ ok: false });

    const saved = Array.isArray(dbRes.data) ? dbRes.data[0] : record;
    if (paymentStatus === 'paid') {
      await dispatchAutomation('order.paid', 'course_orders', saved);
    }
    return res.status(200).json({ ok: true, status: paymentStatus });
  } catch {
    return res.status(502).json({ ok: false });
  }
};
