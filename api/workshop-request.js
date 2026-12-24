const { createHash } = require('node:crypto');
const { allowRequest } = require('../lib/request-limit');
const { supabaseFetch } = require('../lib/supabase');
const { dispatchAutomation } = require('../lib/automation');

const instituteService = 'الذكاء الاصطناعي للمعلمين';
const consultationService = 'جلسة استشارية مجانية للشركات';
const allowedBatches = ['دفعة داخلية', 'دفعة خارجية', 'دفعة مختلطة'];
const allowedCooperation = [
  'شراكة لتقديم برامج عبر المعهد',
  'تدريب معلمي مدرسة أو جهة تعليمية',
  'تدريب مدربي المعهد وفريقه'
];
const allowedServices = [
  'تدريب معلمين', 'تدريب شركة', 'أتمتة', 'استشارة', instituteService, consultationService,
  'تدريب الموظفين', 'أتمتة الأعمال', 'الوكلاء والأنظمة الذكية',
  'الوكلاء والمساعدون الأذكياء', 'حل تقني مخصص', 'حلول تقنية مخصصة',
  'ورشة عملية ٩٠ دقيقة', 'برنامج تأهيل الكادر ٤ جلسات',
  'الذكاء الاصطناعي في بيئة العمل', 'الذكاء الاصطناعي للتسويق وصناعة المحتوى',
  'الذكاء الاصطناعي لرواد الأعمال', 'أتمتة الأعمال بالذكاء الاصطناعي',
  'تواصل عام', 'رعاية / تعاون تجاري',
  // صفحة الشركات 2026-12-15 — قيم جديدة، والقديمة تبقى مقبولة.
  'تدريب الموظفين والقيادات', 'أتمتة العمليات والأنظمة الذكية',
  'الحل المتكامل: بناء النظام وتدريب الفريق', 'مساعد خدمة عملاء ذكي',
  'نظام إدارة عملاء ومتابعة مبيعات (CRM)', 'تقارير ولوحات مؤشرات',
  'حل مخصص / غير متأكد بعد'
];
const companyServices = new Set([
  consultationService, 'تدريب الموظفين والقيادات', 'أتمتة العمليات والأنظمة الذكية',
  'الحل المتكامل: بناء النظام وتدريب الفريق', 'مساعد خدمة عملاء ذكي',
  'نظام إدارة عملاء ومتابعة مبيعات (CRM)', 'تقارير ولوحات مؤشرات',
  'حل مخصص / غير متأكد بعد', 'تدريب الموظفين', 'أتمتة الأعمال', 'الوكلاء والأنظمة الذكية'
]);
const contactTopicServices = new Map([
  ['استشارة فردية أو للشركات', 'استشارة'],
  ['طلب ورشة تدريبية', 'تدريب معلمين'],
  ['تعاون إعلاني أو رعاية', 'رعاية / تعاون تجاري'],
  ['مقابلة أو بودكاست', 'تواصل عام'],
  ['استفسار عام', 'تواصل عام']
]);
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const notificationStates = ['ok', 'partial', 'failed', 'skipped'];

function validation(field, error) {
  const err = new Error(error);
  err.field = field;
  throw err;
}
function parseBody(input) {
  let body = input;
  if (typeof body === 'string') {
    if (Buffer.byteLength(body) > 16000) validation('request', 'الطلب أكبر من الحد المسموح.');
    try { body = JSON.parse(body); } catch { validation('request', 'صيغة الطلب غير صالحة.'); }
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) validation('request', 'صيغة الطلب غير صالحة.');
  return body;
}

