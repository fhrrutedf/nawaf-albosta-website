(() => {
  const form = document.querySelector('[data-sector-request]');
  if (!form) return;
  const en = document.documentElement.lang === 'en';
  const institute = form.dataset.sectorRequest === 'institute';
  const h = form.querySelector('h2');
  const b = form.querySelector('button[type=submit]');
  const status = form.querySelector('[role=status]');
  const alt = form.querySelector('[data-sector-alt]');
  const fields = form.elements;
  const consultation = 'جلسة استشارية مجانية للشركات';
  const t = (ar, eng) => (en ? eng : ar);
  let pending = null, busy = false;
  const setStatus = (ar, eng) => { status.textContent = t(ar, eng); };

  // وسيلة التواصل: للشركات يجب إدخال بيانات الوسيلة المفضلة على الأقل؛
  // للمعاهد يكفي الهاتف أو البريد كما كان.
  function validContact() {
    const phone = fields.phone.value.trim(), email = fields.email.value.trim();
    if (institute) {
      fields.phone.setCustomValidity(!phone && !email
        ? t('أدخل رقم هاتف أو بريداً إلكترونياً.', 'Enter a phone number or email.') : '');
      return;
    }
    const pref = form.querySelector('input[name=preferred_contact]:checked')?.value || 'whatsapp';
    fields.phone.setCustomValidity(pref === 'whatsapp' && !phone
      ? t('أدخل رقم واتساب، أو غيّر وسيلة التواصل المفضلة إلى البريد.', 'Enter your WhatsApp number, or switch the preferred method to email.') : '');
    fields.email.setCustomValidity(pref === 'email' && !email
      ? t('أدخل البريد الإلكتروني، أو غيّر وسيلة التواصل المفضلة إلى واتساب.', 'Enter your email, or switch the preferred method to WhatsApp.') : '');
  }
  form.addEventListener('input', validContact);
  form.addEventListener('change', validContact);
  validContact();

  function pick(name, value) {
    const field = fields[name];
    if (field?.options && [...field.options].some(o => o.value === value)) field.value = value;
    validContact();
  }
  // تحديد تلقائي من روابط مباشرة: /companies?service=<قيمة الخدمة>#companies-form
  // أو ?interest= بنفس القيمة. القيم غير المعروفة تُتجاهل.
  try {
    const params = new URLSearchParams(location.search);
    const wanted = params.get('service') || params.get('interest');
    if (wanted && !institute) pick('service_type', wanted);
  } catch {}
  // تحديد تلقائي من أزرار الأقسام داخل الصفحة (data-service / data-batch).
  for (const a of document.querySelectorAll('a[href="#' + form.id + '"]')) {
    a.addEventListener('click', e => {
      if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (a.hasAttribute('data-batch')) pick('batch_type', a.dataset.batch);
      if (a.hasAttribute('data-service')) pick('service_type', a.dataset.service);
      if (location.hash !== '#' + form.id) history.pushState(null, '', '#' + form.id);
      form.scrollIntoView({ block: 'start' });
      h.focus({ preventScroll: true });
    });
  }

  function showAlt() {
    if (!alt) return;
    const service = fields.service_type?.value || '';
    const msg = en
      ? `Hello Nawaf, I tried to send a request from the website (${service}) and would like to continue here.`
      : `مرحباً نواف، حاولت إرسال طلب من الموقع (${service}) وأريد المتابعة من هنا.`;
    alt.innerHTML = '';
    const link = document.createElement('a');
    link.href = 'https://wa.me/963985323170?text=' + encodeURIComponent(msg);
    link.target = '_blank'; link.rel = 'noopener';
    link.textContent = t('أو أكمل طلبك مباشرة عبر واتساب', 'Or complete your request directly on WhatsApp');
    alt.append(link);
    alt.hidden = false;
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (busy) return;
    validContact();
    if (!form.reportValidity()) return;
    const payload = { channel: 'web' };
    const names = institute
      ? ['contact_name', 'organization_name', 'service_type', 'phone', 'email', 'notes', 'website', 'batch_type', 'country']
      : ['contact_name', 'organization_name', 'country', 'service_type', 'phone', 'email', 'notes',
         'employees', 'department', 'sector', 'preferred_time', 'systems', 'website'];
    for (const n of names) if (fields[n]) payload[n] = fields[n].value.trim();
    if (!institute) payload.preferred_contact = form.querySelector('input[name=preferred_contact]:checked')?.value || 'whatsapp';
    payload.consent = fields.consent ? fields.consent.checked : true;
    if (payload.contact_name.length < 2 || payload.organization_name.length < 2) {
      setStatus('أدخل الاسم واسم الجهة بشكل كامل.', 'Enter your full name and organization name.');
      return;
    }
    const raw = JSON.stringify(payload);
    busy = true; b.disabled = true; form.setAttribute('aria-busy', 'true');
    if (alt) alt.hidden = true;
    setStatus('جارٍ حفظ الطلب…', 'Saving your request…');
    try {
      if (!pending || pending.raw !== raw) pending = { raw, id: crypto.randomUUID() };
      if (pending.conflict) {
        setStatus('تعارض الطلب مع طلب سابق. تواصل معنا للتحقق.', 'This request conflicts with an earlier one. Contact us to check.');
        showAlt();
        return;
      }
      const res = await fetch(form.getAttribute('action'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': pending.id },
        body: raw
      });
      if (res.status === 409) {
        pending.conflict = true;
        setStatus('تعارض الطلب مع طلب سابق. تواصل معنا للتحقق.', 'This request conflicts with an earlier one. Contact us to check.');
        showAlt();
        return;
      }
      const data = await res.json().catch(() => null);
      // النجاح يُعلن فقط بعد تأكيد الحفظ من الخادم.
      if (!res.ok || data?.ok !== true || data.request_id == null) throw new Error('not confirmed');
      if (institute) {
        setStatus('استلمنا طلبك وسنتواصل معك.', 'We received your request and will follow up.');
      } else if (payload.service_type === consultation) {
        setStatus('تم استلام طلبك بنجاح، وسنتواصل معك لتنسيق الخطوة التالية. لم يُحجز موعد بعد؛ سنؤكد الوقت معك.',
          'Your request was received successfully, and we will contact you to arrange the next step. No appointment is booked yet; we will confirm the time with you.');
      } else {
        setStatus('تم استلام طلبك بنجاح، وسنتواصل معك لتنسيق الخطوة التالية.',
          'Your request was received successfully, and we will contact you to arrange the next step.');
      }
      if (!data.replayed) {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: 'workshop_request', service: payload.service_type });
      }
      pending = null;
      form.reset();
      validContact();
    } catch {
      // الفشل: البيانات تبقى كما هي في النموذج، مع بديل تواصل مباشر.
      setStatus('تعذّر تأكيد حفظ الطلب حالياً. بياناتك ما تزال في النموذج — أعد المحاولة دون إعادة تعبئتها، أو أكمل عبر واتساب.',
        'We could not confirm saving your request. Your details are still in the form — retry without re-entering them, or continue on WhatsApp.');
      showAlt();
    } finally {
      busy = false; b.disabled = false; form.removeAttribute('aria-busy');
    }
  });
})();
