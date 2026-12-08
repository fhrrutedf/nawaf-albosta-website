const { supabaseFetch, getConfig } = require('../lib/supabase');

const COURSE_AMOUNT = 22;
const COURSE_CURRENCY = 'USD';

function parseBody(body) {
  if (typeof body !== 'string') return body;
  try { return JSON.parse(body); } catch { return null; }
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });

  const payload = parseBody(req.body);
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return res.status(400).json({ ok: false });
  }
  const status = payload.status ?? payload.payment_status;

  // The browser may only register a pending checkout. Until the provider
  // supplies a verifiable callback contract, confirm payment in Tekram
  // before activation. Never trust a status or amount supplied by a caller.
  if (status !== 'pending' ||
      (payload.status !== undefined && payload.status !== 'pending') ||
      (payload.payment_status !== undefined && payload.payment_status !== 'pending')) {
    return res.status(403).json({ ok: false, error: 'Payment status requires verification' });
  }

  const orderId = payload.merchant_order_id;
  if (typeof orderId !== 'string' || !/^ORD-\d{13}-[A-Z0-9]{1,6}$/.test(orderId) ||
      ![COURSE_AMOUNT, String(COURSE_AMOUNT)].includes(payload.amount) ||
      (payload.currency !== undefined && payload.currency !== COURSE_CURRENCY)) {
    return res.status(400).json({ ok: false, error: 'Invalid checkout reference, amount or currency' });
  }
  if (!getConfig(true).hasSecret) return res.status(503).json({ ok: false });

  try {
    const dbRes = await supabaseFetch('course_orders?on_conflict=merchant_order_id', {
      method: 'POST',
      useSecret: true,
      headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' },
      body: {
        merchant_order_id: orderId,
        course_slug: 'ai-for-teachers',
        amount: COURSE_AMOUNT,
        currency: COURSE_CURRENCY,
        payment_status: 'pending'
      }
    });
    if (!dbRes.ok) return res.status(502).json({ ok: false });
    return res.status(202).json({ ok: true, accepted: 'pending' });
  } catch {
    return res.status(502).json({ ok: false });
  }
};
