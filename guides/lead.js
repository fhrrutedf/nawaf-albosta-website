// Shared guide-landing form handler. Each guide page sets
// data-guide="<slug>" on the form; the slug is the campaign value and
// must exist in lib/guides.js. Reused by every future guide page.
const form = document.querySelector('#lead');
const statusMessage = document.querySelector('#status');
const download = document.querySelector('#download');
const button = form.querySelector('button[type=submit]');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  data.consent = form.elements.consent.checked;
  data.campaign = form.dataset.guide;
  data.source = new URLSearchParams(location.search).get('utm_source');
  button.disabled = true;
  statusMessage.textContent = 'عم نسجّل طلبك…';
  try {
    const response = await fetch('/api/campaign-lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok || !result.ok || !result.download) throw new Error('Lead not saved');
    download.href = result.download;
    statusMessage.textContent = 'تم التسجيل. حمّل الدليل من الزر بالأسفل.';
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'generate_lead', campaign: data.campaign });
    download.hidden = false;
    download.focus();
  } catch {
    statusMessage.textContent = 'ما قدرنا نسجّل طلبك حالياً. جرّب مرة تانية بعد شوي.';
    button.disabled = false;
  }
});
