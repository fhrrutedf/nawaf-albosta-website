const form = document.getElementById('consult-form');
const fields = form.elements;
const service = fields.consultation_service;
const channel = fields.preferred_contact;
const status = document.getElementById('consult-status');
const send = form.querySelector('button[type=submit]');
let intent;
for (const [code, labels] of Object.entries(consultationServices)) {
  service.add(new Option(labels[0], code));
}
const selected = new URLSearchParams(location.search).get('service');
if (Object.hasOwn(consultationServices, selected)) service.value = selected;
function updateService() {
  const [, , context, technical] = consultationServices[service.value];
  document.getElementById('context-label').textContent = context;
  document.getElementById('technical-label').textContent = technical;
}
function updateChannel() {
  const email = channel.value === 'email';
  for (const [input, id, enabled] of [[fields.phone,'via-phone',!email],[fields.email,'via-email',email]]) {
    input.required = enabled;
    input.disabled = !enabled;
    document.getElementById(id).hidden = !enabled;
  }
}
service.addEventListener('change', () => {
  fields.service_context.value = fields.technical.value = '';
  updateService();
});
channel.addEventListener('change', updateChannel);
updateService();
updateChannel();
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (send.disabled) return;
  const body = JSON.stringify({
    ...Object.fromEntries(new FormData(form)), consent: fields.consent.checked,
    marketing_consent: fields.marketing_consent.checked
  });
  if (intent?.body !== body) intent = { body, key: crypto.randomUUID() };
  send.disabled = true;
  status.textContent = 'جارٍ حفظ الطلب…';
  try {
    const response = await fetch(form.action, { method: 'POST', headers: {
      'Content-Type': 'application/json', 'Idempotency-Key': intent.key
    }, body });
    const data = await response.json();
    if (!response.ok || !data.ok) {
      status.textContent = data.error || 'تعذّر حفظ الطلب. أعد المحاولة.';
      fields.namedItem(data.field)?.focus();
      return;
    }
    status.textContent = 'استلمنا طلبك للمراجعة. رقم الطلب ' + data.request_id;
    intent = null;
    form.reset();
    updateChannel();
    updateService();
  } catch {
    status.textContent = 'تعذّر تأكيد الاستلام. أعد المحاولة دون إعادة تعبئة الطلب.';
  } finally { send.disabled = false; }
});
