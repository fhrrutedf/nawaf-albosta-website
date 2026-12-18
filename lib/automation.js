const { guideUrl } = require('./guide-download');
const nodemailer = require('nodemailer');
const { supabaseFetch, getConfig } = require('./supabase');

const SITE_ORIGIN = 'https://manasadigital.com';
const escHtml = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* نتيجة قناة واحدة — الشكل الموحّد الذي تعيده كل قناة:
   { channel: 'telegram'|'email'|'webhook',
     role: 'telegram'|'owner_email'|'welcome_email'|'webhook' (ما يظهر في الملخص),
     status: 'ok'|'failed'|'skipped',
     detail: 'ok' | 'http_500' | 'error' | 'missing-config' | 'no-recipient' |
             'not-applicable' | 'smtp:error→resend:ok' | ... }
   'skipped' + 'missing-config' تعني: القناة غير مضبوطة أصلاً (لا توكن/لا SMTP/
   لا Resend) — وهذا يُسجَّل ويُبلَّغ (انظر dispatchAutomation)، لا يُمرَّر بصمت. */
const result = (channel, role, status, detail) => ({ channel, role, status, detail });
const ok = (channel, role, detail = 'ok') => result(channel, role, 'ok', detail);
const failed = (channel, role, detail = 'error') => result(channel, role, 'failed', detail);
const skipped = (channel, role, detail = 'missing-config') => result(channel, role, 'skipped', detail);

function formatTelegramMessage(eventType, data) {
  if (eventType === 'lead.created') {
    return [
      '🟢 *عميل محتمل جديد (Lead)*',
      `• *الاسم:* ${data.name || '—'}`,
      `• *البريد:* ${data.email || '—'}`,
      `• *المجال:* ${data.role || '—'}`,
      `• *المصدر:* ${data.source || 'direct'} (${data.campaign || 'campaign-guide'})`
    ].join('\n');
  }
  if (eventType === 'workshop.requested') {
    return [
      data.service_type === 'جلسة استشارية مجانية للشركات' ? 'طلب جلسة استشارية مجانية للشركات' : 'طلب تواصل جديد',
      ...(data.subject ? [`• الموضوع: ${data.subject}`] : []),
      `• نوع الدفعة: ${data.batch_type || data.cooperation_type || '—'}`,
      `• البرنامج المطلوب: ${data.service_type || '—'}`,
      `• الجهة: ${data.organization_name || '—'}`,
      `• الاسم والصفة: ${data.contact_name || '—'}`,
      `• الدولة: ${data.country || '—'}`,
      `• المدينة: ${data.city || '—'}`,
      `• عدد المتدربين المتوقع: ${data.teachers_count || data.team_size || '—'}`,
      `• البريد: ${data.email || '—'}`,
      `• الهاتف/واتساب: ${data.phone || '—'}`,
      data.notes ? `• ملاحظات: ${data.notes}` : ''
    ].filter(Boolean).join('\n');
  }
  if (eventType === 'order.paid') {
    return [
      '💳 *طلب كورس مدفوع جديد*',
      `• *رقم الطلب:* \`${data.merchant_order_id || '—'}\``,
      `• *المبلغ:* ${data.amount || 22} ${data.currency || 'USD'}`,
      `• *العميل:* ${data.customer_name || '—'} (${data.customer_email || '—'})`
    ].join('\n');
  }
  if (eventType === 'content.published') {
    return [
      '📝 *تم نشر مادة جديدة على الموقع*',
      `• *النوع:* ${data.type || 'article'}`,
      `• *العنوان:* ${data.title || '—'}`,
      `• *الرابط:* ${SITE_ORIGIN}/learn/${data.slug || ''}/`
    ].join('\n');
  }
  return `🔔 *حدث جديد (${eventType})*\n${JSON.stringify(data).slice(0, 300)}`;
}

async function sendTelegram(text, plain = false) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return skipped('telegram', 'telegram');

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        ...(plain ? {} : { parse_mode: 'Markdown' }),
        disable_web_page_preview: true
      }),
      signal: AbortSignal.timeout(5000)
    });
    return res.ok ? ok('telegram', 'telegram') : failed('telegram', 'telegram', `http_${res.status}`);
  } catch {
    return failed('telegram', 'telegram');
  }
}

