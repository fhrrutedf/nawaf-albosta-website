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

/* CRM field helpers — pure functions (tested in tests/forms-automation.spec.js) — BEGIN */
// قيم «موضوع الرسالة» الخمس التي كان نموذج التواصل القديم (contact.html)
// يخزّنها خطأً في عمود city. أي صف قديم يحمل إحداها في city فموضوعه معروف،
// ومدينته الحقيقية غير محفوظة — لا تُعرض القيمة كمدينة أبداً.
// (نفس القائمة في api/workshop-request.js: contactTopicServices — أبقِهما متطابقتين.)
const KNOWN_CONTACT_TOPICS = [
  'استشارة فردية أو للشركات',
  'طلب ورشة تدريبية',
  'تعاون إعلاني أو رعاية',
  'مقابلة أو بودكاست',
  'استفسار عام'
];
// القيم المنظَّمة التي يُلحقها الـ API داخل notes عند غياب الأعمدة الجديدة
// (fallback قبل تطبيق migration 20261209000000/20261209000001)، وعند حفظ
// الموضوع (لا عمود subject في قاعدة البيانات).
const NOTES_FIELD_LABELS = ['الموضوع:', 'نوع الدفعة:', 'نوع التعاون:', 'البريد:', 'الدولة:'];
// يستخرج قيمة «التسمية: القيمة» من مقاطع notes المفصولة بـ ' | '.
function extractNotesField(notes, label) {
  for (const part of String(notes || '').split(' | ')) {
    const t = part.trim();
    if (t.startsWith(label + ':')) return t.slice(label.length + 1).trim();
  }
  return '';
}
// يعيد نص الملاحظات بعد حذف المقاطع المنظَّمة الملحقة (تُعرض في حقولها).
function stripNotesFields(notes) {
  return String(notes || '').split(' | ')
    .filter(p => !NOTES_FIELD_LABELS.some(l => p.trim().startsWith(l)))
    .join(' | ');
}
// نوع الدفعة: العمود عند وجوده (بعد migration 20261209000001)، وإلا من notes.
function batchTypeOf(item) {
  return (item.batch_type || '').trim()
    || (typeof item.subject === 'string' ? '' : extractNotesField(item.notes, 'نوع الدفعة'));
}
// موضوع رسالة التواصل: من notes (الصفوف الجديدة) أو من city إن كان أحد
// مواضيع النموذج القديم (الصفوف القديمة) أو من عمود subject إن أُضيف لاحقاً.
function topicOf(item) {
  if (typeof item.subject === 'string') return item.subject.trim();
  const fromNotes = extractNotesField(item.notes, 'الموضوع');
  if (fromNotes) return fromNotes;
  const city = String(item.city || '').trim();
  return KNOWN_CONTACT_TOPICS.includes(city) ? city : '';
}
// المدينة الحقيقية فقط — قيمة city التي هي موضوع رسالة قديم ليست مدينة.
function realCityOf(item) {
  const city = String(item.city || '').trim();
  return typeof item.subject !== 'string' && KNOWN_CONTACT_TOPICS.includes(city) ? '' : city;
}
function countryOf(item) {
  return (item.country || '').trim() || (typeof item.subject === 'string' ? '' : extractNotesField(item.notes, 'الدولة'));
}
function emailOf(item) {
  return (item.email || '').trim() || (typeof item.subject === 'string' ? '' : extractNotesField(item.notes, 'البريد'));
}
function cooperationOf(item) {
  return (item.cooperation_type || '').trim() || (typeof item.subject === 'string' ? '' : extractNotesField(item.notes, 'نوع التعاون'));
}
// ما يظهر في شارة البطاقة كـ «نوع الطلب»: الموضوع الدقيق وحده عندما يوجد
// (وهو أدق من service_type للصفوف القديمة التي حُفظت بالافتراضي الخاطئ
// 'تدريب معلمين' — فيُحجب الافتراضي)، وإلا نوع التعاون القديم + service_type
// معاً عندما يوجدان (صفوف المعاهد القديمة)، وإلا service_type.
function requestLabelOf(item) {
  if (item.service_type === 'جلسة استشارية مجانية للشركات') return item.service_type;
  const topic = topicOf(item);
  if (topic) return topic;
  const coop = cooperationOf(item);
  const service = (item.service_type || '').trim();
  return [coop, service].filter(Boolean).join(' · ') || 'طلب تواصل';
}
/* CRM field helpers — END */
let editingSlug = null;
let slugTouched = false;

const faqBuilder = document.querySelector('#faqBuilder');
const addFaqBtn = document.querySelector('#addFaqBtn');
const metaTitleInput = document.querySelector('#fMetaTitle');
const metaDescInput = document.querySelector('#fMetaDesc');
const courseBuilderWrap = document.querySelector('#courseBuilderWrap');
const titleHelp = document.querySelector('#titleHelp');
const curriculumBuilder = document.querySelector('#curriculumBuilder');
const testimonialsBuilder = document.querySelector('#testimonialsBuilder');

const splitLines = val => String(val || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);