function normalize(body) {
  const str = (name, max, fallback = '') => {
    const raw = body[name] == null ? fallback : body[name];
    if (typeof raw !== 'string') validation(name, 'إحدى القيم المدخلة غير صالحة.');
    const value = raw.trim();
    if (value.length > max) validation(name, 'إحدى القيم المدخلة تتجاوز الطول المسموح.');
    // Permit line breaks only in notes; never pass NUL/control chars to storage or e-mail headers.
    if (/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(value) || (name !== 'notes' && /[\r\n]/.test(value))) {
      validation(name, 'إحدى القيم المدخلة غير صالحة.');
    }
    return value;
  };
  if (body.website) validation('request', 'الطلب غير صالح.');
  const org = str('organization_name', 150, body.company_name ?? '');
  const contact = str('contact_name', 120);
  if (org.length < 2) validation('organization_name', 'اسم الجهة مطلوب.');
  const subject = str('subject', 80);
  const explicit = str('service_type', 120);
  if (explicit && !allowedServices.includes(explicit)) validation('service_type', 'نوع الخدمة غير صالح.');
  if (subject && !contactTopicServices.has(subject)) validation('subject', 'موضوع الطلب غير صالح.');
  const sourcePage = str('source_page', 200);
  const companyForm = /^\/(?:en\/)?companies\/?(?:[?#]|$)/.test(sourcePage);
  // Missing services must not route a company request through the legacy teacher default.
  if (companyForm && !companyServices.has(explicit)) validation('service_type', 'اختر خدمة للشركات.');
  const service = explicit || contactTopicServices.get(subject) || 'تدريب معلمين';
  const coop = str('cooperation_type', 120);
  const batch = str('batch_type', 80);
  if (coop && !allowedCooperation.includes(coop)) validation('cooperation_type', 'نوع التعاون غير صالح.');
  if (batch && (!allowedBatches.includes(batch) || service !== instituteService)) {
    validation('batch_type', 'نوع الدفعة غير صالح لهذه الخدمة.');
  }
  const email = str('email', 150);
  const phone = str('phone', 40);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) validation('email', 'البريد الإلكتروني غير صالح.');
  const phoneDigits = phone.match(/[0-9٠-٩۰-۹]/g)?.length || 0;
  if (phone && (!/^\+?[0-9٠-٩۰-۹\s().\-]+$/.test(phone) || phoneDigits < 7 || phoneDigits > 16)) {
    validation('phone', 'رقم التواصل غير صالح.');
  }
  const institute = service === instituteService || Boolean(coop);
  const consultation = service === consultationService;
  if ((institute || consultation) && contact.length < 2) validation('contact_name', 'اسم جهة التواصل مطلوب.');
  if (!phone && !email) validation('contact', 'أدخل رقم هاتف أو بريدًا إلكترونيًا.');
  const consent = body.consent === true || body.consent === 'true';
  if (institute && !consent) validation('consent', 'الموافقة على استخدام بيانات التواصل مطلوبة.');
  const company = companyServices.has(service);
  const country = str('country', 80);
  if (company && country.length < 2) validation('country', 'الدولة مطلوبة لطلبات الشركات.');
  if (company && contact.length < 2) validation('contact_name', 'الاسم مطلوب لطلبات الشركات.');
  if (company && !consent) validation('consent', 'الموافقة على استخدام بيانات التواصل مطلوبة.');
  const preferred = str('preferred_contact', 20);
  if (companyForm && !preferred) validation('preferred_contact', 'اختر وسيلة التواصل.');
  if (preferred && !['whatsapp', 'email'].includes(preferred)) validation('preferred_contact', 'وسيلة التواصل المفضلة غير صالحة.');
  if (company && preferred === 'whatsapp' && !phone) validation('phone', 'أدخل رقم واتساب أو غيّر وسيلة التواصل المفضلة.');
  if (company && preferred === 'email' && !email) validation('email', 'أدخل البريد الإلكتروني أو غيّر وسيلة التواصل المفضلة.');
  // حقول اختيارية لطلبات الشركات — تُحفظ في أعمدة مخصصة بعد تطبيق
  // migration 20261215000100، وتُلحق بـ notes أيضاً حتى لا تضيع قبلها.
  const extra = {
    preferred_contact: preferred,
    employees: str('employees', 60),
    department: str('department', 80),
    sector: str('sector', 80),
    preferred_time: str('preferred_time', 80),
    systems: str('systems', 500),
    solution: str('solution', 120),
    source_page: sourcePage,
    marketing_consent: (body.marketing_consent === true || body.marketing_consent === 'true') ? 'نعم' : 'لا'
  };
  const extraLabels = { preferred_contact: 'وسيلة التواصل المفضلة', employees: 'عدد الموظفين تقريباً',
    department: 'القسم المعني', sector: 'قطاع الشركة', preferred_time: 'الموعد المفضل للتواصل', systems: 'الأنظمة الحالية', solution: 'الحل المطلوب', source_page: 'صفحة المصدر', marketing_consent: 'موافقة تسويقية اختيارية' };
  const extraLines = Object.entries(extra).filter(([, v]) => v)
    .map(([k, v]) => `${extraLabels[k]}: ${k === 'preferred_contact' ? (v === 'whatsapp' ? 'واتساب' : 'البريد الإلكتروني') : v}`);
  const rawCount = body.teachers_count;
  const count = rawCount === undefined || rawCount === '' || rawCount === null ? null : Number(rawCount);
  if (count !== null && (!['number', 'string'].includes(typeof rawCount) ||
      (typeof rawCount === 'string' && !/^\d+$/.test(rawCount.trim())) ||
      !Number.isInteger(count) || count < 1 || count > 10000)) {
    validation('teachers_count', 'عدد المتدربين غير صالح.');
  }
  const userNotes = str('notes', 1000);
  const notes = extraLines.length
    ? [userNotes, '— تفاصيل إضافية —', ...extraLines].filter(Boolean).join('\n').slice(0, 2000)
    : userNotes;
  return {
    organization_name: org, teachers_count: count, city: str('city', 80),
    contact_name: contact, service_type: service, team_size: str('team_size', 60),
    phone, notes,
    channel: ['whatsapp', 'email', 'web'].includes(body.channel) ? body.channel : 'web',
    cooperation_type: coop, batch_type: batch, email,
    country, consent, subject, ...extra
  };
}

const consultationServices = require('../assets/consultation-fields');
function consultationDetails(body) {
  const code = body.consultation_service;
  if (!Object.hasOwn(consultationServices, code)) validation('consultation_service', 'اختر خدمة من القائمة.');
  const field = (name, max, min = 0) => {
    const value = body[name] ?? '';
    if (typeof value !== 'string' || value.trim().length < min || value.length > max || /[\x00-\x1f\x7f]/.test(value)) {
      validation(name, 'تحقق من البيانات المدخلة.');
    }
    return value.trim();
  };
  if (!['whatsapp','email'].includes(body.preferred_contact)) validation('preferred_contact', 'اختر وسيلة التواصل.');
  field('contact_name',120,2);
  field('country',80,2);
  field(body.preferred_contact === 'email' ? 'email' : 'phone', body.preferred_contact === 'email' ? 150 : 40, 5);
  if (body.consent !== true || (body.marketing_consent != null && typeof body.marketing_consent !== 'boolean')) {
    validation('consent', 'تحقق من خيارات الموافقة.');
  }
  return {
    code,
    context: field('service_context',300,2),
    technical: field('technical',200),
    budget: field('budget',80),
    form_version: 1,
    privacy_version: 'consultation-v1',
    marketing_consent: body.marketing_consent === true
  };
}

async function rpc(name, body) {
  return supabaseFetch('rpc/' + name, { method: 'POST', useSecret: true, body });
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false });
  }
  let key, record;
  try {
    const body = parseBody(req.body);
    const headerKey = req.headers?.['idempotency-key'];
    if (headerKey && body.idempotency_key && headerKey !== body.idempotency_key) validation('request', 'معرّف الطلب غير صالح.');
    key = headerKey ?? body.idempotency_key;
    if (typeof key !== 'string' || !uuid.test(key)) validation('request', 'حدّث الصفحة وأعد محاولة إرسال الطلب.');
    key = key.toLowerCase();
    if (Object.hasOwn(body, 'consultation_service')) {
      if (JSON.stringify(body).length > 12000) validation('request', 'الطلب أكبر من الحد المسموح.');
      const details = consultationDetails(body);
      record = normalize({
        contact_name: body.contact_name, organization_name: body.organization_name,
        country: body.country, phone: body.phone, email: body.email,
        consent: body.consent, marketing_consent: body.marketing_consent,
        preferred_contact: body.preferred_contact, website: body.website,
        notes: body.notes, source_page: '/consultation', channel: 'web',
        service_type: consultationServices[details.code][1]
      });
      if (record.notes.split('— تفاصيل إضافية —')[0].trim().length < 5) validation('notes','صف احتياجك باختصار.');
      record.consultation = details;
    } else record = normalize(body);
  } catch (err) {
    return res.status(400).json({ ok: false, field: err.field || 'request', error: err.field ? err.message : 'صيغة الطلب غير صالحة.' });
  }

  if (!(await allowRequest(req, res, 'workshop-request', 8, 600))) return;
  const retryMessage = { ok: false, retryable: true, error: 'تعذّر تأكيد حفظ الطلب. أعد المحاولة دون إعادة تعبئة البيانات.' };
  const hash = createHash('sha256').update(JSON.stringify(record)).digest('hex');
  let saved;
  try {
    const result = await rpc(record.consultation ? 'store_consultation_intent' : 'store_workshop_intent', { p_key: key, p_hash: hash, p_record: record });
    if (!result.ok) {
      console.error('[workshop-intake] storage rejected', { status: result.status, code: result.data?.code });
      return res.status(503).json(retryMessage);
    }
    if (result.data?.result === 'conflict') {
      return res.status(409).json({ ok: false, error: 'معرّف الطلب مستخدم بالفعل لمحتوى آخر.' });
    }
    if (!['stored', 'replayed'].includes(result.data?.result) || !/^\d+$/.test(result.data?.request_id)) {
      console.error('[workshop-intake] invalid storage receipt');
      return res.status(503).json(retryMessage);
    }
    saved = result.data;
  } catch {
    // Includes uncertain network completion. Retrying with the very same key
    // either saves a new row or returns the committed one, never both.
    console.error('[workshop-intake] storage response unavailable');
    return res.status(503).json(retryMessage);
  }

  let state = saved.dispatch_state || 'pending';
  if (state === 'pending') {
    let claimed = false;
    try {
      const claim = await rpc('claim_workshop_notification', { p_key: key });
      claimed = claim.ok && claim.data === true;
      if (!claim.ok) console.error('[workshop-intake] notification claim unavailable', { id: saved.request_id, status: claim.status });
      else if (!claimed) state = 'dispatching';
    } catch { console.error('[workshop-intake] notification claim response unavailable', { id: saved.request_id }); }

    if (claimed) {
      let outcome;
      try {
        outcome = record.consultation ? { status: 'skipped', summary: 'consultation:admin-inbox' } : await dispatchAutomation('workshop.requested', 'workshop_requests', { ...record, id: saved.request_id });
      } catch {
        console.error('[workshop-intake] notification dispatch failed', { id: saved.request_id });
      }
      state = notificationStates.includes(outcome?.status) ? outcome.status : 'failed';
      try {
        const finish = await rpc('finish_workshop_notification', {
          p_key: key, p_result: {
            status: state,
            summary: String(outcome?.summary || 'dispatch:error').slice(0, 500)
          }
        });
        if (!finish.ok || finish.data !== true) console.error('[workshop-intake] notification result not persisted', { id: saved.request_id, status: state });
      } catch { console.error('[workshop-intake] notification result unavailable', { id: saved.request_id, status: state }); }
    }
  }
  return res.status(200).json({
    ok: true, request_id: saved.request_id, replayed: saved.result === 'replayed',
    notification: { status: state, ...(notificationStates.includes(state) ? { dispatched: state === 'ok' || state === 'partial' } : {}) }
  });
};

module.exports.allowedServices = allowedServices;
module.exports.normalize = normalize;
