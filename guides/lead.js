// Shared guide-landing form handler. Each guide page sets
// data-guide="<slug>" on the form; the slug is the campaign value and
// must exist in lib/guides.js. Reused by every future guide page.
//
// The form adapts to the visitor type (شركة/معهد/فرد): sections marked
// data-role-section="<role>" show only for that role, with their inputs
// disabled otherwise so they never submit. One flexible contact field
// lets the visitor choose WhatsApp or email — a company owner may not
// share a personal WhatsApp number.
const form = document.querySelector('#lead');
const statusMessage = document.querySelector('#status');
const download = document.querySelector('#download');
const button = form.querySelector('button[type=submit]');
const roleSelect = form.elements.role;
const contactInput = form.elements.contact;
const contactLabel = document.querySelector('#contactLabel');

function syncRoleSections() {
  form.querySelectorAll('[data-role-section]').forEach((section) => {
    const active = section.dataset.roleSection === roleSelect.value;
    section.hidden = !active;
    section.querySelectorAll('input, select, textarea').forEach((field) => {
      field.disabled = !active;
    });
  });
}

function syncContactField() {
  const type = form.elements.contactType.value;
  if (type === 'email') {
    contactInput.type = 'email';
    contactInput.autocomplete = 'email';
    contactInput.placeholder = 'name@company.com';
    contactLabel.textContent = 'الإيميل';
  } else {
    contactInput.type = 'tel';
    contactInput.autocomplete = 'tel';
    contactInput.placeholder = '+963 ...';
    contactLabel.textContent = 'رقم الواتساب';
  }
}

if (roleSelect) {
  roleSelect.addEventListener('change', syncRoleSections);
  syncRoleSections();
}
if (contactInput && form.elements.contactType) {
  form.querySelectorAll('input[name=contactType]').forEach((radio) => {
    radio.addEventListener('change', syncContactField);
  });
  syncContactField();
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  data.consent = form.elements.consent.checked;
  data.campaign = form.dataset.guide;
  data.source = new URLSearchParams(location.search).get('utm_source');
  // Send the chosen contact under its own key; the API validates it
  // according to contactType and stores the choice with the lead.
  if (data.contactType === 'email') data.email = data.contact;
  else if (data.contactType === 'whatsapp') data.whatsapp = data.contact;
  delete data.contact;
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
