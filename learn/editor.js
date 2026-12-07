const form = document.querySelector('#publish');
const preview = document.querySelector('#preview');
const statusEl = document.querySelector('#status');
const result = document.querySelector('#result');
const submitBtn = document.querySelector('#submitBtn');
const editorHeading = document.querySelector('#editorHeading');
const editBanner = document.querySelector('#editBanner');
const editBannerText = document.querySelector('#editBannerText');
const cancelEditBtn = document.querySelector('#cancelEdit');
const contentList = document.querySelector('#contentList');
const refreshBtn = document.querySelector('#refreshList');
const loadCrmBtn = document.querySelector('#loadCrmBtn');
const crmStatus = document.querySelector('#crmStatus');

const typeLabels = { article: 'مقال', guide: 'دليل', course: 'كورس' };
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let editingSlug = null;
let slugTouched = false;

const faqBuilder = document.querySelector('#faqBuilder');
const addFaqBtn = document.querySelector('#addFaqBtn');
const metaTitleInput = document.querySelector('#fMetaTitle');
const metaDescInput = document.querySelector('#fMetaDesc');

function updateCounters() {
  const mt = document.querySelector('#cntMetaTitle');
  const md = document.querySelector('#cntMetaDesc');
  if (mt && metaTitleInput) mt.textContent = `(${metaTitleInput.value.length} / 60)`;
  if (md && metaDescInput) md.textContent = `(${metaDescInput.value.length} / 160)`;
}

function addFaqRow(q = '', a = '') {
  if (!faqBuilder) return;
  const row = document.createElement('div');
  row.className = 'faq-row';
  row.style.cssText = 'background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:10px;display:grid;gap:8px;';

  const qInput = document.createElement('input');
  qInput.type = 'text';
  qInput.placeholder = 'السؤال';
  qInput.value = q;
  qInput.className = 'faq-q';

  const aInput = document.createElement('textarea');
  aInput.rows = 2;
  aInput.placeholder = 'الإجابة';
  aInput.value = a;
  aInput.className = 'faq-a';

  const delBtn = document.createElement('button');
  delBtn.type = 'button';
  delBtn.className = 'danger';
  delBtn.textContent = 'حذف السؤال';
  delBtn.style.cssText = 'margin:0;padding:5px 10px;font-size:12.5px;justify-self:start;';
  delBtn.addEventListener('click', () => row.remove());

  row.append(qInput, aInput, delBtn);
  faqBuilder.append(row);
}

function collectFaqs() {
  if (!faqBuilder) return [];
  return Array.from(faqBuilder.querySelectorAll('.faq-row')).map(row => ({
    q: row.querySelector('.faq-q').value.trim(),
    a: row.querySelector('.faq-a').value.trim()
  })).filter(f => f.q && f.a);
}

if (addFaqBtn) addFaqBtn.addEventListener('click', () => addFaqRow());
if (metaTitleInput) metaTitleInput.addEventListener('input', updateCounters);
if (metaDescInput) metaDescInput.addEventListener('input', updateCounters);

form.elements.slug.addEventListener('input', () => { slugTouched = true; });
form.elements.title.addEventListener('input', () => {
  if (editingSlug || slugTouched) return;
  const ascii = form.elements.title.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  if (ascii) form.elements.slug.value = ascii;
});

function updateStats(entries) {
  document.querySelector('#statTotal').textContent = entries.length;
  document.querySelector('#statArticles').textContent = entries.filter(e => e.type === 'article').length;
  document.querySelector('#statGuides').textContent = entries.filter(e => e.type === 'guide').length;
  document.querySelector('#statCourses').textContent = entries.filter(e => e.type === 'course').length;
}