/* البريد: SMTP أولاً، وعند فشله ينتقل إلى Resend كبديل (إن ضُبط) — لا يُعاد
   'skipped' صامتاً ولا يُكتفى بخطأ SMTP بينما يوجد بديل جاهز. */
async function sendEmail({ to, subject, html, intent }) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, EMAIL_FROM, RESEND_API_KEY } = process.env;

  async function tryResend() {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json', ...(intent ? { 'Idempotency-Key': intent } : {}) },
        body: JSON.stringify({
          from: EMAIL_FROM || 'نواف البوسطة <onboarding@resend.dev>',
          to: Array.isArray(to) ? to : [to],
          subject,
          html
        }),
        signal: AbortSignal.timeout(5000)
      });
      return res.ok ? 'ok' : `http_${res.status}`;
    } catch {
      return 'error';
    }
  }

  // 1. Direct private SMTP (Gmail, Zoho, Hostinger, cPanel, etc.)
  if (SMTP_HOST && SMTP_USER && SMTP_PASS) {
    try {
      const port = Number(SMTP_PORT) || 465;
      const transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port,
        secure: port === 465,
        ...(intent ? { connectionTimeout: 5000, greetingTimeout: 5000, socketTimeout: 5000 } : {}),
        auth: { user: SMTP_USER, pass: SMTP_PASS }
      });
      await transporter.sendMail({
        from: EMAIL_FROM || `نواف البوسطة <${SMTP_USER}>`,
        to,
        subject,
        html,
        ...(intent ? { messageId: `<${intent}@manasadigital.com>` } : {})
      });
      return ok('email', 'email', 'smtp:ok');
    } catch {
      // SMTP failed — fall through to Resend when configured, never silently.
      // A transport error may mean SMTP accepted the message but the acknowledgement was lost.
      // For workshop requests a second provider would risk duplicate delivery.
      if (RESEND_API_KEY && !intent) {
        const resendOutcome = await tryResend();
        return resendOutcome === 'ok'
          ? ok('email', 'email', 'smtp:error→resend:ok')
          : failed('email', 'email', `smtp:error→resend:${resendOutcome}`);
      }
      return failed('email', 'email', 'smtp:error');
    }
  }

  // 2. Resend API when no SMTP is configured at all.
  if (RESEND_API_KEY) {
    const resendOutcome = await tryResend();
    return resendOutcome === 'ok'
      ? ok('email', 'email', 'resend:ok')
      : failed('email', 'email', `resend:${resendOutcome}`);
  }

  return skipped('email', 'email');
}

async function sendWelcomeEmail(lead) {
  if (!lead || !lead.email || lead.email.endsWith('@lead.manasadigital.com')) return skipped('email', 'welcome_email', 'no-recipient');
  const chosen = lead.guideDownload && /^https:\/\//.test(lead.guideDownload)
    ? `<p><b>الدليل الذي اخترته${lead.guideTitle ? ` — «${escHtml(lead.guideTitle)}»` : ''}:</b></p><p><a href="${escHtml(lead.guideDownload)}">تحميل الدليل الآن</a></p>`
    : '';
  const html = `
    <div dir="rtl" style="font-family:Arial,sans-serif;line-height:1.8;color:#141414;max-width:600px;margin:auto;">
      <h2 style="color:#E31E24;">أهلاً بك ${escHtml(lead.name || '')} 👋</h2>
      <p>شكراً لتسجيلك في موقع <b>نواف البوسطة</b>.</p>
      ${chosen}
      <p>يمكنك تحميل الدليل العملي مباشرة من الروابط التالية:</p>
      <ul>
        <li><a href="${escHtml(SITE_ORIGIN + guideUrl('prompts'))}">تحميل دليل البرومبتات المجاني (PDF)</a></li>
        <li><a href="${escHtml(SITE_ORIGIN + guideUrl('worksheet'))}">فتح ورقة عمل تخطيط الحملة</a></li>
        <li><a href="${SITE_ORIGIN}/learn/">تصفح المقالات والأدلة المجانية</a></li>
      </ul>
      <p>لأي استفسار أو طلب تدريب، يمكنك الرد مباشرة على هذا البريد أو التواصل عبر <a href="https://wa.me/963985323170">واتساب</a>.</p>
    </div>`;
  const r = await sendEmail({
    to: lead.email,
    subject: 'دليلك المجاني للذكاء الاصطناعي جاهز — نواف البوسطة',
    html
  });
  return { ...r, role: 'welcome_email' };
}