function toggleCourseBuilder() {
  const isCourse = form.elements.type.value === 'course';
  if (courseBuilderWrap) courseBuilderWrap.hidden = !isCourse;
  if (titleHelp) titleHelp.hidden = !isCourse;
  if (isCourse) updateCourseScore();
}

function addModuleRow(modTitle = '', lessons = []) {
  if (!curriculumBuilder) return;
  const box = document.createElement('div');
  box.className = 'cb-box cb-module';

  const head = document.createElement('div');
  head.style.cssText = 'display:flex;gap:8px;align-items:center;';
  const mInput = document.createElement('input');
  mInput.type = 'text';
  mInput.placeholder = 'عنوان الوحدة (مثال: الوحدة 1 — الأساس العملي)';
  mInput.value = modTitle;
  mInput.className = 'cb-mod-title';

  const delMod = document.createElement('button');
  delMod.type = 'button';
  delMod.className = 'danger';
  delMod.textContent = 'حذف';
  delMod.style.cssText = 'margin:0;padding:6px 10px;font-size:12px;';
  delMod.addEventListener('click', () => { box.remove(); updateCourseScore(); });
  head.append(mInput, delMod);

  const lessonsList = document.createElement('div');
  lessonsList.className = 'cb-lessons';
  lessonsList.style.cssText = 'display:grid;gap:6px;padding-inline-start:12px;';

  const addLesson = (lTitle = '', isFree = false) => {
    const lRow = document.createElement('div');
    lRow.className = 'cb-lesson';
    lRow.style.cssText = 'display:flex;gap:8px;align-items:center;flex-wrap:wrap;';
    const lInput = document.createElement('input');
    lInput.type = 'text';
    lInput.placeholder = 'اسم الدرس';
    lInput.value = lTitle;
    lInput.className = 'cb-lesson-title';
    lInput.style.flex = '1';

    const chkLbl = document.createElement('label');
    chkLbl.style.cssText = 'display:inline-flex;align-items:center;gap:4px;margin:0;font-size:12.5px;font-weight:700;';
    const chk = document.createElement('input');
    chk.type = 'checkbox';
    chk.className = 'cb-lesson-free';
    chk.checked = Boolean(isFree);
    chkLbl.append(chk, 'درس مجاني للمعاينة');

    const delL = document.createElement('button');
    delL.type = 'button';
    delL.className = 'secondary';
    delL.textContent = '✕';
    delL.style.cssText = 'margin:0;padding:4px 8px;font-size:12px;';
    delL.addEventListener('click', () => { lRow.remove(); updateCourseScore(); });

    lRow.append(lInput, chkLbl, delL);
    lessonsList.append(lRow);
  };

  (lessons.length ? lessons : [{ title: '', free_preview: false }]).forEach(l => addLesson(l.title || '', l.free_preview));

  const addLBtn = document.createElement('button');
  addLBtn.type = 'button';
  addLBtn.className = 'secondary';
  addLBtn.textContent = '+ إضافة درس للوحدة';
  addLBtn.style.cssText = 'margin:0;padding:5px 10px;font-size:12.5px;justify-self:start;';
  addLBtn.addEventListener('click', () => addLesson());

  box.append(head, lessonsList, addLBtn);
  curriculumBuilder.append(box);
}

function addTestimonialRow(t = {}) {
  if (!testimonialsBuilder) return;
  const box = document.createElement('div');
  box.className = 'cb-box cb-testi';

  const row = document.createElement('div');
  row.className = 'row2';
  const nameIn = document.createElement('input');
  nameIn.placeholder = 'اسم الطالب';
  nameIn.value = t.name || '';
  nameIn.className = 'cb-t-name';
  const roleIn = document.createElement('input');
  roleIn.placeholder = 'الصفة (مثال: معلّمة رياضيات)';
  roleIn.value = t.role || '';
  roleIn.className = 'cb-t-role';
  row.append(nameIn, roleIn);

  const quoteIn = document.createElement('textarea');
  quoteIn.rows = 2;
  quoteIn.placeholder = 'النتيجة التي حققها الطالب...';
  quoteIn.value = t.quote || '';
  quoteIn.className = 'cb-t-quote';

  const avatarIn = document.createElement('input');
  avatarIn.type = 'url';
  avatarIn.dir = 'ltr';
  avatarIn.placeholder = 'رابط صورة الطالب (اختياري HTTPS)';
  avatarIn.value = t.avatar || '';
  avatarIn.className = 'cb-t-avatar';

  const delBtn = document.createElement('button');
  delBtn.type = 'button';
  delBtn.className = 'danger';
  delBtn.textContent = 'حذف الشهادة';
  delBtn.style.cssText = 'margin:0;padding:5px 10px;font-size:12px;justify-self:start;';
  delBtn.addEventListener('click', () => { box.remove(); updateCourseScore(); });

  box.append(row, quoteIn, avatarIn, delBtn);
  testimonialsBuilder.append(box);
}

