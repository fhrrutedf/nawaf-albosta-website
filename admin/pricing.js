/* Pricing Engine admin UI — internal only, data via authenticated /api/pricing. */
(function () {
  'use strict';
  const E = window.PricingEngine;
  const root = document.getElementById('pricingApp');
  if (!root || !E) return;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt = (v, cur) => v === null || v === undefined ? 'مجهول' : Number(v).toLocaleString('en-US', { maximumFractionDigits: 2 }) + (cur ? ' ' + cur : ' $');
  const uid = p => p + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  let state = null, tab = 'calc', saveTimer = null, storageNote = '';
  let calc = freshCalc();

  function freshCalc() {
    return { client: { name:'', country:'', sector:'', type:'شركة', size:'', currency:'USD', source:'', owner:'' },
      lines: [], discountPct: 0, discountAmount: 0, priceOverride: null, feesPct: null, taxPct: null,
      commissions: [], step: 1, paymentPlan: { type:'two' }, validityDays: null, notes: '' };
  }
  const svcById = id => (state.services || []).find(s => s.id === id);
  const curOptions = sel => state.currencies.map(c => `<option value="${c.code}" ${c.code===sel?'selected':''}>${c.code} — ${esc(c.name)}</option>`).join('');

  async function load() {
    root.innerHTML = '<p>جاري تحميل محرك التسعير…</p>';
    try {
      const r = await fetch('/api/pricing', { credentials: 'same-origin' });
      const d = await r.json();
      if (!r.ok || !d.ok) { root.innerHTML = `<div class="pe-warn pe-bad">${esc(d.error || 'تعذّر التحميل')}</div>`; return; }
      state = d.state; storageNote = d.storage === 'site_settings' ? 'التخزين: Supabase (site_settings)' : 'التخزين: Supabase (سجل داخلي غير منشور — طبّق migration الجداول لاحقاً)';
      if (d.seeded) storageNote += ' — تم إنشاء البيانات الأولية (أسعار تجريبية داخلية قابلة للتعديل)';
      const draft = localStorage.getItem('pe-draft');
      if (draft) { try { calc = { ...freshCalc(), ...JSON.parse(draft) }; } catch {} }
      render();
    } catch { root.innerHTML = '<div class="pe-warn pe-bad">تعذّر الاتصال بواجهة التسعير.</div>'; }
  }
  function save(action) {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      try {
        const r = await fetch('/api/pricing', { method: 'PUT', credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ state, action }) });
        const d = await r.json();
        const el = document.getElementById('peSaveStatus');
        if (el) el.textContent = d.ok ? `حُفظ ✓ (إصدار ${d.version})` : ('خطأ حفظ: ' + (d.error || ''));
        if (d.ok) state.version = d.version;
      } catch { const el = document.getElementById('peSaveStatus'); if (el) el.textContent = 'خطأ حفظ — تحقق من الاتصال'; }
    }, 600);
  }
  function saveDraft() { try { localStorage.setItem('pe-draft', JSON.stringify(calc)); } catch {} }

  const TABS = [['calc','الحاسبة'],['services','الخدمات والأسعار'],['costs','التكاليف'],['addons','الإضافات'],['quotes','عروض الأسعار'],['log','سجل التسعير'],['settings','الإعدادات'],['reports','تقارير الربحية']];
  function render() {
    root.innerHTML = `
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;align-items:center">
        <p class="pe-help" style="margin:0">داخلي للمالك فقط — لا تظهر أي أسعار للزوار. ${esc(storageNote)}</p>
        <span id="peSaveStatus" class="pe-help"></span></div>
      <div class="pe-tabs" role="tablist">${TABS.map(([k, l]) =>
        `<button type="button" class="${tab===k?'':'secondary'}" data-tab="${k}">${l}</button>`).join('')}</div>
      <div id="pePanel"></div><div id="pePrintArea"></div>`;
    root.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); });
    ({ calc: renderCalc, services: renderServices, costs: renderCosts, addons: renderAddons,
       quotes: renderQuotes, log: renderLog, settings: renderSettings, reports: renderReports })[tab]();
  }
  const panel = () => document.getElementById('pePanel');
  const val = id => { const el = document.getElementById(id); return el ? el.value : ''; };
  const numOrNull = v => v === '' || v === null || v === undefined ? null : Number(v);

  /* ---------- Calculator ---------- */
  function renderCalc() {
    const r = E.calculate(state, calc);
    const conv = E.convert(r.finalPrice, calc.client.currency, state);
    panel().innerHTML = `<div class="pe-grid"><div>
      <div class="pe-steps">${['1. العميل','2. الخدمات','3. العمولات والخصم','4. النتيجة والعرض'].map((s, i) =>
        `<span class="${calc.step===i+1?'on':''}">${s}</span>`).join('')}</div>
      ${calc.step===1 ? clientStep() : ''}${calc.step===2 ? servicesStep() : ''}
      ${calc.step===3 ? commissionsStep() : ''}${calc.step===4 ? resultStep(r) : ''}
      <div class="pe-actions">
        ${calc.step>1?'<button type="button" class="secondary" id="pePrev">السابق</button>':''}
        ${calc.step<4?'<button type="button" id="peNext">التالي</button>':''}
        <button type="button" class="secondary" id="peDup">تكرار الحساب</button>
        <button type="button" class="secondary" id="peTpl">حفظ كقالب</button>
        <button type="button" class="secondary" id="peNew">حساب جديد</button>
      </div></div>
      <aside class="pe-card pe-summary"><h3>الملخص المالي (مباشر)</h3>
        <table>
          <tr><td>الساعات التقديرية</td><td>${r.totalHours}</td></tr>
          <tr><td>التكلفة المباشرة</td><td>${fmt(r.directCost)}</td></tr>
          <tr><td>تكلفة الوقت</td><td>${fmt(r.timeCost)}</td></tr>
          <tr><td>حصة التكاليف المشتركة</td><td>${fmt(r.sharedShare)}</td></tr>
          <tr><td>احتياطي المخاطر</td><td>${fmt(r.riskReserve)}</td></tr>
          <tr><td>التكلفة المحمّلة</td><td>${fmt(r.loadedCost)}</td></tr>
          <tr><td>مجموع الخدمات</td><td>${fmt(r.subtotal)}</td></tr>
          <tr><td>السعر المقترح (هامش مستهدف)</td><td>${fmt(r.suggestedPrice)}</td></tr>
          <tr><td>الحد الأدنى للسعر</td><td>${fmt(r.minimumPrice)}</td></tr>
          <tr><td>نقطة التعادل</td><td>${fmt(r.breakEvenPrice)}</td></tr>
          <tr><td><b>السعر النهائي</b></td><td><b>${fmt(r.finalPrice)}</b></td></tr>
          ${calc.client.currency!=='USD'?`<tr><td>بالعملة المختارة</td><td>${conv.amount===null?'سعر الصرف مجهول':fmt(conv.amount, calc.client.currency)}</td></tr>`:''}
          <tr><td>رسوم/ضرائب نسبية</td><td>${fmt(r.feesAmount)}</td></tr>
          <tr><td>عمولات</td><td>${fmt(r.commissionAmount)}</td></tr>
          <tr><td>${esc(r.profitLabel)}</td><td>${fmt(r.operatingProfit)}</td></tr>
          <tr><td>هامش الربح</td><td>${r.marginPct===null?'—':r.marginPct+'%'}</td></tr>
          <tr><td>العائد لكل ساعة</td><td>${fmt(r.revenuePerHour)}</td></tr>
          <tr><td>أقصى خصم آمن</td><td>${r.maxDiscountPct===null?'—':r.maxDiscountPct+'%'}</td></tr>
          <tr><td>استهلاك السعة الشهرية</td><td>${r.capacityUsePct===null?'السعة مجهولة':r.capacityUsePct+'%'}</td></tr>
        </table>
        ${r.warnings.map(w => `<div class="pe-warn">${esc(w)}</div>`).join('')}
        <details><summary>شرح الحساب</summary>${r.explanations.map(x => `<p class="pe-help">${esc(x)}</p>`).join('')}
        <p class="pe-help">الهامش نسبة من السعر: سعر = تكلفة محمّلة ÷ (1 − هامش − رسوم نسبية). مثال: تكلفة 100 وهامش 30% ← 142.86، وليس 130 (تلك زيادة على التكلفة).</p></details>
      </aside></div>`;
    bindCalc(r);
  }
  function clientStep() {
    const c = calc.client;
    const f = (k, l, extra='') => `<div><label>${l}<input data-client="${k}" value="${esc(c[k])}" ${extra}></label></div>`;
    return `<div class="pe-card"><h3>بيانات العميل</h3><div class="pe-row">
      ${f('name','اسم العميل/الجهة')}${f('country','الدولة')}${f('sector','القطاع')}
      <div><label>نوع العميل<select data-client="type">${['شركة','معهد','فرد','جهة حكومية','جامعة','أخرى'].map(t=>`<option ${c.type===t?'selected':''}>${t}</option>`).join('')}</select></label></div>
      ${f('size','حجم الجهة')}
      <div><label>عملة العرض<select data-client="currency">${curOptions(c.currency)}</select></label></div>
      ${f('source','مصدر العميل')}${f('owner','المسؤول عن المتابعة')}
      </div><p class="pe-help">السياسة الافتراضية: سعر موحّد بلا زيادة حسب الدولة (يمكن إضافة سياسات دول اختيارية من الإعدادات).</p></div>`;
  }
  function fieldInput(line, idx, f) {
    const v = (line.inputs || {})[f.key];
    if (f.kind === 'check') return `<div><label><input type="checkbox" data-line="${idx}" data-field="${f.key}" ${v?'checked':''} style="width:auto"> ${f.label}</label></div>`;
    if (f.kind === 'select') return `<div><label>${f.label}<select data-line="${idx}" data-field="${f.key}"><option value="">—</option>${f.options.map(o=>`<option ${v===o?'selected':''}>${o}</option>`).join('')}</select></label></div>`;
    return `<div><label>${f.label}<input type="number" step="any" min="0" data-line="${idx}" data-field="${f.key}" value="${v ?? ''}"></label></div>`;
  }
  function servicesStep() {
    const active = state.services.filter(s => s.active !== false);
    return `<div class="pe-card"><h3>الخدمات</h3>
      <div class="pe-row"><div><label>إضافة خدمة<select id="peAddService">${active.map(s =>
        `<option value="${s.id}">${esc(s.name)}${s.basePrice===null?' (السعر غير مُدخل)':''}</option>`).join('')}</select></label></div>
      <div><label>&nbsp;<button type="button" id="peAddLine" style="width:100%">+ إضافة للعرض</button></label></div></div></div>
      ${calc.lines.map((line, idx) => { const s = svcById(line.serviceId); if (!s) return '';
        const fields = [...(E.CATEGORY_FIELDS[s.category] || []), ...(s.customFields || [])];
        return `<div class="pe-line"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap">
          <b>${esc(s.name)}</b><span class="pe-badge">${E.METHOD_LABELS[s.pricingMethod] || s.pricingMethod}</span>
          ${s.trial?'<span class="pe-badge trial">سعر تجريبي داخلي</span>':''}
          <button type="button" class="secondary" data-remove-line="${idx}" style="margin:0;padding:4px 10px;font-size:12.5px">حذف السطر</button></div>
          <div class="pe-row" style="margin-top:10px">
            <div><label>الكمية<input type="number" step="any" min="0" data-line="${idx}" data-prop="qty" value="${line.qty ?? 1}"></label></div>
            <div><label>خصم السطر %<input type="number" step="any" min="0" data-line="${idx}" data-prop="discountPct" value="${line.discountPct ?? ''}"></label></div>
            <div><label>مستوى التعقيد<select data-line="${idx}" data-prop="complexityLevel">${E.COMPLEXITY_LEVELS.map(l =>
              `<option value="${l.level}" ${Number(line.complexityLevel||1)===l.level?'selected':''}>${l.level}. ${l.label} (+${l.pct}%)</option>`).join('')}</select></label></div>
            <div><label>التعقيد يُحسب<select data-line="${idx}" data-prop="complexityMode">
              <option value="price" ${line.complexityMode!=='hours'?'selected':''}>نسبة من السعر</option>
              <option value="hours" ${line.complexityMode==='hours'?'selected':''}>ساعات إضافية فقط (بلا سعر)</option></select></label></div>
            <div><label>تعديل الساعات يدوياً<input type="number" step="any" min="0" data-line="${idx}" data-prop="hoursOverride" value="${line.hoursOverride ?? ''}" placeholder="اتركه فارغاً للحساب التلقائي"></label></div>
            ${fields.map(f => fieldInput(line, idx, f)).join('')}
          </div>
          <p class="pe-help">عوامل التعقيد المؤثرة: ${E.COMPLEXITY_FACTORS.join('، ')}. لا يُحتسب التعقيد سعراً وساعات معاً.</p>
          <div class="pe-actions">
            <button type="button" class="secondary" data-add-addon="${idx}">+ إضافة مدفوعة</button>
            <button type="button" class="secondary" data-add-cost="${idx}">+ تكلفة مباشرة</button>
          </div>
          ${(line.addons||[]).map((a, ai) => `<div class="pe-row" style="margin-top:8px">
            <div><label>إضافة: الاسم<input data-addon="${idx}:${ai}" data-aprop="name" value="${esc(a.name)}"></label></div>
            <div><label>المبلغ $<input type="number" step="any" data-addon="${idx}:${ai}" data-aprop="amount" value="${a.amount ?? ''}"></label></div>
            <div><label>أو نسبة %<input type="number" step="any" data-addon="${idx}:${ai}" data-aprop="pct" value="${a.pct ?? ''}"></label></div>
            <div><label>ساعاتها<input type="number" step="any" data-addon="${idx}:${ai}" data-aprop="hours" value="${a.hours ?? ''}"></label></div></div>`).join('')}
          ${(line.directCosts||[]).map((c, ci) => `<div class="pe-row" style="margin-top:8px">
            <div><label>تكلفة مباشرة: الاسم<input data-dcost="${idx}:${ci}" data-cprop="name" value="${esc(c.name)}"></label></div>
            <div><label>المبلغ $<input type="number" step="any" data-dcost="${idx}:${ci}" data-cprop="amount" value="${c.amount ?? ''}" placeholder="فارغ = مجهول"></label></div>
            <div><label>المتحمّل<select data-dcost="${idx}:${ci}" data-cprop="bearer">
              <option value="platform" ${c.bearer==='platform'?'selected':''}>المنصة</option>
              <option value="client" ${c.bearer==='client'?'selected':''}>العميل (خارج الحساب)</option>
              <option value="reimbursed" ${c.bearer==='reimbursed'?'selected':''}>يُعاد تحصيلها</option></select></label></div></div>`).join('')}
        </div>`; }).join('') || '<p class="pe-help">لم تُضف خدمات بعد.</p>'}`;
  }
  function commissionsStep() {
    return `<div class="pe-card"><h3>الخصم والرسوم والعمولات</h3><div class="pe-row">
      <div><label>خصم عام %<input type="number" step="any" id="peDiscPct" value="${calc.discountPct || ''}"></label></div>
      <div><label>خصم مبلغ $<input type="number" step="any" id="peDiscAmt" value="${calc.discountAmount || ''}"></label></div>
      <div><label>سعر نهائي يدوي $<input type="number" step="any" id="peOverride" value="${calc.priceOverride ?? ''}" placeholder="فارغ = تلقائي"></label></div>
      <div><label>رسوم دفع/تحصيل %<input type="number" step="any" id="peFees" value="${calc.feesPct ?? ''}" placeholder="بلا افتراضي"></label></div>
      <div><label>ضرائب/استقطاع %<input type="number" step="any" id="peTax" value="${calc.taxPct ?? ''}" placeholder="بلا افتراضي"></label></div>
      </div>
      <h4>العمولات (اختيارية — لا نسبة افتراضية، ويظهر أثرها في الملخص قبل الاعتماد)</h4>
      ${calc.commissions.map((c, i) => `<div class="pe-row" style="margin-bottom:8px">
        <div><label>النوع<select data-comm="${i}" data-k="type">${E.COMMISSION_TYPES.map(t =>
          `<option value="${t}" ${c.type===t?'selected':''}>${E.COMMISSION_LABELS[t]}</option>`).join('')}</select></label></div>
        <div><label>الأساس<select data-comm="${i}" data-k="basis">
          ${[['contract','نسبة من قيمة العقد'],['collected','نسبة من المحصّل'],['profit','نسبة من الربح المعرّف'],['fixed','مبلغ ثابت']].map(([v,l]) =>
            `<option value="${v}" ${c.basis===v?'selected':''}>${l}</option>`).join('')}</select></label></div>
        <div><label>النسبة %<input type="number" step="any" data-comm="${i}" data-k="pct" value="${c.pct ?? ''}"></label></div>
        <div><label>أو المبلغ $<input type="number" step="any" data-comm="${i}" data-k="amount" value="${c.amount ?? ''}"></label></div>
        <div><label>المستفيد<input data-comm="${i}" data-k="name" value="${esc(c.name || '')}"></label></div>
        <div><label>&nbsp;<button type="button" class="secondary" data-del-comm="${i}" style="width:100%">حذف</button></label></div>
      </div>`).join('')}
      <div class="pe-actions"><button type="button" class="secondary" id="peAddComm">+ عمولة</button></div></div>`;
  }
  function resultStep(r) {
    const scen = E.scenarios(state, calc), sims = E.simulations(state, calc);
    return `<div class="pe-card"><h3>السيناريوهات</h3><div style="overflow:auto"><table class="pe-table">
      <tr><th>السيناريو</th><th>النطاق</th><th>السعر</th><th>التكلفة</th><th>الربح</th><th>الهامش</th><th>الساعات</th><th>المدة (أسابيع)</th></tr>
      ${scen.map(s => `<tr><td><b>${s.label}</b></td><td>${esc(s.note)}</td><td>${fmt(s.price)}</td><td>${fmt(s.cost)}</td>
        <td>${fmt(s.profit)}</td><td>${s.marginPct ?? '—'}%</td><td>${s.hours}</td><td>${s.durationWeeks ?? 'مجهولة'}</td></tr>`).join('')}
      </table></div></div>
      <div class="pe-card"><h3>المحاكاة</h3><div style="overflow:auto"><table class="pe-table">
      <tr><th>الحالة</th><th>السعر النهائي</th><th>الربح</th><th>الهامش</th><th>الساعات</th><th>تنبيه</th></tr>
      ${sims.map(s => `<tr><td>${esc(s.label)}</td><td>${fmt(s.finalPrice, s.currency)}</td><td>${fmt(s.profit, s.currency)}</td>
        <td>${s.marginPct ?? '—'}%</td><td>${s.hours}</td>
        <td>${s.belowMinimum?'⚠ تحت الحد الأدنى ':''}${s.overCapacity?'⚠ تجاوز السعة':''}</td></tr>`).join('')}
      </table></div></div>
      <div class="pe-card"><h3>إنشاء عرض السعر</h3><div class="pe-row">
        <div><label>خطة الدفعات<select id="pePlan">
          ${[['single','دفعة واحدة'],['two','دفعتان'],['three','ثلاث دفعات'],['monthly','شهري'],['milestones','مراحل'],['custom','مخصص']].map(([v,l]) =>
            `<option value="${v}" ${calc.paymentPlan.type===v?'selected':''}>${l}</option>`).join('')}</select></label></div>
        <div><label>عدد الأشهر (للشهري)<input type="number" id="pePlanMonths" value="${calc.paymentPlan.months || 3}"></label></div>
        <div><label>صلاحية العرض (أيام)<input type="number" id="peValidity" value="${calc.validityDays ?? state.settings.quoteValidityDays}"></label></div>
        <div><label>ملاحظات داخلية<input id="peNotes" value="${esc(calc.notes)}"></label></div>
      </div>
      <div class="pe-actions"><button type="button" id="peCreateQuote">إنشاء عرض سعر</button></div>
      <p class="pe-help">يُنشأ العرض كمسودة برقم فريد ونسخة قواعد محفوظة. لا إرسال تلقائياً — تراجعه وترسله بنفسك.</p></div>`;
  }
  function bindCalc(r) {
    const rerender = () => { saveDraft(); renderCalc(); };
    panel().querySelectorAll('[data-client]').forEach(el => el.onchange = () => { calc.client[el.dataset.client] = el.value; rerender(); });
    panel().querySelectorAll('[data-line][data-field]').forEach(el => el.onchange = () => {
      const line = calc.lines[Number(el.dataset.line)]; line.inputs = line.inputs || {};
      line.inputs[el.dataset.field] = el.type === 'checkbox' ? el.checked : (el.type === 'number' ? numOrNull(el.value) : el.value);
      rerender();
    });
    panel().querySelectorAll('[data-line][data-prop]').forEach(el => el.onchange = () => {
      const line = calc.lines[Number(el.dataset.line)], p = el.dataset.prop;
      line[p] = ['qty','discountPct','hoursOverride','complexityLevel'].includes(p) ? numOrNull(el.value) : el.value;
      rerender();
    });
    panel().querySelectorAll('[data-addon]').forEach(el => el.onchange = () => {
      const [li, ai] = el.dataset.addon.split(':').map(Number), p = el.dataset.aprop;
      calc.lines[li].addons[ai][p] = p === 'name' ? el.value : numOrNull(el.value); rerender();
    });
    panel().querySelectorAll('[data-dcost]').forEach(el => el.onchange = () => {
      const [li, ci] = el.dataset.dcost.split(':').map(Number), p = el.dataset.cprop;
      calc.lines[li].directCosts[ci][p] = p === 'amount' ? numOrNull(el.value) : el.value; rerender();
    });
    panel().querySelectorAll('[data-remove-line]').forEach(b => b.onclick = () => { calc.lines.splice(Number(b.dataset.removeLine), 1); rerender(); });
    panel().querySelectorAll('[data-add-addon]').forEach(b => b.onclick = () => {
      const line = calc.lines[Number(b.dataset.addAddon)]; line.addons = line.addons || [];
      line.addons.push({ name: '', amount: null, pct: null, hours: null }); rerender();
    });
    panel().querySelectorAll('[data-add-cost]').forEach(b => b.onclick = () => {
      const line = calc.lines[Number(b.dataset.addCost)]; line.directCosts = line.directCosts || [];
      line.directCosts.push({ name: '', amount: null, bearer: 'platform' }); rerender();
    });
    const addLine = document.getElementById('peAddLine');
    if (addLine) addLine.onclick = () => { calc.lines.push({ serviceId: val('peAddService'), qty: 1, inputs: {}, addons: [], directCosts: [], complexityLevel: 1 }); rerender(); };
    const bindNum = (id, key) => { const el = document.getElementById(id); if (el) el.onchange = () => { calc[key] = numOrNull(el.value) ?? 0; if (['priceOverride','feesPct','taxPct'].includes(key)) calc[key] = numOrNull(el.value); rerender(); }; };
    bindNum('peDiscPct','discountPct'); bindNum('peDiscAmt','discountAmount'); bindNum('peOverride','priceOverride');
    bindNum('peFees','feesPct'); bindNum('peTax','taxPct');
    panel().querySelectorAll('[data-comm]').forEach(el => el.onchange = () => {
      const c = calc.commissions[Number(el.dataset.comm)], k = el.dataset.k;
      c[k] = ['pct','amount'].includes(k) ? numOrNull(el.value) : el.value; rerender();
    });
    panel().querySelectorAll('[data-del-comm]').forEach(b => b.onclick = () => { calc.commissions.splice(Number(b.dataset.delComm), 1); rerender(); });
    const addComm = document.getElementById('peAddComm');
    if (addComm) addComm.onclick = () => { calc.commissions.push({ type:'sales', basis:'contract', pct:null, amount:null, name:'' }); rerender(); };
    const prev = document.getElementById('pePrev'), next = document.getElementById('peNext');
    if (prev) prev.onclick = () => { calc.step--; rerender(); };
    if (next) next.onclick = () => { calc.step++; rerender(); };
    document.getElementById('peNew').onclick = () => { calc = freshCalc(); saveDraft(); renderCalc(); };
    document.getElementById('peDup').onclick = () => { calc = JSON.parse(JSON.stringify(calc)); calc.step = 1; saveDraft(); renderCalc(); };
    document.getElementById('peTpl').onclick = () => {
      state.templates.push({ id: uid('tpl'), name: 'قالب ' + new Date().toLocaleDateString('ar'), calc: JSON.parse(JSON.stringify(calc)) });
      save('template-add'); alert('حُفظ القالب. تجده في سجل التسعير.');
    };
    const create = document.getElementById('peCreateQuote');
    if (create) create.onclick = () => createQuote(r);
    const plan = document.getElementById('pePlan');
    if (plan) plan.onchange = () => { calc.paymentPlan.type = plan.value; saveDraft(); };
  }
  function createQuote(r) {
    const planType = val('pePlan') || 'two';
    const plan = { type: planType, months: Number(val('pePlanMonths') || 3) };
    const validity = Number(val('peValidity') || state.settings.quoteValidityDays || 14);
    const now = new Date();
    const conv = E.convert(r.finalPrice, calc.client.currency, state);
    const quote = {
      id: uid('q'), number: E.nextQuoteNumber(state, now), version: 1, rulesVersion: state.rulesVersion || 1,
      status: 'draft', createdAt: now.toISOString(), validUntil: new Date(now.getTime() + validity * 864e5).toISOString(),
      client: { ...calc.client }, currency: calc.client.currency, fxRate: conv.rate, fxRateDate: conv.rateDate,
      lines: JSON.parse(JSON.stringify(calc.lines)), discountPct: calc.discountPct,
      commissions: JSON.parse(JSON.stringify(calc.commissions)), feesPct: calc.feesPct, taxPct: calc.taxPct,
      priceOverride: calc.priceOverride, notes: val('peNotes') || calc.notes, rejectionReason: '',
      termsAr: state.settings.termsAr, termsEn: state.settings.termsEn,
      totals: { finalPrice: r.finalPrice, finalPriceConverted: conv.amount, loadedCost: r.loadedCost,
        operatingProfit: r.operatingProfit, marginPct: r.marginPct, totalHours: r.totalHours,
        subtotal: r.subtotal, feesAmount: r.feesAmount, commissionAmount: r.commissionAmount,
        lineSummary: r.lines.map(L => ({ name: L.service.name, qty: L.line.qty || 1, hours: L.hours.total, lineTotal: L.lineTotal,
          description: L.service.description || '', scope: L.service.scope || '', deliverables: L.service.deliverables || '' })) },
      payments: E.installmentPlan(r.finalPrice, plan).map(p => ({ ...p, dueDate: '', paidAmount: 0, method: '', actualFees: null, status: 'مستحقة', notes: '' })),
      actual: { hours: null, costs: null, expenses: null, commissions: null, fees: null, revisions: null }
    };
    state.quotes.unshift(quote); save('quote-create:' + quote.number);
    tab = 'quotes'; render();
  }

  /* ---------- Services ---------- */
  function renderServices() {
    panel().innerHTML = `<div class="pe-card"><h3>الخدمات والأسعار (ديناميكية — تُضاف وتُسعّر من هنا بلا كود)</h3>
      <p class="pe-help">الأسعار التجريبية الداخلية موسومة ولا تُنشر. اترك السعر فارغاً إن كان غير معتمد — يُعامل كمجهول لا كصفر.</p>
      <div style="overflow:auto"><table class="pe-table"><tr><th>الخدمة</th><th>الفئة</th><th>طريقة التسعير</th><th>السعر $</th><th>ساعات/وحدة</th><th>مفعّلة</th><th></th></tr>
      ${state.services.map((s, i) => `<tr>
        <td><input data-svc="${i}" data-k="name" value="${esc(s.name)}" style="min-width:170px">${s.trial?' <span class="pe-badge trial">تجريبي</span>':''}</td>
        <td><select data-svc="${i}" data-k="category">${[['training','تدريب'],['automation','أتمتة/أنظمة'],['product','منتج رقمي'],['service','خدمة'],['subscription','اشتراك/صيانة']].map(([v,l]) =>
          `<option value="${v}" ${s.category===v?'selected':''}>${l}</option>`).join('')}</select></td>
        <td><select data-svc="${i}" data-k="pricingMethod">${E.PRICING_METHODS.map(m =>
          `<option value="${m}" ${s.pricingMethod===m?'selected':''}>${E.METHOD_LABELS[m]}</option>`).join('')}</select></td>
        <td><input type="number" step="any" data-svc="${i}" data-k="basePrice" value="${s.basePrice ?? ''}" placeholder="مجهول" style="width:95px"></td>
        <td><input type="number" step="any" data-svc="${i}" data-k="hoursPerUnit" value="${s.hoursPerUnit ?? ''}" style="width:80px"></td>
        <td><input type="checkbox" data-svc="${i}" data-k="active" ${s.active!==false?'checked':''}></td>
        <td><button type="button" class="secondary" data-svc-detail="${i}" style="margin:0;padding:4px 10px;font-size:12.5px">تفاصيل/شرائح</button></td></tr>`).join('')}
      </table></div>
      <div class="pe-actions"><button type="button" id="peAddSvc">+ خدمة جديدة</button></div>
      <div id="peSvcDetail"></div></div>`;
    panel().querySelectorAll('[data-svc]').forEach(el => el.onchange = () => {
      const s = state.services[Number(el.dataset.svc)], k = el.dataset.k;
      s[k] = el.type === 'checkbox' ? el.checked : (['basePrice','hoursPerUnit'].includes(k) ? numOrNull(el.value) : el.value);
      if (k === 'basePrice') s.trial = false;
      save('service-update:' + s.id);
    });
    document.getElementById('peAddSvc').onclick = () => {
      state.services.push({ id: uid('svc'), name: 'خدمة جديدة', category: 'service', pricingMethod: 'fixed',
        basePrice: null, currency: 'USD', hoursPerUnit: null, tiers: [], active: true, trial: false,
        description: '', scope: '', deliverables: '', customFields: [] });
      save('service-add'); renderServices();
    };
    panel().querySelectorAll('[data-svc-detail]').forEach(b => b.onclick = () => svcDetail(Number(b.dataset.svcDetail)));
  }
  function svcDetail(i) {
    const s = state.services[i];
    document.getElementById('peSvcDetail').innerHTML = `<div class="pe-line"><b>${esc(s.name)}</b>
      <div class="pe-row" style="margin-top:10px">
        <div><label>الوصف (يظهر في العرض)<textarea data-sd="description" rows="2">${esc(s.description)}</textarea></label></div>
        <div><label>النطاق<textarea data-sd="scope" rows="2">${esc(s.scope)}</textarea></label></div>
        <div><label>المخرجات<textarea data-sd="deliverables" rows="2">${esc(s.deliverables)}</textarea></label></div>
      </div>
      <h4>شرائح الكميات (سعر الوحدة حسب الكمية)</h4>
      ${(s.tiers||[]).map((t, ti) => `<div class="pe-row">
        <div><label>من كمية<input type="number" data-tier="${ti}" data-k="minQty" value="${t.minQty ?? ''}"></label></div>
        <div><label>إلى كمية<input type="number" data-tier="${ti}" data-k="maxQty" value="${t.maxQty ?? ''}" placeholder="بلا حد"></label></div>
        <div><label>سعر الوحدة $<input type="number" step="any" data-tier="${ti}" data-k="price" value="${t.price ?? ''}"></label></div></div>`).join('')}
      <div class="pe-actions"><button type="button" class="secondary" id="peAddTier">+ شريحة</button>
      <button type="button" class="secondary" id="peAddField">+ حقل مخصص للحاسبة</button></div>
      ${(s.customFields||[]).map((f, fi) => `<div class="pe-row">
        <div><label>حقل مخصص: الاسم<input data-cf="${fi}" value="${esc(f.label)}"></label></div></div>`).join('')}
      </div>`;
    document.querySelectorAll('[data-sd]').forEach(el => el.onchange = () => { s[el.dataset.sd] = el.value; save('service-detail:' + s.id); });
    document.querySelectorAll('[data-tier]').forEach(el => el.onchange = () => {
      s.tiers[Number(el.dataset.tier)][el.dataset.k] = numOrNull(el.value); save('service-tiers:' + s.id);
    });
    document.getElementById('peAddTier').onclick = () => { s.tiers = s.tiers || []; s.tiers.push({ minQty: 1, maxQty: null, price: null }); save('service-tiers:' + s.id); svcDetail(i); };
    document.getElementById('peAddField').onclick = () => { s.customFields = s.customFields || [];
      s.customFields.push({ key: uid('f'), label: 'حقل جديد', kind: 'number' }); save('service-fields:' + s.id); svcDetail(i); };
    document.querySelectorAll('[data-cf]').forEach(el => el.onchange = () => { s.customFields[Number(el.dataset.cf)].label = el.value; save('service-fields:' + s.id); });
  }

  /* ---------- Costs ---------- */
  function renderCosts() {
    panel().innerHTML = `<div class="pe-card"><h3>التكاليف المركزية</h3>
      <p class="pe-help">المباشرة تُربط بالعرض، والمشتركة تُوزَّع حسب الساعات من السعة الشهرية (قابلة للتعديل بنسبة التخصيص، بلا احتساب مزدوج).
      أدوات العميل خارج الحساب. المجهول يبقى مجهولاً مع تنبيه — لا يُحسب صفراً.</p>
      <div style="overflow:auto"><table class="pe-table"><tr><th>البند</th><th>النوع</th><th>النطاق</th><th>المتحمّل</th><th>الدورية</th><th>المبلغ $</th><th>تخصيص %</th><th>مجهول</th></tr>
      ${state.costItems.map((c, i) => `<tr>
        <td><input data-cost="${i}" data-k="name" value="${esc(c.name)}" style="min-width:150px"></td>
        <td><input data-cost="${i}" data-k="kind" value="${esc(c.kind || '')}" style="width:90px"></td>
        <td><select data-cost="${i}" data-k="scope">${[['direct','مباشر'],['shared','مشترك']].map(([v,l]) =>
          `<option value="${v}" ${c.scope===v?'selected':''}>${l}</option>`).join('')}</select></td>
        <td><select data-cost="${i}" data-k="bearer">${[['platform','المنصة'],['client','العميل'],['reimbursed','يُعاد تحصيلها']].map(([v,l]) =>
          `<option value="${v}" ${c.bearer===v?'selected':''}>${l}</option>`).join('')}</select></td>
        <td><select data-cost="${i}" data-k="period">${[['monthly','شهري'],['annual','سنوي'],['project','للمشروع'],['hour','للساعة']].map(([v,l]) =>
          `<option value="${v}" ${c.period===v?'selected':''}>${l}</option>`).join('')}</select></td>
        <td><input type="number" step="any" data-cost="${i}" data-k="amount" value="${c.amount ?? ''}" placeholder="مجهول" style="width:95px"></td>
        <td><input type="number" step="any" data-cost="${i}" data-k="allocationPct" value="${c.allocationPct ?? 100}" style="width:70px"></td>
        <td><input type="checkbox" data-cost="${i}" data-k="unknown" ${c.unknown?'checked':''}></td></tr>`).join('')}
      </table></div>
      <div class="pe-actions"><button type="button" id="peAddCost">+ بند تكلفة</button></div></div>`;
    panel().querySelectorAll('[data-cost]').forEach(el => el.onchange = () => {
      const c = state.costItems[Number(el.dataset.cost)], k = el.dataset.k;
      c[k] = el.type === 'checkbox' ? el.checked : (['amount','allocationPct'].includes(k) ? numOrNull(el.value) : el.value);
      if (k === 'amount' && c.amount !== null) c.unknown = false;
      save('cost-update');
    });
    document.getElementById('peAddCost').onclick = () => {
      state.costItems.push({ id: uid('c'), name: 'بند جديد', kind: '', scope: 'shared', bearer: 'platform',
        period: 'monthly', amount: null, allocationPct: 100, unknown: true });
      save('cost-add'); renderCosts();
    };
  }

  /* ---------- Addons ---------- */
  function renderAddons() {
    panel().innerHTML = `<div class="pe-card"><h3>الإضافات المدفوعة (قابلة لإعادة الاستخدام)</h3>
      <div style="overflow:auto"><table class="pe-table"><tr><th>الإضافة</th><th>المبلغ $</th><th>أو نسبة %</th><th>ساعات</th></tr>
      ${state.addons.map((a, i) => `<tr>
        <td><input data-addon-lib="${i}" data-k="name" value="${esc(a.name)}" style="min-width:180px"></td>
        <td><input type="number" step="any" data-addon-lib="${i}" data-k="amount" value="${a.amount ?? ''}" placeholder="مجهول" style="width:100px"></td>
        <td><input type="number" step="any" data-addon-lib="${i}" data-k="pct" value="${a.pct ?? ''}" style="width:90px"></td>
        <td><input type="number" step="any" data-addon-lib="${i}" data-k="hours" value="${a.hours ?? ''}" style="width:80px"></td></tr>`).join('')}
      </table></div>
      <div class="pe-actions"><button type="button" id="peAddAddonLib">+ إضافة</button></div>
      <p class="pe-help">تُستخدم داخل الحاسبة من زر «+ إضافة مدفوعة» في كل سطر خدمة.</p></div>`;
    panel().querySelectorAll('[data-addon-lib]').forEach(el => el.onchange = () => {
      const a = state.addons[Number(el.dataset.addonLib)], k = el.dataset.k;
      a[k] = k === 'name' ? el.value : numOrNull(el.value); save('addon-update');
    });
    document.getElementById('peAddAddonLib').onclick = () => {
      state.addons.push({ id: uid('a'), name: 'إضافة جديدة', amount: null, pct: null, hours: null });
      save('addon-add'); renderAddons();
    };
  }

  /* ---------- Quotes ---------- */
  function renderQuotes() {
    panel().innerHTML = `<div class="pe-card"><h3>عروض الأسعار</h3>
      ${state.quotes.length ? `<div style="overflow:auto"><table class="pe-table">
        <tr><th>الرقم</th><th>العميل</th><th>الحالة</th><th>الإجمالي</th><th>المحصّل</th><th>المتبقي</th><th>الصلاحية</th><th>إجراءات</th></tr>
        ${state.quotes.map((q, i) => { const paid = (q.payments||[]).reduce((s,p)=>s+Number(p.paidAmount||0),0);
          return `<tr><td dir="ltr">${esc(q.number)} <small>v${q.version}</small></td><td>${esc(q.client.name || '—')}<br><small>${esc(q.client.country || '')}</small></td>
          <td><select data-qstatus="${i}">${E.QUOTE_STATUSES.map(s =>
            `<option value="${s}" ${q.status===s?'selected':''}>${E.STATUS_LABELS[s]}</option>`).join('')}</select></td>
          <td>${fmt(q.totals.finalPrice)}</td><td>${fmt(paid)}</td><td>${fmt(q.totals.finalPrice - paid)}</td>
          <td>${esc(String(q.validUntil||'').slice(0,10))}</td>
          <td><div class="pe-actions" style="margin:0">
            <button type="button" class="secondary" data-qview="${i}">معاينة/PDF</button>
            <button type="button" class="secondary" data-qcopy="${i}">نسخ كإصدار</button>
            <button type="button" class="secondary" data-qedit="${i}">تعديل بالحاسبة</button>
            <button type="button" class="secondary" data-qpay="${i}">الدفعات والفعلي</button>
          </div></td></tr>`; }).join('')}</table></div>`
        : '<p class="pe-help">لا عروض بعد — أنشئ أول عرض من الحاسبة.</p>'}
      <div id="peQuoteDetail"></div></div>`;
    panel().querySelectorAll('[data-qstatus]').forEach(el => el.onchange = () => {
      const q = state.quotes[Number(el.dataset.qstatus)]; q.status = el.value;
      if (q.status === 'rejected' && !q.rejectionReason) q.rejectionReason = prompt('سبب الرفض (للتقارير):') || '';
      save('quote-status:' + q.number); renderQuotes();
    });
    panel().querySelectorAll('[data-qview]').forEach(b => b.onclick = () => quotePreview(Number(b.dataset.qview)));
    panel().querySelectorAll('[data-qcopy]').forEach(b => b.onclick = () => {
      const q = JSON.parse(JSON.stringify(state.quotes[Number(b.dataset.qcopy)]));
      q.id = uid('q'); q.version = (q.version || 1) + 1; q.status = 'draft';
      q.number = E.nextQuoteNumber(state); q.createdAt = new Date().toISOString();
      state.quotes.unshift(q); save('quote-copy'); renderQuotes();
    });
    panel().querySelectorAll('[data-qedit]').forEach(b => b.onclick = () => {
      const q = state.quotes[Number(b.dataset.qedit)];
      calc = { ...freshCalc(), client: { ...q.client }, lines: JSON.parse(JSON.stringify(q.lines)),
        discountPct: q.discountPct || 0, commissions: JSON.parse(JSON.stringify(q.commissions || [])),
        feesPct: q.feesPct, taxPct: q.taxPct, priceOverride: q.priceOverride, step: 2 };
      saveDraft(); tab = 'calc'; render();
    });
    panel().querySelectorAll('[data-qpay]').forEach(b => b.onclick = () => quotePayments(Number(b.dataset.qpay)));
  }
  function quotePayments(i) {
    const q = state.quotes[i], act = E.actualProfitability(q);
    document.getElementById('peQuoteDetail').innerHTML = `<div class="pe-line"><b>${esc(q.number)} — الدفعات والربحية الفعلية</b>
      <div style="overflow:auto"><table class="pe-table"><tr><th>الدفعة</th><th>المطلوب</th><th>المدفوع</th><th>المتبقي</th><th>الاستحقاق</th><th>الوسيلة</th><th>رسوم فعلية</th><th>الحالة</th><th>ملاحظات</th></tr>
      ${q.payments.map((p, pi) => `<tr><td>${esc(p.label)} (${p.pct}%)</td><td>${fmt(p.amount)}</td>
        <td><input type="number" step="any" data-pay="${pi}" data-k="paidAmount" value="${p.paidAmount || ''}" style="width:90px"></td>
        <td>${fmt(Math.max(0, p.amount - Number(p.paidAmount || 0)))}</td>
        <td><input type="date" data-pay="${pi}" data-k="dueDate" value="${esc(p.dueDate || '')}"></td>
        <td><input data-pay="${pi}" data-k="method" value="${esc(p.method || '')}" style="width:100px"></td>
        <td><input type="number" step="any" data-pay="${pi}" data-k="actualFees" value="${p.actualFees ?? ''}" style="width:80px"></td>
        <td><select data-pay="${pi}" data-k="status">${['مستحقة','مدفوعة جزئياً','مدفوعة','متأخرة'].map(s =>
          `<option ${p.status===s?'selected':''}>${s}</option>`).join('')}</select></td>
        <td><input data-pay="${pi}" data-k="notes" value="${esc(p.notes || '')}"></td></tr>`).join('')}
      </table></div>
      <h4>الفعلي مقابل التقديري</h4><div class="pe-row">
        ${[['hours','ساعات فعلية'],['costs','تكاليف فعلية $'],['expenses','مصاريف $'],['commissions','عمولات فعلية $'],['fees','رسوم فعلية $'],['revisions','تعديلات فعلية']].map(([k,l]) =>
          `<div><label>${l}<input type="number" step="any" data-actual="${k}" value="${q.actual[k] ?? ''}"></label></div>`).join('')}
      </div>
      <p class="pe-help">المحصّل: ${fmt(act.collected)} — التكلفة الفعلية: ${fmt(act.actualCost)} — الربح الفعلي: ${fmt(act.actualProfit)}
      — الانحراف عن التقديري: ${act.variance === null ? 'مجهول' : fmt(act.variance)} — انحراف الساعات: ${act.hoursVariance ?? 'مجهول'}</p></div>`;
    document.querySelectorAll('[data-pay]').forEach(el => el.onchange = () => {
      const p = q.payments[Number(el.dataset.pay)], k = el.dataset.k;
      p[k] = ['paidAmount','actualFees'].includes(k) ? numOrNull(el.value) : el.value;
      save('payment-update:' + q.number); quotePayments(i);
    });
    document.querySelectorAll('[data-actual]').forEach(el => el.onchange = () => {
      q.actual[el.dataset.actual] = numOrNull(el.value); save('actual-update:' + q.number); quotePayments(i);
    });
  }
  function quotePreview(i) {
    const q = state.quotes[i];
    const build = lang => {
      const ar = lang === 'ar';
      const t = ar ? { title:'عرض سعر', num:'الرقم', date:'التاريخ', valid:'صالح حتى', client:'العميل', svc:'الخدمة',
        qty:'الكمية', total:'الإجمالي', sub:'المجموع', disc:'الخصم', pay:'خطة الدفعات', terms:'الشروط والأحكام',
        excl:'الاستثناءات ومسؤوليات العميل', support:'الدعم والتعديلات' }
        : { title:'Quotation', num:'Number', date:'Date', valid:'Valid until', client:'Client', svc:'Service',
        qty:'Qty', total:'Total', sub:'Subtotal', disc:'Discount', pay:'Payment plan', terms:'Terms & conditions',
        excl:'Exclusions & client responsibilities', support:'Support & revisions' };
      const money = v => q.currency === 'USD' || !q.fxRate ? fmt(v, 'USD')
        : fmt(Math.round(v * q.fxRate * 100) / 100, q.currency);
      return `<div dir="${ar?'rtl':'ltr'}" style="font-family:inherit;padding:24px;max-width:800px;margin:auto;background:#fff;color:#111">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #E31E24;padding-bottom:12px">
          <div><b style="font-size:22px">${ar?'نواف البوسطة':'Nawaf Albosta'}</b><br><small>Manasa Digital — manasadigital.com</small></div>
          <div style="text-align:${ar?'left':'right'}"><b style="font-size:20px">${t.title}</b><br>
          <small>${t.num}: ${esc(q.number)} · ${t.date}: ${esc(String(q.createdAt).slice(0,10))} · ${t.valid}: ${esc(String(q.validUntil).slice(0,10))}</small></div></div>
        <p><b>${t.client}:</b> ${esc(q.client.name || '—')}${q.client.country ? ' — ' + esc(q.client.country) : ''}</p>
        <table style="width:100%;border-collapse:collapse">
          <tr style="background:#FFF0F2"><th style="padding:8px;text-align:${ar?'right':'left'}">${t.svc}</th>
          <th style="padding:8px">${t.qty}</th><th style="padding:8px">${t.total}</th></tr>
          ${q.totals.lineSummary.map(l => `<tr style="border-bottom:1px solid #eee">
            <td style="padding:8px"><b>${esc(l.name)}</b>${l.description?`<br><small>${esc(l.description)}</small>`:''}
            ${l.scope?`<br><small>${esc(l.scope)}</small>`:''}${l.deliverables?`<br><small>${esc(l.deliverables)}</small>`:''}</td>
            <td style="padding:8px;text-align:center">${l.qty}</td><td style="padding:8px;text-align:center">${money(l.lineTotal)}</td></tr>`).join('')}
        </table>
        <p>${t.sub}: ${money(q.totals.subtotal)}${q.discountPct?` · ${t.disc}: ${q.discountPct}%`:''}<br>
        <b style="font-size:18px">${t.total}: ${money(q.totals.finalPrice)}</b>
        ${q.currency!=='USD'&&q.fxRate?`<br><small>1 USD = ${q.fxRate} ${q.currency}${q.fxRateDate?' ('+esc(q.fxRateDate)+')':''}</small>`:''}</p>
        <h4>${t.pay}</h4><ul>${q.payments.map(p => `<li>${esc(p.label)}: ${money(p.amount)} (${p.pct}%)${p.dueDate?' — '+esc(p.dueDate):''}</li>`).join('')}</ul>
        <h4>${t.support}</h4><p><small>${ar?'يُتفق على نطاق الدعم وعدد جولات التعديل المشمولة في نطاق كل خدمة أعلاه.':'Support scope and included revision rounds are as stated in each service scope above.'}</small></p>
        <h4>${t.excl}</h4><p><small>${ar?'لا يشمل العرض أدوات أو اشتراكات الطرف الثالث الخاصة بالعميل، ولا أي عمل خارج النطاق المذكور. يوفّر العميل الوصول والبيانات اللازمة في الوقت المناسب.':'Excludes client third-party tools/subscriptions and any work outside the stated scope. Client provides timely access and data.'}</small></p>
        <h4>${t.terms}</h4><p><small>${esc(ar ? q.termsAr : q.termsEn)}</small></p>
      </div>`;
    };
    document.getElementById('peQuoteDetail').innerHTML = `<div class="pe-actions">
      <button type="button" id="peLangAr">عربي</button><button type="button" class="secondary" id="peLangEn">English</button>
      <button type="button" class="secondary" id="pePrint">طباعة / حفظ PDF</button></div>
      <p class="pe-help">المعاينة للعميل فقط: لا تكاليف ولا أرباح ولا عمولات. لا إرسال تلقائياً.</p><div id="peQuoteDoc"></div>`;
    const doc = document.getElementById('peQuoteDoc');
    const show = lang => { doc.innerHTML = build(lang); };
    show('ar');
    document.getElementById('peLangAr').onclick = () => show('ar');
    document.getElementById('peLangEn').onclick = () => show('en');
    document.getElementById('pePrint').onclick = () => {
      document.getElementById('pePrintArea').innerHTML = doc.innerHTML; window.print();
    };
  }

  /* ---------- Log / Settings / Reports ---------- */
  function renderLog() {
    panel().innerHTML = `<div class="pe-card"><h3>سجل التسعير والتعديلات</h3>
      <p class="pe-help">إصدار البيانات: ${state.version || 1} — نسخة القواعد: ${state.rulesVersion || 1} — آخر تحديث: ${esc(state.updatedAt || '—')}</p>
      <div style="overflow:auto"><table class="pe-table"><tr><th>الوقت</th><th>بواسطة</th><th>الإجراء</th><th>الإصدار</th></tr>
      ${[...(state.auditLog||[])].reverse().slice(0, 100).map(a =>
        `<tr><td>${esc(String(a.at).slice(0,19).replace('T',' '))}</td><td>${esc(a.by)}</td><td>${esc(a.action)}</td><td>${a.version}</td></tr>`).join('')}
      </table></div>
      <h4>القوالب المحفوظة</h4>
      ${(state.templates||[]).map((t, i) => `<div class="pe-actions"><span>${esc(t.name)}</span>
        <button type="button" class="secondary" data-tpl="${i}">استخدام</button></div>`).join('') || '<p class="pe-help">لا قوالب بعد.</p>'}
      </div>`;
    panel().querySelectorAll('[data-tpl]').forEach(b => b.onclick = () => {
      calc = JSON.parse(JSON.stringify(state.templates[Number(b.dataset.tpl)].calc)); saveDraft(); tab = 'calc'; render();
    });
  }
  function renderSettings() {
    const s = state.settings;
    const f = (k, l, ph='') => `<div><label>${l}<input type="number" step="any" data-set="${k}" value="${s[k] ?? ''}" placeholder="${ph}"></label></div>`;
    panel().innerHTML = `<div class="pe-card"><h3>إعدادات التسعير (تحتاج بياناتك — المجهول يبقى فارغاً)</h3><div class="pe-row">
      ${f('ownerHourRate','تكلفة ساعة نواف $','مطلوبة لحساب الربح')}
      ${f('teamHourRate','تكلفة ساعة الفريق $')}
      ${f('teamSharePct','نسبة عمل الفريق %')}
      ${f('monthlyCapacityHours','السعة الشهرية (ساعات)','مطلوبة لتوزيع المشترك')}
      ${f('hoursPerWeek','ساعات العمل أسبوعياً')}
      ${f('targetMarginPct','الهامش المستهدف %')}
      ${f('minMarginPct','الحد الأدنى للهامش %')}
      ${f('riskReservePct','احتياطي المخاطر %')}
      ${f('paymentFeePct','رسوم الدفع/التحصيل %','بلا افتراضي')}
      ${f('taxPct','ضرائب/استقطاع %','بلا افتراضي')}
      ${f('quoteValidityDays','صلاحية العرض الافتراضية (أيام)')}
      </div>
      <div class="pe-row" style="margin-top:10px">
        <div><label>شروط العرض (عربي)<textarea data-set-text="termsAr" rows="3">${esc(s.termsAr)}</textarea></label></div>
        <div><label>Terms (English)<textarea data-set-text="termsEn" rows="3" dir="ltr">${esc(s.termsEn)}</textarea></label></div>
      </div></div>
      <div class="pe-card"><h3>العملات وأسعار الصرف (يدوية موثّقة بالتاريخ)</h3>
      <div style="overflow:auto"><table class="pe-table"><tr><th>العملة</th><th>الاسم</th><th>وحدات مقابل 1$</th><th>تاريخ الصرف</th><th>المصدر</th><th>خانات عشرية</th></tr>
      ${state.currencies.map((c, i) => `<tr><td dir="ltr">${c.code}</td>
        <td><input data-cur="${i}" data-k="name" value="${esc(c.name)}"></td>
        <td><input type="number" step="any" data-cur="${i}" data-k="ratePerUsd" value="${c.ratePerUsd ?? ''}" placeholder="مجهول" ${c.code==='USD'?'disabled':''}></td>
        <td><input type="date" data-cur="${i}" data-k="rateDate" value="${esc(c.rateDate || '')}"></td>
        <td><input data-cur="${i}" data-k="source" value="${esc(c.source || '')}"></td>
        <td><input type="number" data-cur="${i}" data-k="decimals" value="${c.decimals ?? 2}" style="width:70px"></td></tr>`).join('')}
      </table></div>
      <div class="pe-actions"><button type="button" class="secondary" id="peAddCur">+ عملة</button></div>
      <p class="pe-help">سعر الصرف المستخدم يُحفظ داخل كل عرض. التحديث التلقائي من مصدر موثوق غير مفعّل — الإدخال اليدوي الموثّق هو المعتمد حالياً.</p></div>
      <div class="pe-card"><h3>الصلاحيات</h3>
      <p class="pe-help">المالك فقط افتراضياً للأرباح والتكاليف والعمولات والإعدادات. منح الفريق يُسجَّل هنا ويُفرض خادمياً عند وجود حسابات فريق؛
      حالياً الدخول بكلمة مرور المالك الواحدة، فلا وصول لأي شخص آخر.</p>
      <div class="pe-row"><div><label>دور الفريق<input id="peRole" placeholder="team"></label></div>
      <div><label>المناطق الممنوحة (مفصولة بفاصلة)<input id="peGrants" placeholder="calculator, quotes" dir="ltr"></label></div>
      <div><label>&nbsp;<button type="button" id="peSaveGrants" style="width:100%">حفظ المنح</button></label></div></div>
      <p class="pe-help" dir="ltr">${esc(JSON.stringify(s.permissions || {}))}</p></div>`;
    panel().querySelectorAll('[data-set]').forEach(el => el.onchange = () => {
      s[el.dataset.set] = numOrNull(el.value); state.rulesVersion = (state.rulesVersion || 1) + 1; save('settings-update');
    });
    panel().querySelectorAll('[data-set-text]').forEach(el => el.onchange = () => { s[el.dataset.setText] = el.value; save('settings-terms'); });
    panel().querySelectorAll('[data-cur]').forEach(el => el.onchange = () => {
      const c = state.currencies[Number(el.dataset.cur)], k = el.dataset.k;
      c[k] = ['ratePerUsd','decimals'].includes(k) ? numOrNull(el.value) : el.value; save('currency-update');
    });
    document.getElementById('peAddCur').onclick = () => {
      const code = (prompt('رمز العملة (3 أحرف):') || '').toUpperCase().slice(0, 3);
      if (code.length === 3 && !state.currencies.some(c => c.code === code)) {
        state.currencies.push({ code, name: code, ratePerUsd: null, rateDate: null, source: 'يدوي', decimals: 2 });
        save('currency-add'); renderSettings();
      }
    };
    document.getElementById('peSaveGrants').onclick = () => {
      const role = val('peRole').trim(); if (!role) return;
      s.permissions = s.permissions || {};
      s.permissions[role] = val('peGrants').split(',').map(x => x.trim()).filter(Boolean);
      save('permissions-update'); renderSettings();
    };
  }
  function renderReports() {
    const r = E.reports(state);
    const table = (title, obj) => `<div class="pe-card"><h3>${title}</h3>
      <div style="overflow:auto"><table class="pe-table"><tr><th></th><th>العدد</th><th>متعاقد</th><th>محصّل</th><th>ربح تقديري</th></tr>
      ${Object.entries(obj).filter(([k]) => k !== 'غير محدد' || Object.keys(obj).length === 1).map(([k, v]) =>
        `<tr><td>${esc(k)}</td><td>${v.count}</td><td>${fmt(v.contracted)}</td><td>${fmt(v.collected)}</td><td>${fmt(v.estProfit)}</td></tr>`).join('')}
      </table></div></div>`;
    panel().innerHTML = `<div class="pe-card"><h3>تقارير الربحية</h3>
      <div class="pe-row">
        ${[['عدد العروض', r.totalQuotes],['نسبة القبول', r.acceptanceRatePct === null ? '—' : r.acceptanceRatePct + '%'],
           ['متوسط قيمة العقد', fmt(r.avgContract)],['إجمالي المتعاقد', fmt(r.contracted)],
           ['إجمالي المحصّل', fmt(r.collected)],['المستحقات المتبقية', fmt(r.due)],
           ['أرباح تقديرية', fmt(r.estProfit)],['أرباح فعلية', fmt(r.actualProfit)],
           ['متوسط الخصم', r.avgDiscountPct === null ? '—' : r.avgDiscountPct + '%'],
           ['العائد لكل ساعة', fmt(r.revenuePerHour)],
           ['الأكثر مبيعاً/ربحية', r.topService ? esc(r.topService[0]) + ' (' + fmt(r.topService[1]) + ')' : '—'],
           ['الأقل', r.bottomService ? esc(r.bottomService[0]) + ' (' + fmt(r.bottomService[1]) + ')' : '—']]
          .map(([l, v]) => `<div class="pe-card" style="margin:0;text-align:center"><b style="font-size:19px">${v}</b><br><small>${l}</small></div>`).join('')}
      </div></div>
      ${table('حسب الحالة', r.byStatus)}${table('حسب الدولة', r.byCountry)}
      ${table('حسب الخدمة الأولى', r.byService)}${table('حسب الشهر', r.byMonth)}
      ${table('أسباب الرفض', r.rejectionReasons)}`;
  }

  load();
})();
