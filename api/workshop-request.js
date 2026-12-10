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

// Institutes form mapping (see lib/content-render.js, playbook rework 2026-12-09):
// batch_type = one of the 3 batch options for the SAME program
// (دفعة داخلية / دفعة خارجية / دفعة مختلطة);
// service_type = the requested program, fixed to 'الذكاء الاصطناعي للمعلمين'
// on the institutes form. cooperation_type is still accepted for legacy
// requests (the old form sent it), but the live form no longer sends one.
// The 2 original institute offers (90-min workshop / 4-session program) and
// the 4 extra programs were removed from the institutes page in the rework.
//
// Field reconciliation (checked against supabase/migrations/*):
// - subject: the contact form's topic select (contact.html). There is NO
//   `subject` column in workshop_requests, so it is stored as a labelled
//   `الموضوع: …` prefix inside notes (never in `city` — that was the old bug)
//   and shown by the admin from notes (see admin/admin.js topicOf()).
// - company_name: no such column/field exists anywhere; accepted here only
//   as an alias for organization_name so a future form using it still works.
// - contact_method: no such column/field exists; the existing field is
//   `channel` ('web' for web forms — the old 'email' value sent by the
//   static pages was wrong and is fixed in contact.html/work-with-me.html).
// - city: a real city only. Legacy rows may hold a contact topic or a
//   "city / country" composite in it — the admin tells those apart.
const allowedBatches = [
  'دفعة داخلية',
  'دفعة خارجية',
  'دفعة مختلطة'
];
const allowedCooperation = [
  'شراكة لتقديم برامج عبر المعهد',
  'تدريب معلمي مدرسة أو جهة تعليمية',
  'تدريب مدربي المعهد وفريقه'
];
const allowedServices = [
  'تدريب معلمين', 'تدريب شركة', 'أتمتة', 'استشارة',
  'الذكاء الاصطناعي للمعلمين',
  'ورشة عملية ٩٠ دقيقة', 'برنامج تأهيل الكادر ٤ جلسات',
  'الذكاء الاصطناعي في بيئة العمل', 'الذكاء الاصطناعي للتسويق وصناعة المحتوى',
  'الذكاء الاصطناعي لرواد الأعمال', 'أتمتة الأعمال بالذكاء الاصطناعي',
  // Contact / partnership requests (contact.html, work-with-me.html) must
  // NOT fall back to 'تدريب معلمين': a sponsorship is not teacher training.
  'تواصل عام', 'رعاية / تعاون تجاري'
];
// Contact-form topic (subject) -> service_type. Used only when the caller
// did not send an explicit service_type (the contact form sends subject
// alone; institutes/companies/work-with-me send service_type explicitly).
const contactTopicServices = {
  'استشارة فردية أو للشركات': 'استشارة',
  'طلب ورشة تدريبية': 'تدريب معلمين',
  'تعاون إعلاني أو رعاية': 'رعاية / تعاون تجاري',
  'مقابلة أو بودكاست': 'تواصل عام',
  'استفسار عام': 'تواصل عام'
};

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });

  const {
    organization_name,
    company_name = '',
    teachers_count,
    city = '',
    contact_name = '',
    service_type,
    team_size = '',
    phone = '',
    notes = '',
    subject = '',
    channel = 'web',
    website,
    cooperation_type = '',
    batch_type = '',
    email = '',
    country = '',
    consent = false
  } = parseBody(req.body);

  // company_name is only an alias — the column is organization_name.
  const orgName = typeof organization_name === 'string' ? organization_name : String(company_name || '');
  if (website || typeof orgName !== 'string' || orgName.trim().length < 2 || orgName.length > 150) {
    return res.status(400).json({ ok: false, error: 'اسم الجهة مطلوب.' });
  }

  const count = teachers_count !== undefined && teachers_count !== '' && teachers_count !== null
    ? Number.parseInt(teachers_count, 10)
    : null;
  if (count !== null && (!Number.isFinite(count) || count < 1 || count > 10000)) {
    return res.status(400).json({ ok: false, error: 'عدد المتدربين غير صالح.' });
  }

  const coop = allowedCooperation.includes(cooperation_type) ? cooperation_type : '';
  const batch = allowedBatches.includes(batch_type) ? batch_type : '';
  const cleanEmail = String(email).trim().slice(0, 150);
  const cleanCountry = String(country).trim().slice(0, 80);
  const cleanCity = String(city).trim().slice(0, 80);
  const cleanSubject = String(subject).trim().slice(0, 80);
  // service_type: explicit value wins; a contact topic maps to its service;
  // the 'تدريب معلمين' default applies ONLY when neither was given — never
  // silently relabel a contact/sponsorship request as teacher training.
  const explicitService = typeof service_type === 'string' ? service_type.trim() : '';
  const service = allowedServices.includes(explicitService) ? explicitService
    : (contactTopicServices[cleanSubject] || 'تدريب معلمين');
  // The subject has no DB column: store it as a labelled prefix at the
  // START of notes so it survives the 1000-char cut and the legacy fallback,
  // and so the admin can read it back (admin/admin.js topicOf()).
  const cleanNotes = String(notes).trim();
  const storedNotes = (cleanSubject ? `الموضوع: ${cleanSubject}` + (cleanNotes ? ' | ' + cleanNotes : '') : cleanNotes).slice(0, 1000);
  // The institutes form (batch select) requires country + city + consent;
  // email is optional ("if available") but must be well-formed when given.
  // Legacy cooperation requests keep the same gate. Companies/legacy
  // requests send none of these and are unaffected.
  const isInstitute = Boolean(batch || coop);
  if (isInstitute) {
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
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
    organization_name: orgName.trim(),
    teachers_count: count,
    city: cleanCity,
    contact_name: String(contact_name).trim().slice(0, 120),
    service_type: service,
    team_size: String(team_size).trim().slice(0, 60),
    phone: String(phone).trim().slice(0, 40),
    notes: storedNotes,
    channel: ['whatsapp', 'email', 'web'].includes(channel) ? channel : 'web',
    cooperation_type: coop,
    batch_type: batch,
    email: cleanEmail,
    country: cleanCountry,
    consent: isInstitute ? true : false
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
      // consent) or 20261209000001 (batch_type) has not been applied to live
      // Supabase yet: save with the legacy columns only, keeping the new
      // values inside notes so the request is never lost. The notification
      // below still uses the full record, so batch type + program always
      // reach the owner.
      const legacyNotes = [record.notes,
        batch ? `نوع الدفعة: ${batch}` : '',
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
    // `subject` is NOT a DB column — it travels inside notes (see above);
    // it is added to the notification payload only, so Telegram/e-mail show
    // the topic on its own line instead of burying it in the notes text.
    const notifyData = { ...record, ...(savedRow || {}), ...(cleanSubject ? { subject: cleanSubject } : {}) };
    // The request is saved — but the API must NOT answer a bare {ok:true}
    // while every notification channel failed. The true automation outcome
    // (ok/partial/failed/skipped + per-channel detail) travels in
    // `notification`, and total failure is also logged server-side.
    let automationResult;
    try {
      automationResult = await dispatchAutomation('workshop.requested', 'workshop_requests', notifyData);
    } catch (err) {
      console.error('Workshop notification failed', err);
      automationResult = { status: 'failed', summary: 'dispatch:error', failedChannels: ['all'], missingConfig: [] };
    }
    return res.status(200).json({
      ok: true,
      notification: {
        status: automationResult.status,
        channels: automationResult.summary,
        failedChannels: automationResult.failedChannels || [],
        missingConfig: automationResult.missingConfig || []
      }
    });
  } catch {
    return res.status(502).json({ ok: false });
  }
};