async function sendOwnerEmailAlert(eventType, data) {
  const ownerEmail = process.env.OWNER_EMAIL || process.env.SMTP_USER;
  if (!ownerEmail) return skipped('email', 'owner_email');

  if (eventType === 'workshop.requested') {
    const service = data.service_type || '—';
    const batch = data.batch_type || data.cooperation_type || '';
    const r = await sendEmail({
      to: ownerEmail,
      subject: `طلب #${data.id || '—'}: ${batch ? batch + ' — ' : ''}${service} — ${data.organization_name || ''}`,
      intent: data.id ? `manasa-workshop-${data.id}-owner` : undefined,
      html: `<div dir="rtl" style="font-family:Arial,sans-serif;line-height:1.8;">
        <h3>طلب جديد #${escHtml(data.id || '—')}</h3>
        ${data.subject ? `<p><b>الموضوع:</b> ${escHtml(data.subject)}</p>` : ''}
        <p><b>نوع الدفعة:</b> ${escHtml(batch || '—')}</p>
        <p><b>البرنامج المطلوب:</b> ${escHtml(service)}</p>
        <p><b>الجهة:</b> ${escHtml(data.organization_name || '—')}</p>
        <p><b>الاسم والصفة:</b> ${escHtml(data.contact_name || '—')}</p>
        <p><b>الدولة:</b> ${escHtml(data.country || '—')}</p>
        <p><b>المدينة:</b> ${escHtml(data.city || '—')}</p>
        <p><b>عدد المتدربين المتوقع:</b> ${escHtml(data.teachers_count || data.team_size || '—')}</p>
        <p><b>البريد:</b> ${escHtml(data.email || '—')}</p>
        <p><b>الهاتف/واتساب:</b> ${escHtml(data.phone || '—')}</p>
        <p><b>ملاحظات:</b> ${escHtml(data.notes || '—')}</p>
      </div>`
    });
    return { ...r, role: 'owner_email' };
  }
  if (eventType === 'order.paid') {
    const r = await sendEmail({
      to: ownerEmail,
      subject: `طلب كورس مدفوع جديد: ${data.merchant_order_id || ''}`,
      html: `<div dir="rtl" style="font-family:Arial,sans-serif;line-height:1.8;">
        <h3>تم استلام طلب مدفوع</h3>
        <p><b>رقم الطلب:</b> ${data.merchant_order_id || '—'}</p>
        <p><b>المبلغ:</b> ${data.amount || 22} ${data.currency || 'USD'}</p>
        <p><b>العميل:</b> ${data.customer_name || '—'} (${data.customer_email || '—'})</p>
      </div>`
    });
    return { ...r, role: 'owner_email' };
  }
  return skipped('email', 'owner_email', 'not-applicable');
}

/* تسجيل النتيجة في automation_events. القيد في قاعدة البيانات يسمح فقط
   بـ ('pending','dispatched','skipped','failed')، لذلك يُسجَّل الفشل الجزئي
   كـ 'dispatched' مع تفصيل القنوات كاملاً في webhook_response — أما النتيجة
   الحقيقية ('ok'|'partial'|'failed'|'skipped') فتعود للمتصل وللـ API.
   الـ PATCH قد يسبق صف الـ trigger (يُنشأ بعد الإدخال مباشرة): إن لم يطابق
   أي صف يُعاد بعد 600ms، وإن تعذّر نهائياً يُنشأ الصف مباشرة. لا صمت هنا:
   أي فشل في التسجيل يُسجَّل في سجل الخادم. */
