const { guideUrl } = require('./guide-download');
const nodemailer = require('nodemailer');
const { supabaseFetch, getConfig } = require('./supabase');

const SITE_ORIGIN = 'https://manasadigital.com';
const escHtml = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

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
      '🏫 *طلب تعاون تدريبي جديد*',
      `• *نوع الدفعة:* ${data.batch_type || data.cooperation_type || '—'}`,
      `• *البرنامج المطلوب:* ${data.service_type || '—'}`,
      `• *الجهة:* ${data.organization_name || '—'}`,
      `• *الاسم والصفة:* ${data.contact_name || '—'}`,
      `• *الدولة:* ${data.country || '—'}`,
      `• *المدينة:* ${data.city || '—'}`,
      `• *عدد المتدربين المتوقع:* ${data.teachers_count || data.team_size || '—'}`,
      `• *البريد:* ${data.email || '—'}`,
      `• *الهاتف/واتساب:* ${data.phone || '—'}`,
      data.notes ? `• *ملاحظات:* ${data.notes}` : ''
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

async function sendTelegram(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return 'telegram:skipped';

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'Markdown',
        disable_web_page_preview: true
      }),
      signal: AbortSignal.timeout(5000)
    });
    return res.ok ? 'telegram:ok' : `telegram:http_${res.status}`;
  } catch {
    return 'telegram:error';
  }
}

async function sendEmail({ to, subject, html }) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, EMAIL_FROM, RESEND_API_KEY } = process.env;

  // 1. Direct private SMTP (Gmail, Zoho, Hostinger, cPanel, etc.)
  if (SMTP_HOST && SMTP_USER && SMTP_PASS) {
    try {
      const port = Number(SMTP_PORT) || 465;
      const transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port,
        secure: port === 465,
        auth: { user: SMTP_USER, pass: SMTP_PASS }
      });
      await transporter.sendMail({
        from: EMAIL_FROM || `نواف البوسطة <${SMTP_USER}>`,
        to,
        subject,
        html
      });
      return 'smtp:ok';
    } catch {
      return 'smtp:error';
    }
  }

  // 2. Fallback to Resend API if configured
  if (RESEND_API_KEY) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: EMAIL_FROM || 'نواف البوسطة <onboarding@resend.dev>',
          to: Array.isArray(to) ? to : [to],
          subject,
          html
        }),
        signal: AbortSignal.timeout(5000)
      });
      return res.ok ? 'resend:ok' : `resend:http_${res.status}`;
    } catch {
      return 'resend:error';
    }
  }

  return 'email:skipped';
}

async function sendWelcomeEmail(lead) {
  if (!lead || !lead.email) return 'email:skipped';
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
  return sendEmail({
    to: lead.email,
    subject: 'دليلك المجاني للذكاء الاصطناعي جاهز — نواف البوسطة',
    html
  });
}

async function sendOwnerEmailAlert(eventType, data) {
  const ownerEmail = process.env.OWNER_EMAIL || process.env.SMTP_USER;
  if (!ownerEmail) return 'owner_email:skipped';

  if (eventType === 'workshop.requested') {
    const service = data.service_type || '—';
    const batch = data.batch_type || data.cooperation_type || '';
    return sendEmail({
      to: ownerEmail,
      subject: `طلب تعاون جديد: ${batch ? batch + ' — ' : ''}${service} — ${data.organization_name || ''}`,
      html: `<div dir="rtl" style="font-family:Arial,sans-serif;line-height:1.8;">
        <h3>طلب تعاون تدريبي جديد</h3>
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
  }
  if (eventType === 'order.paid') {
    return sendEmail({
      to: ownerEmail,
      subject: `طلب كورس مدفوع جديد: ${data.merchant_order_id || ''}`,
      html: `<div dir="rtl" style="font-family:Arial,sans-serif;line-height:1.8;">
        <h3>تم استلام طلب مدفوع</h3>
        <p><b>رقم الطلب:</b> ${data.merchant_order_id || '—'}</p>
        <p><b>المبلغ:</b> ${data.amount || 22} ${data.currency || 'USD'}</p>
        <p><b>العميل:</b> ${data.customer_name || '—'} (${data.customer_email || '—'})</p>
      </div>`
    });
  }
  return 'owner_email:skipped';
}

async function dispatchAutomation(eventType, entityTable, payload) {
  const tasks = [sendTelegram(formatTelegramMessage(eventType, payload || {}))];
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
          ...(webhookToken ? { Authorization: `Bearer ${webhookToken}` } : {})
        },
        body: JSON.stringify({ event: eventType, table: entityTable, data: payload, timestamp: new Date().toISOString() }),
        signal: AbortSignal.timeout(5000)
      })
        .then(r => (r.ok ? 'webhook:ok' : `webhook:http_${r.status}`))
        .catch(() => 'webhook:error')
    );
  }

  const results = await Promise.all(tasks);
  const hasSuccess = results.some(r => r.endsWith(':ok'));
  const hasFailure = results.some(r => r.includes(':http_') || r.endsWith(':error'));
  const status = hasSuccess ? 'dispatched' : hasFailure ? 'failed' : 'skipped';
  const summary = results.join(' | ');

  if (getConfig(true).hasSecret && payload && payload.id) {
    await supabaseFetch(
      `automation_events?entity_table=eq.${encodeURIComponent(entityTable)}&entity_id=eq.${encodeURIComponent(payload.id)}&event_type=eq.${encodeURIComponent(eventType)}`,
      {
        method: 'PATCH',
        useSecret: true,
        body: { webhook_status: status, webhook_response: summary.slice(0, 500) }
      }
    ).catch(() => {});
  }

  return { dispatched: hasSuccess, status, summary };
}

module.exports = { dispatchAutomation, sendTelegram, sendEmail };