function collectCourseData() {
  const curriculum = curriculumBuilder ? Array.from(curriculumBuilder.querySelectorAll('.cb-module')).map(mod => ({
    title: mod.querySelector('.cb-mod-title').value.trim(),
    lessons: Array.from(mod.querySelectorAll('.cb-lesson')).map(l => ({
      title: l.querySelector('.cb-lesson-title').value.trim(),
      free_preview: l.querySelector('.cb-lesson-free').checked
    })).filter(l => l.title)
  })).filter(m => m.title || m.lessons.length) : [];

  const testimonials = testimonialsBuilder ? Array.from(testimonialsBuilder.querySelectorAll('.cb-testi')).map(t => ({
    name: t.querySelector('.cb-t-name').value.trim(),
    role: t.querySelector('.cb-t-role').value.trim(),
    quote: t.querySelector('.cb-t-quote').value.trim(),
    avatar: t.querySelector('.cb-t-avatar').value.trim()
  })).filter(t => t.name && t.quote) : [];

  const quick_stats = [
    { value: document.querySelector('#cbStat1Val')?.value.trim() || '', label: document.querySelector('#cbStat1Lbl')?.value.trim() || '' },
    { value: document.querySelector('#cbStat2Val')?.value.trim() || '', label: document.querySelector('#cbStat2Lbl')?.value.trim() || '' },
    { value: document.querySelector('#cbStat3Val')?.value.trim() || '', label: document.querySelector('#cbStat3Lbl')?.value.trim() || '' }
  ].filter(s => s.value && s.label);

  return {
    subtitle: document.querySelector('#cbSubtitle')?.value.trim() || '',
    promo_video: document.querySelector('#cbVideo')?.value.trim() || '',
    cta_text: document.querySelector('#cbCta')?.value.trim() || '',
    pain_points: splitLines(document.querySelector('#cbPain')?.value),
    who_for: splitLines(document.querySelector('#cbWhoFor')?.value),
    who_not_for: splitLines(document.querySelector('#cbWhoNot')?.value),
    outcomes: splitLines(document.querySelector('#cbOutcomes')?.value),
    curriculum,
    quick_stats,
    testimonials,
    compare_price: document.querySelector('#cbComparePrice')?.value.trim() || '',
    included: splitLines(document.querySelector('#cbIncluded')?.value),
    guarantee: document.querySelector('#cbGuarantee')?.value.trim() || ''
  };
}

function hydrateCourseData(cd = {}) {
  if (document.querySelector('#cbSubtitle')) document.querySelector('#cbSubtitle').value = cd.subtitle || '';
  if (document.querySelector('#cbVideo')) document.querySelector('#cbVideo').value = cd.promo_video || '';
  if (document.querySelector('#cbCta')) document.querySelector('#cbCta').value = cd.cta_text || '';
  if (document.querySelector('#cbPain')) document.querySelector('#cbPain').value = (cd.pain_points || []).join('\n');
  if (document.querySelector('#cbWhoFor')) document.querySelector('#cbWhoFor').value = (cd.who_for || []).join('\n');
  if (document.querySelector('#cbWhoNot')) document.querySelector('#cbWhoNot').value = (cd.who_not_for || []).join('\n');
  if (document.querySelector('#cbOutcomes')) document.querySelector('#cbOutcomes').value = (cd.outcomes || []).join('\n');
  if (document.querySelector('#cbComparePrice')) document.querySelector('#cbComparePrice').value = cd.compare_price || '';
  if (document.querySelector('#cbIncluded')) document.querySelector('#cbIncluded').value = (cd.included || []).join('\n');
  if (document.querySelector('#cbGuarantee')) document.querySelector('#cbGuarantee').value = cd.guarantee || '';

  const stats = Array.isArray(cd.quick_stats) ? cd.quick_stats : [];
  [1, 2, 3].forEach((n, idx) => {
    const v = document.querySelector(`#cbStat${n}Val`);
    const l = document.querySelector(`#cbStat${n}Lbl`);
    if (v) v.value = stats[idx]?.value || '';
    if (l) l.value = stats[idx]?.label || '';
  });

  if (curriculumBuilder) {
    curriculumBuilder.innerHTML = '';
    (Array.isArray(cd.curriculum) ? cd.curriculum : []).forEach(m => addModuleRow(m.title, m.lessons || []));
  }
  if (testimonialsBuilder) {
    testimonialsBuilder.innerHTML = '';
    (Array.isArray(cd.testimonials) ? cd.testimonials : []).forEach(t => addTestimonialRow(t));
  }
  updateCourseScore();
}

function updateCourseScore() {
  const bar = document.querySelector('#courseScoreBar');
  const pct = document.querySelector('#courseScorePct');
  if (!bar || !pct) return;
  const cd = collectCourseData();
  const checks = [
    Boolean(form.elements.title.value.trim()),
    Boolean(cd.subtitle),
    Boolean(cd.promo_video || coverField()?.value.trim()),
    Boolean(cd.cta_text),
    cd.pain_points.length >= 2,
    cd.who_for.length >= 1,
    cd.outcomes.length >= 2,
    cd.curriculum.length >= 1,
    cd.quick_stats.length >= 2,
    cd.testimonials.length >= 1,
    Boolean(form.elements.price?.value.trim()),
    cd.included.length >= 2,
    Boolean(cd.guarantee),
    collectFaqs().length >= 2
  ];
  const score = Math.round((checks.filter(Boolean).length / checks.length) * 100);
  bar.style.width = `${score}%`;
  pct.textContent = `${score}%`;
}

