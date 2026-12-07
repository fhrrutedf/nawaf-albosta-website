const { supabaseFetch } = require('../lib/supabase');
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

  const { name, email, role, consent, website, source, campaign } = parseBody(req.body);
  const roles = ['مسوّق', 'صاحب مشروع', 'صانع محتوى', 'معلّم', 'أخرى'];
  if (website || typeof name !== 'string' || name.trim().length < 2 || name.length > 100 ||
      typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !roles.includes(role) || consent !== true) {
    return res.status(400).json({ ok: false, error: 'تحقق من الحقول المطلوبة.' });
  }

  const cleanPayload = {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    role,
    source: ['facebook', 'instagram', 'article', 'website'].includes(source) ? source : 'direct',
    campaign: typeof campaign === 'string' && campaign.trim() ? campaign.trim().slice(0, 60) : 'campaign-guide',
    consent: true
  };

  try {
    const dbRes = await supabaseFetch('leads', {
      method: 'POST',
      useSecret: true,
      headers: { Prefer: 'return=representation' },
      body: cleanPayload
    });
    if (!dbRes.ok) {
      return res.status(502).json({ ok: false, error: 'تعذّر حفظ البيانات حالياً.' });
    }

    const saved = Array.isArray(dbRes.data) ? dbRes.data[0] : cleanPayload;
    await dispatchAutomation('lead.created', 'leads', saved);
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ ok: false });
  }
};