function setEditMode(entry) {
  if (!entry) {
    editingSlug = null;
    slugTouched = false;
    form.elements.slug.readOnly = false;
    editorHeading.textContent = 'نشر مادة جديدة';
    submitBtn.textContent = 'نشر المادة';
    editBanner.hidden = true;
    form.reset();
    if (faqBuilder) faqBuilder.innerHTML = '';
    updateCounters();
    return;
  }
  editingSlug = entry.slug;
  form.elements.type.value = entry.type || 'article';
  form.elements.slug.value = entry.slug;
  form.elements.slug.readOnly = true;
  form.elements.title.value = entry.title || '';
  form.elements.description.value = entry.description || '';
  form.elements.body.value = entry.body || '';
  form.elements.link.value = entry.link || '';
  if (form.elements.cover_image) form.elements.cover_image.value = entry.cover_image || '';
  if (form.elements.cover_alt) form.elements.cover_alt.value = entry.cover_alt || '';
  if (form.elements.og_image) form.elements.og_image.value = entry.og_image || '';
  if (form.elements.meta_title) form.elements.meta_title.value = entry.meta_title || '';
  if (form.elements.meta_description) form.elements.meta_description.value = entry.meta_description || '';
  if (form.elements.tldr) form.elements.tldr.value = entry.tldr || '';
  if (form.elements.price) form.elements.price.value = entry.price || '';
  if (faqBuilder) {
    faqBuilder.innerHTML = '';
    (Array.isArray(entry.faqs) ? entry.faqs : []).forEach(f => addFaqRow(f.q, f.a));
  }
  updateCounters();
  editorHeading.textContent = 'تعديل المادة';
  submitBtn.textContent = 'حفظ التعديلات';
  editBannerText.textContent = `جاري تعديل: ${entry.slug}`;
  editBanner.hidden = false;
  form.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderList(entries) {
  updateStats(entries);
  if (!entries.length) {
    contentList.innerHTML = '<p>لا يوجد محتوى منشور بعد.</p>';
    return;
  }
  contentList.innerHTML = '';
  entries.forEach(entry => {
    const card = document.createElement('div');
    card.className = 'content-item';

    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.textContent = `${typeLabels[entry.type] || 'محتوى'} · ${entry.date || ''}`;

    const title = document.createElement('h3');
    title.textContent = entry.title;

    const desc = document.createElement('p');
    desc.textContent = entry.description;

    const actions = document.createElement('div');
    actions.className = 'item-actions';

    const viewLink = document.createElement('a');
    viewLink.className = 'button secondary';
    viewLink.href = entry.path || `/learn/${entry.slug}/`;
    viewLink.target = '_blank';
    viewLink.rel = 'noopener';
    viewLink.textContent = 'عرض';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'secondary';
    editBtn.textContent = 'تعديل';
    editBtn.addEventListener('click', () => setEditMode(entry));

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'danger';
    delBtn.textContent = 'حذف';
    delBtn.addEventListener('click', () => deleteEntry(entry.slug, entry.title));

    actions.append(viewLink, editBtn, delBtn);
    card.append(badge, title, desc, actions);
    contentList.append(card);
  });
}

async function loadContent() {
  try {
    const res = await fetch('/api/content-page?kind=json', { cache: 'no-store' });
    if (!res.ok) throw new Error();
    const data = await res.json();
    renderList(data.entries || []);
  } catch {
    contentList.innerHTML = '<p>تعذّر تحميل قائمة المحتوى. تأكّد من النشر على Vercel.</p>';
  }
}

async function deleteEntry(slug, title) {
  const password = form.elements.password.value;
  if (!password) {
    statusEl.textContent = 'أدخل كلمة مرور النشر في النموذج أولاً لتأكيد الحذف.';
    form.elements.password.focus();
    return;
  }
  if (!confirm(`هل أنت متأكد من حذف «${title}»؟`)) return;
  statusEl.textContent = 'جاري حذف المادة…';
  try {
    const response = await fetch('/api/publish-content', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + password },
      body: JSON.stringify({ slug })
    });
    const data = await response.json();
    if (!response.ok) throw Error(data.error || 'تعذّر الحذف.');
    statusEl.textContent = 'تم حذف المادة بنجاح.';
    if (editingSlug === slug) setEditMode(null);
    await loadContent();
  } catch (err) {
    statusEl.textContent = err.message;
  }
}

function makeStatusSelect(table, id, current, options) {
  const sel = document.createElement('select');
  sel.style.width = 'auto';
  sel.style.padding = '5px 10px';
  sel.style.fontSize = '13px';
  options.forEach(opt => {
    const o = document.createElement('option');
    o.value = opt;
    o.textContent = opt;
    if (opt === current) o.selected = true;
    sel.append(o);
  });
  sel.addEventListener('change', async () => {
    const password = form.elements.password.value;
    if (!password) { crmStatus.textContent = 'أدخل كلمة المرور أولاً.'; return; }
    const res = await fetch('/api/admin-data', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + password },
      body: JSON.stringify({ table, id, status: sel.value })
    });
    crmStatus.textContent = res.ok ? 'تم تحديث الحالة في Supabase.' : 'تعذّر تحديث الحالة.';
  });
  return sel;
}

