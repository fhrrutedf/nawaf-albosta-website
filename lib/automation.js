const { supabaseFetch, getConfig } = require('./supabase');

const SITE_ORIGIN = 'https://nawaf-albosta-website.vercel.app';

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
      '🏫 *طلب ورشة تدريبية جديد*',
      `• *الجهة:* ${data.organization_name || '—'}`,
      `• *المدينة:* ${data.city || '—'}`,
      `• *عدد المعلمين:* ${data.teachers_count || '—'}`,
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

async function sendWelcomeEmail(lead) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !lead || !lead.email) return 'email:skipped';

  const from = process.env.EMAIL_FROM || 'نواف البوسطة <onboarding@resend.dev>';
  const html = `
    <div dir="rtl" style="font-family:Arial,sans-serif;line-height:1.8;color:#141414;max-width:600px;margin:auto;">
      <h2 style="color:#E31E24;">أهلاً بك ${lead.name || ''} 👋</h2>
      <p>شكراً لتسجيلك في موقع <b>نواف البوسطة</b>.</p>
      <p>يمكنك تحميل الدليل العملي مباشرة من الروابط التالية:</p>
      <ul>
        <li><a href="${SITE_ORIGIN}/assets/ai-prompts-guide.pdf">تحميل دليل البرومبتات المجاني (PDF)</a></li>
        <li><a href="${SITE_ORIGIN}/campaign/guide.html">فتح ورقة عمل تخطيط الحملة</a></li>
        <li><a href="${SITE_ORIGIN}/learn/">تصفح المقالات والأدلة المجانية</a></li>
      </ul>
      <p>لأي استفسار أو طلب تدريب، يمكنك الرد مباشرة أو التواصل عبر <a href="https://wa.me/963985323170">واتساب</a>.</p>
    </div>`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from,
        to: [lead.email],
        subject: 'دليلك المجاني للذكاء الاصطناعي جاهز — نواف البوسطة',
        html
      }),
      signal: AbortSignal.timeout(5000)
    });
    return res.ok ? 'email:ok' : `email:http_${res.status}`;
  } catch {
    return 'email:error';
  }
}

async function dispatchAutomation(eventType, entityTable, payload) {
  const tasks = [sendTelegram(formatTelegramMessage(eventType, payload || {}))];
  if (eventType === 'lead.created') {
    tasks.push(sendWelcomeEmail(payload));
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

module.exports = { dispatchAutomation, sendTelegram };
