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

// Institutes form mapping (see lib/content-render.js):
// cooperation_type = one of the 3 cooperation models (or '' for legacy /
// companies requests, which have no cooperation select);
// service_type = the requested program. The 2 original institute offers are
// kept verbatim; the 4 extra programs were added with this rework.
const allowedCooperation = [
  'شراكة لتقديم برامج عبر المعهد',
  'تدريب معلمي مدرسة أو جهة تعليمية',
  'تدريب مدربي المعهد وفريقه'
];
const allowedServices = [
  'تدريب معلمين', 'تدريب شركة', 'أتمتة', 'استشارة',
  'ورشة عملية ٩٠ دقيقة', 'برنامج تأهيل الكادر ٤ جلسات',
  'الذكاء الاصطناعي في بيئة العمل', 'الذكاء الاصطناعي للتسويق وصناعة المحتوى',
  'الذكاء الاصطناعي لرواد الأعمال', 'أتمتة الأعمال بالذكاء الاصطناعي'
];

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
    website,
    cooperation_type = '',
    email = '',
    country = '',
    consent = false
  } = parseBody(req.body);

  if (website || typeof organization_name !== 'string' || organization_name.trim().length < 2 || organization_name.length > 150) {
    return res.status(400).json({ ok: false, error: 'اسم الجهة مطلوب.' });
  }

  const count = teachers_count !== undefined && teachers_count !== '' && teachers_count !== null
    ? Number.parseInt(teachers_count, 10)
    : null;
  if (count !== null && (!Number.isFinite(count) || count < 1 || count > 10000)) {
    return res.status(400).json({ ok: false, error: 'عدد المتدربين غير صالح.' });
  }

  const coop = allowedCooperation.includes(cooperation_type) ? cooperation_type : '';
  const cleanEmail = String(email).trim().slice(0, 150);
  const cleanCountry = String(country).trim().slice(0, 80);
  const cleanCity = String(city).trim().slice(0, 80);
  // The institutes cooperation form requires email + country + city + consent.
  // Companies/legacy requests send none of these and are unaffected.
  if (coop) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      return res.status(400).json({ ok: false, error: 'البريد الإلكتروني غير صالح.' });
    }
    if (!cleanCountry) return res.status(400).json({ ok: false, error: 'الدولة مطلوبة.' });
    if (!cleanCity) return res.status(400).json({ ok: false, error: 'المدينة مطلوبة.' });
    if (consent !== true && consent !== 'true') {
      return res.status(400).json({ ok: false, error: 'الموافقة على استخدام بيانات التواصل مطلوبة.' });
    }
  }

  if (!(await allowRequest(req, res, 'workshop-request', 8, 600))) return;

  const record = {
    organization_name: organization_name.trim(),
    teachers_count: count,
    city: cleanCity,
    contact_name: String(contact_name).trim().slice(0, 120),
    service_type: allowedServices.includes(service_type) ? service_type : 'تدريب معلمين',
    team_size: String(team_size).trim().slice(0, 60),
    phone: String(phone).trim().slice(0, 40),
    notes: String(notes).trim().slice(0, 1000),
    channel: ['whatsapp', 'email', 'web'].includes(channel) ? channel : 'web',
    cooperation_type: coop,
    email: cleanEmail,
    country: cleanCountry,
    consent: coop ? true : false
  };

  try {
    let dbRes = await supabaseFetch('workshop_requests', {
      method: 'POST',
      useSecret: true,
      headers: { Prefer: 'return=representation' },
      body: record
    });
    if (!dbRes.ok) {
      // Fallback if migration 20261209000000 (cooperation_type/email/country/
      // consent) has not been applied to live Supabase yet: save with the
      // legacy columns only, keeping the new values inside notes so the
      // request is never lost. The notification below still uses the full
      // record, so cooperation type + program always reach the owner.
      const legacyNotes = [record.notes,
        coop ? `نوع التعاون: ${coop}` : '',
        cleanEmail ? `البريد: ${cleanEmail}` : '',
        cleanCountry ? `الدولة: ${cleanCountry}` : ''
      ].filter(Boolean).join(' | ').slice(0, 1000);
      const legacy = {
        organization_name: record.organization_name,
        teachers_count: record.teachers_count,
        city: record.city,
        contact_name: record.contact_name,
        service_type: record.service_type,
        team_size: record.team_size,
        phone: record.phone,
        notes: legacyNotes,
        channel: record.channel
      };
      const retry = await supabaseFetch('workshop_requests', {
        method: 'POST',
        useSecret: true,
        headers: { Prefer: 'return=representation' },
        body: legacy
      });
      if (!retry.ok) return res.status(502).json({ ok: false });
      dbRes = retry;
    }

    const savedRow = Array.isArray(dbRes.data) ? dbRes.data[0] : null;
    const notifyData = { ...record, ...(savedRow || {}) };
    await dispatchAutomation('workshop.requested', 'workshop_requests', notifyData).catch(() => console.error('Workshop notification failed'));
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ ok: false });
  }
};
