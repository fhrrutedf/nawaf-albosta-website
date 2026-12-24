(() => {
  const form = document.getElementById('consult-search');
  const box = document.getElementById('consult-rows');
  const message = document.getElementById('consult-admin-status');
  const previous = document.getElementById('consult-prev');
  const next = document.getElementById('consult-next');
  const states = {new:'طلب جديد',review:'قيد المراجعة',more_info:'يحتاج معلومات إضافية',
    qualified:'مؤهل للاستشارة',not_now:'غير مناسب حالياً',closed:'مغلق'};
  const endpoint = '/api/admin-data?view=consultations';
  let page = 1;
  let revision = 0;
  let filters = new URLSearchParams();
  function append(parent, tag, value) {
    const el = document.createElement(tag);
    if (value) el.textContent = value;
    parent.append(el);
    return el;
  }
  function options(select, initial) {
    for (const [key,label] of Object.entries(states)) select.add(new Option(label,key,key===initial,key===initial));
  }
  options(form.elements.status);
  async function load() {
    const run = ++revision;
    const params = new URLSearchParams(filters);
    params.set('page',String(page));
    message.textContent = 'جارٍ تحميل الطلبات…';
    try {
      const response = await fetch(endpoint + '&' + params);
      const data = await response.json();
      if (run !== revision) return;
      if (!response.ok || !data.ok) throw new Error(data.error);
      box.replaceChildren();
      for (const row of data.rows) render(row);
      previous.disabled = page <= 1;
      next.disabled = page * 20 >= data.total;
      message.textContent = 'الصفحة ' + page + ' · مجموع الطلبات ' + data.total;
    } catch (error) { if (run === revision) message.textContent = error.message || 'تعذّر التحميل.'; }
  }
  function render(row) {
    const card = append(box,'article');
    card.className = 'content-item';
    const info = row.consultation;
    append(card,'h3','#' + row.id + ' · ' + (consultationServices[info.code]?.[0] || info.code));
    append(card,'p',[row.contact_name,row.organization_name,row.country,row.phone,row.email,row.lead_id ? 'جهة الاتصال #' + row.lead_id : ''].filter(Boolean).join(' · '));
    append(card,'p',row.notes);
    append(card,'p',[info.context,info.technical,info.budget].filter(Boolean).join(' · '));
    append(card,'p','المصدر ' + info.source + ' · قناة التواصل ' + (row.preferred_contact==='email'?'البريد':'واتساب') + ' · الإشعار ' + (row.notification==='skipped'?'داخل اللوحة': row.notification || 'قيد المعالجة'));
    append(card,'p','الموافقة على المعالجة ' + (row.consent?'نعم':'لا') + ' · التسويق ' + (info.marketing_consent?'نعم':'لا') + ' · ' + info.privacy_version);
    const history = append(card,'details');
    append(history,'summary','سجل الحالة والملاحظات');
    for (const entry of (row.consultation_history || [])) append(history,'p',[states[entry.status],entry.at,entry.note].filter(Boolean).join(' · '));
    const label = append(card,'label','الحالة ');
    const select = append(label,'select');
    options(select,row.consultation_status);
    const note = append(append(card,'label','ملاحظة إدارية '),'textarea');
    note.maxLength = 1000;
    const save = append(card,'button','حفظ الحالة والملاحظة');
    save.type = 'button';
    save.onclick = async () => {
      save.disabled = true;
      try {
        const response = await fetch(endpoint,{method:'PATCH',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({id:row.id,status:select.value,note:note.value})});
        const data = await response.json();
        if (!response.ok || !data.ok) throw new Error(data.error);
        await load();
      } catch (error) { message.textContent = error.message || 'تعذّر الحفظ.'; }
      finally { save.disabled = false; }
    };
  }
  form.addEventListener('submit',event => {event.preventDefault();filters=new URLSearchParams(new FormData(form));page=1;load();});
  next.onclick = () => {page++;load();};
  previous.onclick = () => {page--;load();};
})();