document.querySelectorAll('.cb-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.getAttribute('data-cb');
    document.querySelectorAll('.cb-tab').forEach(b => b.classList.toggle('secondary', b !== btn));
    document.querySelectorAll('.cb-panel').forEach(p => { p.hidden = p.id !== target; });
  });
});

document.querySelector('#addModuleBtn')?.addEventListener('click', () => addModuleRow());
document.querySelector('#addTestiBtn')?.addEventListener('click', () => addTestimonialRow());
form.elements.type.addEventListener('change', toggleCourseBuilder);
form.addEventListener('input', () => { if (form.elements.type.value === 'course') updateCourseScore(); });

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
    hydrateCourseData({});
    toggleCourseBuilder();
    updateCounters();
    return;
  }
  editingSlug = entry.slug;
  form.elements.type.value = entry.type || 'article';
  toggleCourseBuilder();
  form.elements.slug.value = entry.slug;
  form.elements.slug.readOnly = true;
  form.elements.title.value = entry.title || '';
  form.elements.description.value = entry.description || '';
  form.elements.body.value = entry.body || '';
  form.elements.link.value = entry.link || '';
  if (coverField()) coverField().value = entry.cover_image || '';
  if (form.elements.cover_alt) form.elements.cover_alt.value = entry.cover_alt || '';
  if (form.elements.og_image) form.elements.og_image.value = entry.og_image || '';
  form.elements.en_title.value = entry.en_data?.title || '';
  form.elements.en_description.value = entry.en_data?.description || '';
  form.elements.en_body.value = entry.en_data?.body || '';
  if (form.elements.meta_title) form.elements.meta_title.value = entry.meta_title || '';
  if (form.elements.meta_description) form.elements.meta_description.value = entry.meta_description || '';
  if (form.elements.tldr) form.elements.tldr.value = entry.tldr || '';
  if (form.elements.price) form.elements.price.value = entry.price || '';
  if (faqBuilder) {
    faqBuilder.innerHTML = '';
    (Array.isArray(entry.faqs) ? entry.faqs : []).forEach(f => addFaqRow(f.q, f.a));
  }
  hydrateCourseData(entry.course_data || {});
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
  
  if (!confirm(`هل أنت متأكد من حذف «${title}»؟`)) return;
  statusEl.textContent = 'جاري حذف المادة…';
  try {
    const response = await fetch('/api/publish-content', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin',
      body: JSON.stringify({ slug })
    });
    const data = await response.json();
    if (!response.ok) throw Error(data.error || 'تعذّر الحذف.');
    statusEl.textContent = 'تم حذف المادة بنجاح.';
    if (data.githubSync && data.githubSync !== 'ok') {
      statusEl.textContent += ' تنبيه: ' + (data.githubWarning || 'لم تتحدّث النسخة الاحتياطية على GitHub.');
    }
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
    const val = typeof opt === 'object' ? opt.value : opt;
    const lbl = typeof opt === 'object' ? opt.label : opt;
    o.value = val;
    o.textContent = lbl;
    if (val === current) o.selected = true;
    sel.append(o);
  });
  sel.addEventListener('change', async () => {
    
    const res = await fetch('/api/admin-data', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin',
      body: JSON.stringify({ table, id, status: sel.value })
    });
    crmStatus.textContent = res.ok ? 'تم تحديث الحالة في Supabase.' : 'تعذّر تحديث الحالة.';
  });
  return sel;
}

function makeDeleteButton(table, id, label) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'danger';
  btn.textContent = 'حذف';
  btn.style.cssText = 'margin:0;padding:5px 10px;font-size:12px;';
  btn.addEventListener('click', () => deleteCrmRecord(table, id, label));
  return btn;
}

async function deleteCrmRecord(table, id, label) {
  if (!confirm(`هل أنت متأكد من حذف «${label}»؟ لا يمكن التراجع عن الحذف.`)) return;
  crmStatus.textContent = 'جاري حذف السجل…';
  try {
    const res = await fetch('/api/admin-data', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin',
      body: JSON.stringify({ table, id })
    });
    const data = await res.json();
    if (!res.ok) throw Error(data.error || 'تعذّر الحذف.');
    crmStatus.textContent = 'تم حذف السجل بنجاح.';
    await loadCrm();
  } catch (err) {
    crmStatus.textContent = err.message;
  }
}

function addCaseRow(c = {}) {
  const box = document.querySelector('#caseStudiesBuilder');
  if (!box) return;
  const row = document.createElement('div');
  row.className = 'cb-box cb-case';
  const t = document.createElement('input');
  t.placeholder = 'عنوان المثال (مثال: أتمتة تقارير شركة ...)';
  t.value = c.title || '';
  t.className = 'cs-title';
  const b = document.createElement('textarea');
  b.rows = 2; b.placeholder = 'قبل: المشكلة التي كانت موجودة...';
  b.value = c.before || '';
  b.className = 'cs-before';
  const a = document.createElement('textarea');
  a.rows = 2; a.placeholder = 'بعد: النتيجة بعد الأتمتة أو التدريب...';
  a.value = c.after || '';
  a.className = 'cs-after';
  const del = document.createElement('button');
  del.type = 'button'; del.className = 'danger'; del.textContent = 'حذف المثال';
  del.style.cssText = 'margin:0;padding:5px 10px;font-size:12px;justify-self:start;';
  del.addEventListener('click', () => row.remove());
  row.append(t, b, a, del);
  box.append(row);
}

