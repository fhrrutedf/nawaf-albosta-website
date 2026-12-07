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

function updateStats(entries) {
  document.querySelector('#statTotal').textContent = entries.length;
  document.querySelector('#statArticles').textContent = entries.filter(e => e.type === 'article').length;
  document.querySelector('#statGuides').textContent = entries.filter(e => e.type === 'guide').length;
  document.querySelector('#statCourses').textContent = entries.filter(e => e.type === 'course').length;
}

function setEditMode(entry) {
  if (!entry) {
    editingSlug = null;
    form.elements.slug.readOnly = false;
    editorHeading.textContent = 'نشر مادة جديدة';
    submitBtn.textContent = 'نشر المادة';
    editBanner.hidden = true;
    form.reset();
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
    if (/^\/learn\/[a-z0-9-]+\/$/.test(data.path || '')) {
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
