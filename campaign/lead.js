const form = document.querySelector('#lead');
const statusMessage = document.querySelector('#status');
const download = document.querySelector('#download');
const button = form.querySelector('button');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  data.lang = document.documentElement.lang;
  data.consent = form.elements.consent.checked;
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
    statusMessage.textContent = 'تم التسجيل. فيك تحمّل الدليل من الزر بالأسفل.';
    window.dataLayer = window.dataLayer || []; window.dataLayer.push({ event: 'generate_lead', campaign: 'campaign-guide' });
    download.hidden = false;
    download.focus();
  } catch {
    statusMessage.textContent = 'ما قدرنا نسجّل طلبك حالياً. جرّب مرة تانية بعد شوي.';
    button.disabled = false;
  }
});