document.querySelector('#addCaseBtn')?.addEventListener('click', () => addCaseRow());

document.querySelector('#b2bSettingsForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const institutes_pdf_url = document.querySelector('#b2bPdfUrl')?.value.trim() || '';
  const case_studies = Array.from(document.querySelectorAll('.cb-case')).map(r => ({
    title: r.querySelector('.cs-title').value.trim(),
    before: r.querySelector('.cs-before').value.trim(),
    after: r.querySelector('.cs-after').value.trim()
  })).filter(c => c.title && c.before && c.after);
  crmStatus.textContent = 'جاري حفظ إعدادات B2B…';
  const res = await fetch('/api/admin-data', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin',
    body: JSON.stringify({ institutes_pdf_url, case_studies })
  });
  crmStatus.textContent = res.ok ? 'تم حفظ إعدادات صفحات B2B بنجاح.' : 'تعذّر حفظ الإعدادات.';
});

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
    card.innerHTML = `<span class="badge">${esc(item.role)} · ${esc(item.source)}${item.campaign ? ' · ' + esc(item.campaign) : ''}</span><h3>${esc(item.name)}</h3><p dir="ltr" style="text-align:right">${esc(item.phone || item.email)}</p>${item.task ? `<p>أكتر مهمة متكررة: ${esc(item.task)}</p>` : ''}${item.notes ? `<p>${esc(item.notes)}</p>` : ''}`;
    const actions = document.createElement('div');
    actions.className = 'item-actions';
    actions.append(
      makeStatusSelect('leads', item.id, item.status, ['new', 'contacted', 'qualified', 'archived']),
      makeDeleteButton('leads', item.id, item.name)
    );
    card.append(actions);
    leadsBox.append(card);
  });

  wsBox.innerHTML = data.workshops.length ? '' : '<p>لا توجد طلبات شركات أو معاهد بعد.</p>';
  data.workshops.forEach(item => {
    const card = document.createElement('div');
    card.className = 'content-item';
    // نوع الدفعة يقرأ من العمود عند وجوده (migration 20261209000001) وإلا
    // من notes (fallback الطلبات القديمة) — فلا يختفي من العرض بعد تطبيقها.
    // والموضوع يقرأ من notes أو من city القديمة (انظر topicOf/realCityOf).
    const batch = batchTypeOf(item);
    const city = realCityOf(item);
    const country = countryOf(item);
    const email = emailOf(item);
    const userNotes = typeof item.subject === 'string' ? (item.notes || '') : stripNotesFields(item.notes);
    const received = item.created_at ? new Date(item.created_at) : null;
    const receivedText = received && Number.isFinite(received.getTime())
      ? new Intl.DateTimeFormat('ar', { dateStyle: 'medium', timeStyle: 'short' }).format(received) : '';
    const badgeParts = [
      batch ? `دفعة: ${batch}` : '',
      requestLabelOf(item),
      item.team_size || item.teachers_count ? `فريق: ${item.team_size || item.teachers_count}` : ''
    ].filter(Boolean).join(' · ');
    const infoParts = [
      item.contact_name ? `الاسم: ${item.contact_name}` : '',
      item.phone ? `الهاتف: ${item.phone}` : '',
      country ? `الدولة: ${country}` : '',
      city ? `المدينة: ${city}` : '',
      email ? `البريد: ${email}` : '',
      receivedText ? `الاستلام: ${receivedText}` : ''
    ].filter(Boolean).join(' · ');
    card.innerHTML = `<span class="badge">${esc(badgeParts)}</span><h3>${esc(item.organization_name)}</h3><p>${esc(infoParts)}${userNotes ? `<br>ملاحظات: ${esc(userNotes)}` : ''}</p>`;
    const actions = document.createElement('div');
    actions.className = 'item-actions';
    actions.append(
      makeStatusSelect('workshop_requests', item.id, item.status, [
        { value: 'new', label: 'جديد' },
        { value: 'contacted', label: 'تم التواصل' },
        { value: 'scheduled', label: 'مجدول' },
        { value: 'completed', label: 'مكتمل' },
        { value: 'cancelled', label: 'ملغى' }
      ]),
      makeDeleteButton('workshop_requests', item.id, item.organization_name)
    );
    card.append(actions);
    wsBox.append(card);
  });

  if (data.b2b_config) {
    const pdfIn = document.querySelector('#b2bPdfUrl');
    if (pdfIn) pdfIn.value = data.b2b_config.institutes_pdf_url || '';
    const csBox = document.querySelector('#caseStudiesBuilder');
    if (csBox) {
      csBox.innerHTML = '';
      (data.b2b_config.case_studies || []).forEach(c => addCaseRow(c));
    }
  }

  ordBox.innerHTML = data.orders.length ? '' : '<p>لا توجد طلبات كورسات بعد.</p>';
  data.orders.forEach(item => {
    const card = document.createElement('div');
    card.className = 'content-item';
    card.innerHTML = `<span class="badge">${esc(item.payment_status)} · ${esc(item.amount)} ${esc(item.currency)}</span><h3 dir="ltr" style="text-align:right">${esc(item.merchant_order_id)}</h3><p>${esc(item.customer_name)} ${esc(item.customer_email)}</p>`;
    const actions = document.createElement('div');
    actions.className = 'item-actions';
    actions.append(makeDeleteButton('course_orders', item.id, item.merchant_order_id));
    card.append(actions);
    ordBox.append(card);
  });

  evBox.innerHTML = data.events.length ? '' : '<p>لا توجد أحداث أتمتة مسجلة بعد.</p>';
  data.events.forEach(item => {
    const card = document.createElement('div');
    card.className = 'content-item';
    // webhook_response يحمل تفصيل القنوات — بدونه يبدو فشل جزئي (تيليغرام
    // نجح والبريد فشل) كأنه نجاح كامل لأن الحالة 'dispatched'.
    card.innerHTML = `<span class="badge">${esc(item.event_type)} · ${esc(item.webhook_status)}</span><p>الجدول: ${esc(item.entity_table)} (#${esc(item.entity_id)}) — ${esc(new Date(item.created_at).toLocaleString('ar'))}${item.webhook_response ? `<br>${esc(item.webhook_response)}` : ''}</p>`;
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

async function loadCrm() {
  crmStatus.textContent = 'جاري جلب البيانات من Supabase…';
  try {
    const res = await fetch('/api/admin-data', {
      credentials: 'same-origin',
      cache: 'no-store'
    });
    const data = await res.json();
    if (!res.ok) throw Error(data.error || 'تعذّر الجلب.');
    crmStatus.textContent = 'تم تحديث البيانات الحية.';
    renderCrm(data);
  } catch (err) {
    crmStatus.textContent = err.message;
  }
}

loadCrmBtn.addEventListener('click', loadCrm);

/* Article preview + SEO gate — mirrors lib/content-render.js renderArticleBody
   (## H2, ### H3, - / 1. lists, **bold**, links, ![alt](img), | tables |) so
   what the editor previews is what crawlers and readers get. */
const coverField = () => {
  const el = form.elements.cover_image;
  // Defensive: if a duplicate field ever returns, form.elements yields a
  // RadioNodeList whose .value is the checked radio (usually '') — take the
  // first non-empty value instead of silently losing the cover.
  if (el && typeof el.length === 'number' && !el.tagName) {
    for (const node of el) if (node.value && node.value.trim()) return node;
    return el[0];
  }
  return el;
};
const validImageRef = value => !value || /^https:\/\/[^\s]+$/.test(value) || /^\/assets\/[^\s]+$/.test(value);

/* Mirrors lib/content-render.js (2026-12-20 fix): images need alt + safe
   src, pipe tables, H3 — preview must equal what readers/crawlers get. */
const safeHrefPreview = h => /^(?:https:\/\/[^\s"'<>]+|\/(?![\/\s"'<>])[^\s"'<>]*)$/.test(h) && !/&(?:quot|#39|lt|gt);/.test(h);
const safeImgPreview = h => /^(?:https:\/\/[^\s"'<>]+|\/assets\/[^\s"'<>]+)$/.test(h) && !/&(?:quot|#39|lt|gt);/.test(h);
function renderInlinePreview(text) {
  const stash = [];
  const keep = html => `\u0001${stash.push(html) - 1}\u0002`;
  const out = esc(text)
    .replace(/!\[([^\]]*)\]\(([^\s)]+)(?:\s+&quot;([^&]*?)&quot;)?\)/g, (m, alt, src, cap) => {
      if (!alt.trim() || !safeImgPreview(src)) return m;
      return keep(`<figure class="article-figure"><img src="${src}" alt="${alt.trim()}" loading="lazy">${cap && cap.trim() ? `<figcaption>${cap.trim()}</figcaption>` : ''}</figure>`);
    })
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^\s)]+)\)/g, (m, label, href) =>
      safeHrefPreview(href) ? `<a href="${href}"${href.startsWith('https://') ? ' target="_blank" rel="noopener noreferrer"' : ''}>${label}</a>` : m);
  return out.replace(/\u0001(\d+)\u0002/g, (_, i) => stash[Number(i)]);
}
const splitRowPreview = line => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
const isRowPreview = line => /^\s*\|.*\|\s*$/.test(line || '');