function renderCrm(data) {
  const leadsBox = document.querySelector('#crmLeads');
  const wsBox = document.querySelector('#crmWorkshops');
  const ordBox = document.querySelector('#crmOrders');
  const evBox = document.querySelector('#crmEvents');

  document.querySelector('#cntLeads').textContent = data.leads.length;
  document.querySelector('#cntWorkshops').textContent = data.workshops.length;
  document.querySelector('#cntOrders').textContent = data.orders.length;
  document.querySelector('#cntEvents').textContent = data.events.length;

  leadsBox.innerHTML = data.leads.length ? '' : '<p>لا يوجد مسجلون بعد.</p>';
  data.leads.forEach(item => {
    const card = document.createElement('div');
    card.className = 'content-item';
    card.innerHTML = `<span class="badge">${esc(item.role)} · ${esc(item.source)}</span><h3>${esc(item.name)}</h3><p dir="ltr" style="text-align:right">${esc(item.email)}</p>`;
    card.append(makeStatusSelect('leads', item.id, item.status, ['new', 'contacted', 'qualified', 'archived']));
    leadsBox.append(card);
  });

  wsBox.innerHTML = data.workshops.length ? '' : '<p>لا توجد طلبات ورشات بعد.</p>';
  data.workshops.forEach(item => {
    const card = document.createElement('div');
    card.className = 'content-item';
    card.innerHTML = `<span class="badge">${esc(item.city || 'بدون مدينة')} · ${esc(item.teachers_count || '—')} معلّم</span><h3>${esc(item.organization_name)}</h3><p>${esc(item.phone)} ${esc(item.notes)}</p>`;
    card.append(makeStatusSelect('workshop_requests', item.id, item.status, ['new', 'contacted', 'scheduled', 'completed', 'cancelled']));
    wsBox.append(card);
  });

  ordBox.innerHTML = data.orders.length ? '' : '<p>لا توجد طلبات كورسات بعد.</p>';
  data.orders.forEach(item => {
    const card = document.createElement('div');
    card.className = 'content-item';
    card.innerHTML = `<span class="badge">${esc(item.payment_status)} · ${esc(item.amount)} ${esc(item.currency)}</span><h3 dir="ltr" style="text-align:right">${esc(item.merchant_order_id)}</h3><p>${esc(item.customer_name)} ${esc(item.customer_email)}</p>`;
    ordBox.append(card);
  });

  evBox.innerHTML = data.events.length ? '' : '<p>لا توجد أحداث أتمتة مسجلة بعد.</p>';
  data.events.forEach(item => {
    const card = document.createElement('div');
    card.className = 'content-item';
    card.innerHTML = `<span class="badge">${esc(item.event_type)} · ${esc(item.webhook_status)}</span><p>الجدول: ${esc(item.entity_table)} (#${esc(item.entity_id)}) — ${esc(new Date(item.created_at).toLocaleString('ar'))}</p>`;
    evBox.append(card);
  });
}

document.querySelectorAll('.crm-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.getAttribute('data-panel');
    document.querySelectorAll('.crm-tab').forEach(b => b.classList.toggle('secondary', b !== btn));
    document.querySelectorAll('.crm-panel').forEach(p => { p.hidden = p.id !== target; });
  });
});

loadCrmBtn.addEventListener('click', async () => {
  const password = form.elements.password.value;
  if (!password) {
    crmStatus.textContent = 'أدخل كلمة مرور النشر في النموذج أعلاه أولاً.';
    form.elements.password.focus();
    return;
  }
  crmStatus.textContent = 'جاري جلب البيانات من Supabase…';
  try {
    const res = await fetch('/api/admin-data', {
      headers: { Authorization: 'Bearer ' + password },
      cache: 'no-store'
    });
    const data = await res.json();
    if (!res.ok) throw Error(data.error || 'تعذّر الجلب.');
    crmStatus.textContent = 'تم تحديث البيانات الحية.';
    renderCrm(data);
  } catch (err) {
    crmStatus.textContent = err.message;
  }
});

document.querySelector('#digestBtn').addEventListener('click', async () => {
  const password = form.elements.password.value;
  if (!password) {
    crmStatus.textContent = 'أدخل كلمة مرور النشر في النموذج أعلاه أولاً.';
    form.elements.password.focus();
    return;
  }
  crmStatus.textContent = 'جاري تشغيل الملخص اليومي…';
  try {
    const res = await fetch('/api/daily-digest', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + password }
    });
    const data = await res.json();
    if (!res.ok) throw Error(data.error || 'تعذّر التشغيل.');
    const s = data.summary;
    crmStatus.textContent = `ملخص آخر 24 ساعة — عملاء: ${s.leads24h} | ورشات: ${s.workshops24h} | طلبات: ${s.orders24h} | أحداث: ${s.events24h} (${data.telegram})`;
  } catch (err) {
    crmStatus.textContent = err.message;
  }
});

document.querySelector('#show').addEventListener('click', () => {
  preview.textContent = form.elements.body.value;
  preview.hidden = !form.elements.body.value;
});

cancelEditBtn.addEventListener('click', () => setEditMode(null));
refreshBtn.addEventListener('click', loadContent);

form.addEventListener('submit', async event => {
  event.preventDefault();
  const { password, ...content } = Object.fromEntries(new FormData(form));
  content.faqs = collectFaqs();
  submitBtn.disabled = true;
  result.hidden = true;
  statusEl.textContent = editingSlug ? 'جاري حفظ التعديلات…' : 'جاري نشر المادة…';
  try {
    const method = editingSlug ? 'PUT' : 'POST';
    const response = await fetch('/api/publish-content', {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + password },
      body: JSON.stringify(content)
    });
    const data = await response.json();
    if (!response.ok) throw Error(data.error || 'تعذّر الحفظ.');
    statusEl.textContent = editingSlug ? 'تم تحديث المادة بنجاح.' : 'تم نشر المادة وحفظها بنجاح.';
    if (/^\/(?:learn|blog|courses)\/[a-z0-9-]+\/?$/.test(data.path || '')) {
      result.href = data.path;
      result.hidden = false;
    }
    if (editingSlug) setEditMode(null);
    else {
      form.reset();
      form.elements.password.value = password;
    }
    await loadContent();
  } catch (error) {
    statusEl.textContent = error.message;
  } finally {
    submitBtn.disabled = false;
  }
});

loadContent();