async function recordAutomationEvent(entityTable, entityId, eventType, dbStatus, summary) {
  const filter = `automation_events?entity_table=eq.${encodeURIComponent(entityTable)}&entity_id=eq.${encodeURIComponent(entityId)}&event_type=eq.${encodeURIComponent(eventType)}`;
  const body = { webhook_status: dbStatus, webhook_response: summary.slice(0, 500) };
  const patchOpts = { method: 'PATCH', useSecret: true, headers: { Prefer: 'return=representation' }, body };
  try {
    let res = await supabaseFetch(filter, patchOpts);
    if (res.ok && Array.isArray(res.data) && res.data.length > 0) return true;
    await new Promise(r => setTimeout(r, 600));
    res = await supabaseFetch(filter, patchOpts);
    if (res.ok && Array.isArray(res.data) && res.data.length > 0) return true;
    // No trigger row exists (yet) — create the log row directly.
    const created = await supabaseFetch('automation_events', {
      method: 'POST',
      useSecret: true,
      headers: { Prefer: 'return=representation' },
      body: { event_type: eventType, entity_table: entityTable, entity_id: entityId, payload: {}, ...body }
    });
    if (created.ok && Array.isArray(created.data) && created.data.length > 0) return true;
    console.error('[automation] could not record automation event', { eventType, entityTable, entityId, dbStatus });
    return false;
  } catch (err) {
    console.error('[automation] failed to record automation event', { eventType, entityTable, entityId, error: String(err && err.message || err) });
    return false;
  }
}

async function dispatchAutomation(eventType, entityTable, payload) {
  const workshop = eventType === 'workshop.requested';
  const tasks = [sendTelegram(formatTelegramMessage(eventType, payload || {}), workshop)];
  if (eventType === 'lead.created') {
    tasks.push(sendWelcomeEmail(payload));
  }
  if (eventType === 'workshop.requested' || eventType === 'order.paid') {
    tasks.push(sendOwnerEmailAlert(eventType, payload || {}));
  }

  const webhookUrl = process.env.AUTOMATION_WEBHOOK_URL || (eventType === 'lead.created' ? process.env.CAMPAIGN_LEADS_WEBHOOK : '');
  const webhookToken = process.env.AUTOMATION_WEBHOOK_TOKEN || (eventType === 'lead.created' ? process.env.CAMPAIGN_LEADS_TOKEN : '');
  if (webhookUrl) {
    tasks.push(
      fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(webhookToken ? { Authorization: `Bearer ${webhookToken}` } : {}),
          ...(workshop && payload?.id ? { 'Idempotency-Key': `manasa-workshop-${payload.id}-webhook` } : {})
        },
        body: JSON.stringify({ event: eventType, table: entityTable, data: payload, timestamp: new Date().toISOString() }),
        signal: AbortSignal.timeout(5000)
      })
        .then(r => (r.ok ? ok('webhook', 'webhook') : failed('webhook', 'webhook', `http_${r.status}`)))
        .catch(() => failed('webhook', 'webhook'))
    );
  }

  let results;
  try {
    results = await Promise.all(tasks);
  } catch (err) {
    // A channel must never take the whole dispatch down with it.
    console.error('[automation] dispatch threw', { eventType, error: String(err && err.message || err) });
    results = [failed('telegram', 'telegram', 'error')];
  }

  const attempted = results.filter(r => r.status !== 'skipped');
  const succeeded = attempted.filter(r => r.status === 'ok');
  const failedList = attempted.filter(r => r.status === 'failed');
  const missing = results
    .filter(r => r.status === 'skipped' && r.detail === 'missing-config')
    .map(r => r.role || r.channel);
  const status = attempted.length === 0 ? 'skipped'
    : failedList.length === 0 ? 'ok'
    : succeeded.length === 0 ? 'failed' : 'partial';
  const summary = results.map(r => `${r.role || r.channel}:${r.detail || r.status}`).join(' | ');
  // DB check constraint allows only pending/dispatched/skipped/failed.
  const dbStatus = status === 'ok' || status === 'partial' ? 'dispatched' : status;

  if (missing.length) {
    console.error('[automation] channel skipped — missing configuration', { event: eventType, channels: missing });
  }
  if (failedList.length) {
    console.error('[automation] channel failure', { event: eventType, channels: failedList.map(r => `${r.role || r.channel}:${r.detail}`) });
  }
  if (status === 'failed' || status === 'skipped') {
    console.error('[automation] NO channel delivered', { event: eventType, entityTable, status, summary });
  }

  let logged = false;
  if (getConfig(true).hasSecret && payload && payload.id) {
    logged = await recordAutomationEvent(entityTable, payload.id, eventType, dbStatus, summary);
  }

  return {
    dispatched: succeeded.length > 0,
    status,
    dbStatus,
    results,
    summary,
    failedChannels: failedList.map(r => r.role || r.channel),
    missingConfig: missing,
    logged
  };
}

module.exports = { dispatchAutomation, sendTelegram, sendEmail };
