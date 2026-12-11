/* A key represents an intentional request, not the visitor. A network retry
   keeps the key; a changed payload or confirmed save ends the previous intent.
   sessionStorage holds a one-way fingerprint and opaque key, never the form. */
(() => {
  const active = new Map();
  const prefix = 'manasa-intake-v2:';
  function persisted(scope) {
    try { return JSON.parse(sessionStorage.getItem(prefix + scope)); } catch { return null; }
  }
  function retain(scope, value) {
    active.set(scope, value);
    try { sessionStorage.setItem(prefix + scope, JSON.stringify(value)); } catch {}
  }
  function clear(scope) {
    active.delete(scope);
    try { sessionStorage.removeItem(prefix + scope); } catch {}
  }
  function enhance(form) {
    if (!form || form.elements.website) return;
    const trap = document.createElement('input');
    trap.type = 'text';
    trap.name = 'website';
    trap.autocomplete = 'off';
    trap.tabIndex = -1;
    trap.hidden = true;
    trap.setAttribute('aria-hidden', 'true');
    form.append(trap);
  }
  async function send(form, input) {
    const scope = location.pathname + ':' + form.id;
    const body = JSON.stringify({ ...input, website: form.elements.website?.value || '' });
    const sha = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(body));
    const hash = [...new Uint8Array(sha)].map(b => b.toString(16).padStart(2, '0')).join('');
    const previous = active.get(scope) || persisted(scope);
    const current = previous?.hash === hash ? previous : { hash, key: crypto.randomUUID() };
    if (current.conflict) throw new Error('تعارض الطلب مع طلب سابق. تواصل معنا للتحقق بدلاً من إعادة الإرسال.');
    retain(scope, current);
    const res = await fetch('/api/workshop-request', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': current.key }, body
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || data?.ok !== true || data.request_id == null) {
      // A server-confirmed conflict is the only circumstance where reusing the
      // same key cannot recover. Do not retry automatically.
      if (res.status === 409) retain(scope, { ...current, conflict: true });
      throw new Error(typeof data?.error === 'string' ? data.error : 'تعذّر تأكيد الاستلام. حاول مجدداً دون إعادة تعبئة البيانات.');
    }
    clear(scope);
    return data;
  }
  window.ManasaRequestIntent = { send, enhance };
})();
