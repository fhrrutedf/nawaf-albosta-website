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

// Article-end request form (2026-12-15). Submissions land in the existing
// workshop_requests table so they appear in the admin dashboard next to the
// other requests — no new table. Audience type (individual/company/institute)
// and the source article travel as labelled prefixes inside notes, the same
// convention the contact form uses for `subject`.
const AUDIENCES = {
  individual: 'فرد',
  company: 'شركة',
  institute: 'معهد'
};
const SERVICES = {
  individual: ['استشارة', 'تواصل عام'],
  company: ['تدريب شركة', 'أتمتة', 'استشارة'],
  institute: ['الذكاء الاصطناعي للمعلمين', 'تدريب معلمين', 'استشارة']
};

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });

  const {
    audience, name = '', contact = '', organization = '', service = '',
    need = '', team_size = '', teachers_count = '', city = '', country = '',
    article_slug = '', article_title = '', consent, website
  } = parseBody(req.body);

  const type = AUDIENCES[audience] ? audience : '';
  const cleanName = String(name).trim().slice(0, 120);
  const cleanContact = String(contact).trim().slice(0, 150);
  const cleanOrg = String(organization).trim().slice(0, 150);
  const cleanNeed = String(need).trim().slice(0, 800);
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanContact);
  const isPhone = /^[+0-9][0-9\s-]{6,19}$/.test(cleanContact);

  if (website || !type || cleanName.length < 2 || (!isEmail && !isPhone) ||
      (type !== 'individual' && cleanOrg.length < 2) ||
      consent !== true) {
    return res.status(400).json({ ok: false, error: 'تحقق من الحقول المطلوبة.' });
  }

  const count = teachers_count !== '' && teachers_count !== null && teachers_count !== undefined
    ? Number.parseInt(teachers_count, 10) : null;
  if (count !== null && (!Number.isFinite(count) || count < 1 || count > 10000)) {
    return res.status(400).json({ ok: false, error: 'عدد المتدربين غير صالح.' });
  }

  if (!(await allowRequest(req, res, 'article-request', 8, 600))) return;

  const cleanService = SERVICES[type].includes(String(service).trim())
    ? String(service).trim() : SERVICES[type][0];
  const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(article_slug)) ? String(article_slug) : '';
  const notes = [
    `نوع الطلب: ${AUDIENCES[type]} (من مقال)`,
    slug ? `المقال: ${String(article_title).trim().slice(0, 180)} (/blog/${slug})` : '',
    cleanNeed ? `الاحتياج: ${cleanNeed}` : ''
  ].filter(Boolean).join(' | ').slice(0, 1000);

  const record = {
    organization_name: type === 'individual' ? `طلب فردي — ${cleanName}` : cleanOrg,
    teachers_count: type === 'institute' ? count : null,
    city: String(city).trim().slice(0, 80),
    contact_name: cleanName,
    service_type: cleanService,
    team_size: type === 'company' ? String(team_size).trim().slice(0, 60) : '',
    phone: isPhone ? cleanContact : '',
    notes,
    channel: 'web',
    cooperation_type: '',
    batch_type: '',
    email: isEmail ? cleanContact.toLowerCase() : '',
    country: String(country).trim().slice(0, 80),
    consent: true
  };

  try {
    let dbRes = await supabaseFetch('workshop_requests', {
      method: 'POST',
      useSecret: true,
      headers: { Prefer: 'return=representation' },
      body: record
    });
    if (!dbRes.ok) {
      // Legacy schema fallback (pre-cooperation-fields columns).
      const legacy = {
        organization_name: record.organization_name,
        teachers_count: record.teachers_count,
        city: record.city,
        contact_name: record.contact_name,
        phone: record.phone,
        notes: record.notes,
        channel: record.channel
      };
      const retry = await supabaseFetch('workshop_requests', {
        method: 'POST',
        useSecret: true,
        headers: { Prefer: 'return=representation' },
        body: legacy
      });
      if (!retry.ok) return res.status(502).json({ ok: false, error: 'تعذّر حفظ الطلب حالياً.' });
      dbRes = retry;
    }

    const savedRow = Array.isArray(dbRes.data) ? dbRes.data[0] : null;
    let automationResult;
    try {
      automationResult = await dispatchAutomation('workshop.requested', 'workshop_requests',
        { ...record, ...(savedRow || {}), subject: `طلب من مقال — ${AUDIENCES[type]}` });
    } catch (err) {
      console.error('Article request notification failed', err);
      automationResult = { status: 'failed', summary: 'dispatch:error', failedChannels: ['all'], missingConfig: [] };
    }
    return res.status(200).json({
      ok: true,
      id: savedRow && savedRow.id ? savedRow.id : null,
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
