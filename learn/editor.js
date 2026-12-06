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

const typeLabels = { article: 'مقال', guide: 'دليل', course: 'كورس' };
let editingSlug = null;
let loadedEntries = [];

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
  editorHeading.textContent = 'تعديل المادة';
  submitBtn.textContent = 'حفظ التعديلات';
  editBannerText.textContent = `جاري تعديل: ${entry.slug}`;
  editBanner.hidden = false;
  form.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderList(entries) {
  loadedEntries = entries;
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
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + password
      },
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
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + password
      },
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
