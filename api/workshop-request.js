const { allowRequest } = require('../lib/request-limit');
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

  const {
    organization_name,
    teachers_count,
    city = '',
    contact_name = '',
    service_type = 'تدريب معلمين',
    team_size = '',
    phone = '',
    notes = '',
    channel = 'web',
    website
  } = parseBody(req.body);

  if (website || typeof organization_name !== 'string' || organization_name.trim().length < 2 || organization_name.length > 150) {
    return res.status(400).json({ ok: false, error: 'اسم الجهة مطلوب.' });
  }

  const count = teachers_count !== undefined && teachers_count !== '' && teachers_count !== null
    ? Number.parseInt(teachers_count, 10)
    : null;
  if (count !== null && (!Number.isFinite(count) || count < 1 || count > 10000)) {
    return res.status(400).json({ ok: false, error: 'عدد المعلمين غير صالح.' });
  }

  if (!(await allowRequest(req, res, 'workshop-request', 8, 600))) return;

  const allowedServices = ['تدريب معلمين', 'تدريب شركة', 'أتمتة', 'استشارة', 'ورشة عملية ٩٠ دقيقة', 'برنامج تأهيل الكادر ٤ جلسات'];
  const record = {
    organization_name: organization_name.trim(),
    teachers_count: count,
    city: String(city).trim().slice(0, 80),
    contact_name: String(contact_name).trim().slice(0, 120),
    service_type: allowedServices.includes(service_type) ? service_type : 'تدريب معلمين',
    team_size: String(team_size).trim().slice(0, 60),
    phone: String(phone).trim().slice(0, 40),
    notes: String(notes).trim().slice(0, 1000),
    channel: ['whatsapp', 'email', 'web'].includes(channel) ? channel : 'web'
  };

  try {
    const dbRes = await supabaseFetch('workshop_requests', {
      method: 'POST',
      useSecret: true,
      headers: { Prefer: 'return=representation' },
      body: record
    });
    if (!dbRes.ok) return res.status(502).json({ ok: false });

    const saved = Array.isArray(dbRes.data) ? dbRes.data[0] : record;
    await dispatchAutomation('workshop.requested', 'workshop_requests', saved).catch(() => console.error('Workshop notification failed'));
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ ok: false });
  }
};