function renderBodyPreview(rawBody) {
  const blocks = [];
  let para = [];
  let list = null;
  const flushPara = () => { if (para.length) { blocks.push(`<p>${para.map(renderInlinePreview).join('<br>')}</p>`); para = []; } };
  const flushList = () => { if (list) { blocks.push(`<${list.tag}>${list.items.map(i => `<li>${renderInlinePreview(i)}</li>`).join('')}</${list.tag}>`); list = null; } };
  const lines = String(rawBody || '').split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (isRowPreview(line) && isRowPreview(lines[i + 1]) && splitRowPreview(lines[i + 1]).every(c => /^:?-{3,}:?$/.test(c)) && isRowPreview(lines[i + 2])) {
      flushPara(); flushList();
      const header = splitRowPreview(line); const rows = []; i += 2;
      while (i < lines.length && isRowPreview(lines[i])) { rows.push(splitRowPreview(lines[i])); i++; }
      i--;
      blocks.push(`<div class="article-table-wrap" tabindex="0" role="region" aria-label="جدول بيانات"><table class="article-table"><thead><tr>${header.map(h => `<th scope="col">${renderInlinePreview(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${header.map((_, j) => `<td>${renderInlinePreview(r[j] || '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    const h3 = line.match(/^###\s+(.+)$/);
    const h2 = !h3 && line.match(/^##\s+(.+)$/);
    const ul = line.match(/^\s*[-*]\s+(.+)$/);
    const ol = !ul && line.match(/^\s*\d+[.)]\s+(.+)$/);
    if (h3) { flushPara(); flushList(); blocks.push(`<h3>${renderInlinePreview(h3[1].trim())}</h3>`); }
    else if (h2) { flushPara(); flushList(); blocks.push(`<h2>${renderInlinePreview(h2[1].trim())}</h2>`); }
    else if (ul || ol) {
      flushPara();
      const tag = ul ? 'ul' : 'ol';
      if (!list || list.tag !== tag) { flushList(); list = { tag, items: [] }; }
      list.items.push((ul || ol)[1].trim());
    } else if (!line.trim()) { flushPara(); flushList(); }
    else { flushList(); para.push(line); }
  }
  flushPara(); flushList();
  return blocks.join('\n');
}

function seoGateWarnings(content) {
  const warnings = [];
  const seoTitle = (content.meta_title || content.title || '').trim();
  const seoDesc = (content.meta_description || content.description || '').trim();
  if (seoTitle.length > 60) warnings.push(`عنوان SEO طويل (${seoTitle.length} حرفاً، المثالي حتى 60) — سيُقتطع في نتائج البحث.`);
  if (seoTitle.length < 15) warnings.push(`عنوان SEO قصير جداً (${seoTitle.length} حرفاً).`);
  if (!content.meta_title) warnings.push('لا Meta Title مخصص — سيُستخدم العنوان الرئيسي.');
  if (seoDesc.length < 70 || seoDesc.length > 160) warnings.push(`وصف SEO خارج النطاق المثالي 70–160 حرفاً (حالياً ${seoDesc.length}).`);
  if (!content.meta_description) warnings.push('لا Meta Description مخصص — سيُستخدم الوصف المختصر.');
  if (!content.cover_image) warnings.push('لا صورة غلاف — سيظهر الغلاف الافتراضي في البطاقات والمشاركة.');
  else if (!content.cover_alt) warnings.push('الغلاف بلا نص بديل (Alt) — أضفه لبحث الصور وإمكانية الوصول.');
  if (content.type !== 'course') {
    if (!content.tldr) warnings.push('لا خلاصة TL;DR — تضعف فرصة الاقتباس في إجابات الذكاء الاصطناعي.');
    if (!content.faqs || content.faqs.length < 2) warnings.push('الأسئلة الشائعة أقل من سؤالين — لن تُبنى FAQ Schema غنية.');
    if (!/^##\s/m.test(content.body || '')) warnings.push('النص بلا عناوين فرعية ## — لا جدول محتويات وبنية أضعف.');
    if (!/\[[^\]]+\]\(\//.test(content.body || '')) warnings.push('لا روابط داخلية داخل النص — أضف [نص](/blog/...) أو [نص](/companies).');
    const bodyImgs = [...String(content.body || '').matchAll(/!\[([^\]]*)\]\(([^\s)]+)[^)]*\)/g)];
    bodyImgs.forEach((m, i) => {
      if (!m[1].trim()) warnings.push(`صورة المتن ${i + 1} بلا نص بديل (alt) — لن تُعرض حتى يُكتب وصف حقيقي.`);
      else if (!safeImgPreview(m[2])) warnings.push(`صورة المتن ${i + 1} برابط غير آمن/غير مدعوم (${m[2]}) — استخدم HTTPS أو /assets/.`);
    });
    if (/^##\s+(?:الأسئلة الشائعة|أسئلة شائعة)\s*$/m.test(content.body || '') && content.faqs && content.faqs.length)
      warnings.push('الأسئلة الشائعة مكررة داخل الجسم وفي حقل FAQ — سيُعرض الحقل فقط؛ احذف قسم الجسم.');
    if (/^##\s+(?:الإجابة المباشرة|الخلاصة)\s*$/m.test(content.body || '') && content.tldr)
      warnings.push('قسم «الإجابة المباشرة» داخل الجسم يكرر حقل الخلاصة — ستُعرض نسخة واحدة (الأغنى)؛ راجع التداخل.');
    if (/^\s*بقلم\s+/m.test(content.body || ''))
      warnings.push('سطر «بقلم» داخل الجسم — القالب يعرضه مع بطاقة الكاتب تلقائياً؛ احذفه من الجسم.');
  }
  return warnings;
}

document.querySelector('#show').addEventListener('click', () => {
  const title = form.elements.title.value.trim();
  const description = form.elements.description.value.trim();
  const cover = (coverField()?.value || '').trim();
  const coverAlt = form.elements.cover_alt?.value.trim() || title;
  const tldr = form.elements.tldr?.value.trim() || '';
  const faqs = collectFaqs();
  const warnings = seoGateWarnings(Object.fromEntries(new FormData(form)));
  preview.innerHTML =
    `<p style="font-weight:800;color:var(--faint);margin:0 0 8px;">معاينة قبل النشر — كما ستظهر للزائر ومحركات البحث</p>` +
    (title ? `<h1>${esc(title)}</h1>` : '') +
    (description ? `<p>${esc(description)}</p>` : '') +
    (cover && validImageRef(cover) ? `<img src="${esc(cover)}" alt="${esc(coverAlt)}" style="max-width:100%;border-radius:14px;">` : '') +
    (tldr ? `<div class="tldr-box"><b>الخلاصة</b><p>${esc(tldr)}</p></div>` : '') +
    renderBodyPreview(form.elements.body.value) +
    (faqs.length ? `<h2>الأسئلة الشائعة</h2>${faqs.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}` : '') +
    (warnings.length ? `<div style="margin-top:16px;padding:12px;border:1px solid var(--line);border-radius:12px;"><strong>فحص SEO قبل النشر:</strong><ul>${warnings.map(w => `<li>${esc(w)}</li>`).join('')}</ul></div>` : '<p style="margin-top:16px;font-weight:800;">فحص SEO: لا ملاحظات.</p>');
  preview.hidden = false;
  preview.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

cancelEditBtn.addEventListener('click', () => setEditMode(null));
refreshBtn.addEventListener('click', loadContent);

form.addEventListener('submit', async event => {
  event.preventDefault();
  const content = Object.fromEntries(new FormData(form));
  content.cover_image = (coverField()?.value || '').trim();
  content.faqs = collectFaqs();
  // Hard gate: an invalid cover/OG reference would be silently dropped by
  // the renderer — refuse here instead of publishing without a cover.
  for (const [field, label] of [['cover_image', 'رابط الغلاف'], ['og_image', 'رابط صورة OG']]) {
    if (!validImageRef((content[field] || '').trim())) {
      statusEl.textContent = `${label} غير صالح: استخدم رابط HTTPS أو مساراً يبدأ بـ /assets/ — لم يُنشر شيء.`;
      return;
    }
  }
  // SEO gate: warn with the exact gaps and require explicit confirmation.
  const seoWarnings = seoGateWarnings(content);
  if (seoWarnings.length && !confirm(`فحص SEO قبل النشر وجد ${seoWarnings.length} ملاحظة:\n\n- ${seoWarnings.join('\n- ')}\n\nالنشر رغم ذلك؟`)) {
    statusEl.textContent = 'أُلغي النشر من بوابة SEO — عالج الملاحظات أو أكّد النشر رغمها.';
    return;
  }
  if (content.type === 'course') {
    content.course_data = collectCourseData();
  }
  submitBtn.disabled = true;
  result.hidden = true;
  statusEl.textContent = editingSlug ? 'جاري حفظ التعديلات…' : 'جاري نشر المادة…';
  try {
    const method = editingSlug ? 'PUT' : 'POST';
    const response = await fetch('/api/publish-content', {
      method,
      headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin',
      body: JSON.stringify(content)
    });
    const data = await response.json();
    if (!response.ok) throw Error(data.error || 'تعذّر الحفظ.');
    statusEl.textContent = editingSlug ? 'تم تحديث المادة بنجاح.' : 'تم نشر المادة وحفظها بنجاح.';
    // إشعار النشر قد يفشل كلياً أو جزئياً رغم نجاح الحفظ — يُعرض التحذير
    // هنا بدل نجاح صامت (النتيجة الحقيقية في data.notification).
    if (data.notification && data.notification.status && data.notification.status !== 'ok') {
      const warn = { failed: 'فشل إشعار النشر كلياً', partial: 'إشعار النشر فشل جزئياً', skipped: 'إشعار النشر متخطى (إعدادات ناقصة)' }[data.notification.status] || 'إشعار النشر غير مكتمل';
      statusEl.textContent += ` تنبيه: ${warn} (${data.notification.channels || ''}) — راجع تبويب الأحداث.`;
    }
    if (data.githubSync && data.githubSync !== 'ok') {
      statusEl.textContent += ' تنبيه: ' + (data.githubWarning || 'لم تتحدّث النسخة الاحتياطية على GitHub.');
    }
    if (/^\/(?:learn|blog|courses)\/[a-z0-9-]+\/?$/.test(data.path || '')) {
      result.href = data.path;
      result.hidden = false;
    }
    if (editingSlug) setEditMode(null);
    else {
      form.reset();
      
    }
    await loadContent();
  } catch (error) {
    statusEl.textContent = error.message;
  } finally {
    submitBtn.disabled = false;
  }
});

loadContent();


document.querySelector('#logoutBtn')?.addEventListener('click', async () => {
  await fetch('/api/login', { method: 'DELETE', credentials: 'same-origin' });
  window.location.replace('/admin/login.html');
});
