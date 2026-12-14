/* Pricing Engine — pure calculation logic (no prices/seeds in this file).
   Loaded in the admin dashboard and required by Node tests / api/pricing.js.
   All money math is in USD (base currency) unless a quote currency is applied. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PricingEngine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const num = v => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v))) ? null : Number(v);
  const n0 = v => num(v) ?? 0;
  const round2 = v => Math.round((Number(v) + Number.EPSILON) * 100) / 100;

  const PRICING_METHODS = ['fixed','hourly','session','training_day','trainee','batch','department','project','automated_process','connected_system','monthly_sub','annual_sub','usage','cost_plus','value','custom'];
  const METHOD_LABELS = { fixed:'سعر ثابت', hourly:'بالساعة', session:'بالجلسة', training_day:'باليوم التدريبي', trainee:'لكل متدرب', batch:'لكل دفعة', department:'لكل قسم', project:'بالمشروع', automated_process:'لكل عملية مؤتمتة', connected_system:'لكل نظام مرتبط', monthly_sub:'اشتراك شهري', annual_sub:'اشتراك سنوي', usage:'حسب الاستخدام', cost_plus:'تكلفة + هامش', value:'حسب القيمة', custom:'مخصص مركّب' };
  const QUOTE_STATUSES = ['draft','review','ready','sent','negotiation','accepted','rejected','expired','project'];
  const STATUS_LABELS = { draft:'مسودة', review:'قيد المراجعة', ready:'جاهز للإرسال', sent:'أُرسل', negotiation:'قيد التفاوض', accepted:'مقبول', rejected:'مرفوض', expired:'منتهي الصلاحية', project:'تحوّل لمشروع' };
  const COMPLEXITY_LEVELS = [ {level:1,label:'بسيط',pct:0}, {level:2,label:'متوسط',pct:10}, {level:3,label:'متقدم',pct:25}, {level:4,label:'معقّد',pct:45}, {level:5,label:'عالي التعقيد',pct:70} ];
  const COMPLEXITY_FACTORS = ['عدد الموظفين','عدد الأقسام','عدد الأنظمة المرتبطة','درجة التخصيص','حجم البيانات','سرعة التنفيذ المطلوبة','مستوى الدعم','عدد التعديلات','المخاطر','الأمان والخصوصية','حساسية البيانات'];
  const COMMISSION_TYPES = ['sales','referral','partner','executor','institute','custom'];
  const COMMISSION_LABELS = { sales:'عمولة مبيعات', referral:'عمولة جلب عميل', partner:'حصة شريك', executor:'حصة منفّذ', institute:'حصة معهد', custom:'عمولة مخصصة' };

  /* Dynamic input fields per service category. kind: number|select|check|text.
     hoursPer: hours added per unit of the numeric value (transparent, editable via line.hoursOverride). */
  const CATEGORY_FIELDS = {
    training: [
      {key:'employees',label:'عدد الموظفين/المتدربين',kind:'number'}, {key:'departments',label:'عدد الأقسام',kind:'number'},
      {key:'batches',label:'عدد الدفعات',kind:'number'}, {key:'sessions',label:'عدد الجلسات',kind:'number'},
      {key:'sessionHours',label:'مدة الجلسة (ساعات)',kind:'number'}, {key:'level',label:'المستوى',kind:'select',options:['تأسيسي','متوسط','متقدم','تخصصي']},
      {key:'prepHours',label:'ساعات التحضير',kind:'number',hoursPer:1}, {key:'customizationHours',label:'ساعات التخصيص',kind:'number',hoursPer:1},
      {key:'reviewHours',label:'ساعات المراجعة والتقييم',kind:'number',hoursPer:1}, {key:'followupHours',label:'ساعات المتابعة بعد التدريب',kind:'number',hoursPer:1},
      {key:'inPerson',label:'حضوري (سفر/تنقل)',kind:'check'}, {key:'materials',label:'مواد تدريبية مخصصة',kind:'check'}, {key:'certificates',label:'شهادات',kind:'check'}
    ],
    automation: [
      {key:'workflows',label:'عدد المسارات/العمليات',kind:'number'}, {key:'systems',label:'عدد الأنظمة المرتبطة',kind:'number'},
      {key:'channels',label:'عدد القنوات',kind:'number'}, {key:'apis',label:'عدد واجهات API',kind:'number'},
      {key:'complexity',label:'درجة التعقيد',kind:'select',options:['بسيط','متوسط','متقدم','معقّد','عالي التعقيد']},
      {key:'dataVolume',label:'حجم البيانات',kind:'select',options:['صغير','متوسط','كبير','ضخم']},
      {key:'users',label:'عدد المستخدمين',kind:'number'},
      {key:'analysisHours',label:'ساعات التحليل',kind:'number',hoursPer:1}, {key:'devHours',label:'ساعات التطوير',kind:'number',hoursPer:1},
      {key:'testHours',label:'ساعات الاختبار',kind:'number',hoursPer:1}, {key:'docHours',label:'ساعات التوثيق والتدريب',kind:'number',hoursPer:1},
      {key:'revisions',label:'جولات التعديل المشمولة',kind:'number'}, {key:'supportMonths',label:'أشهر الدعم المشمولة',kind:'number'},
      {key:'hosting',label:'الاستضافة',kind:'select',options:['على العميل','على المنصة','يُعاد تحصيلها من العميل']}
    ],
    product: [
      {key:'productionHours',label:'ساعات الإنتاج',kind:'number',hoursPer:1}, {key:'designHours',label:'ساعات التصميم',kind:'number',hoursPer:1},
      {key:'marketingCost',label:'تكلفة التسويق ($)',kind:'number'}, {key:'acquisitionCost',label:'تكلفة اكتساب العميل ($)',kind:'number'},
      {key:'expectedSales',label:'المبيعات المتوقعة (عدد)',kind:'number'}, {key:'hostingMonthly',label:'الاستضافة الشهرية ($)',kind:'number'},
      {key:'paymentFeePct',label:'رسوم الدفع (%)',kind:'number'}, {key:'updateHours',label:'ساعات التحديث',kind:'number',hoursPer:1},
      {key:'liveSessions',label:'جلسات مباشرة مرافقة',kind:'number'}
    ],
    service: [
      {key:'hours',label:'الساعات التقديرية',kind:'number',hoursPer:1}, {key:'revisions',label:'جولات التعديل',kind:'number'},
      {key:'supportMonths',label:'أشهر الدعم',kind:'number'}, {key:'urgent',label:'تنفيذ عاجل',kind:'check'}
    ],
    subscription: [
      {key:'months',label:'عدد الأشهر',kind:'number'}, {key:'users',label:'عدد المستخدمين',kind:'number'},
      {key:'supportHoursMonthly',label:'ساعات الدعم شهرياً',kind:'number'}, {key:'sla',label:'مستوى الخدمة SLA',kind:'select',options:['أساسي','متقدم','أولوية قصوى']}
    ]
  };

  function tierPrice(service, qty) {
    const tiers = Array.isArray(service.tiers) ? service.tiers : [];
    for (const t of tiers) {
      const min = n0(t.minQty), max = num(t.maxQty);
      if (qty >= min && (max === null || qty <= max) && num(t.price) !== null) return Number(t.price);
    }
    return null;
  }

  /* Hours for one line, with an explicit breakdown (no hidden multipliers). */
  function lineHours(service, line) {
    const inputs = line.inputs || {};
    const parts = [];
    const fields = CATEGORY_FIELDS[service.category] || CATEGORY_FIELDS.service;
    for (const f of fields) {
      if (f.hoursPer && n0(inputs[f.key]) > 0) parts.push({ label: f.label, hours: n0(inputs[f.key]) * f.hoursPer });
    }
    if (service.category === 'training') {
      const delivery = n0(inputs.batches || 1) * n0(inputs.sessions) * n0(inputs.sessionHours);
      if (delivery > 0) parts.push({ label: 'ساعات التنفيذ (دفعات × جلسات × مدة الجلسة)', hours: delivery });
    }
    if (service.category === 'subscription') {
      const h = n0(inputs.supportHoursMonthly) * n0(inputs.months || 1);
      if (h > 0) parts.push({ label: 'ساعات الدعم (شهرياً × الأشهر)', hours: h });
    }
    const perUnit = num(service.hoursPerUnit);
    if (perUnit !== null && perUnit > 0 && parts.length === 0) {
      parts.push({ label: 'ساعات الخدمة الافتراضية × الكمية', hours: perUnit * n0(line.qty || 1) });
    }
    for (const a of line.addons || []) if (n0(a.hours) > 0) parts.push({ label: 'إضافة: ' + (a.name || ''), hours: n0(a.hours) });
    let total = parts.reduce((s, p) => s + p.hours, 0);
    const override = num(line.hoursOverride);
    if (override !== null) { parts.push({ label: 'تعديل يدوي للساعات (يستبدل المجموع)', hours: override - total }); total = override; }
    return { total: round2(total), parts };
  }

  /* Base price of one line before complexity/addons/discount. null = unknown (never treated as 0 silently). */
  function lineBasePrice(service, line, ctx) {
    const qty = n0(line.qty || 1);
    const inputs = line.inputs || {};
    const tier = tierPrice(service, qty);
    const unit = tier !== null ? tier : num(service.basePrice);
    const method = service.pricingMethod || 'fixed';
    if (method === 'cost_plus') {
      const margin = (num(line.marginPct) ?? num(ctx.settings.targetMarginPct));
      if (margin === null) return null;
      return priceFromCost(ctx.lineLoadedCost || 0, margin, ctx.feePctTotal || 0);
    }
    if (method === 'value') return num(line.valuePrice) ?? unit;
    if (unit === null) return null;
    switch (method) {
      case 'fixed': case 'project': return unit * qty;
      case 'hourly': return unit * (ctx.hours || 0);
      case 'session': return unit * Math.max(1, n0(inputs.sessions || qty));
      case 'training_day': return unit * Math.max(1, n0(inputs.days || qty));
      case 'trainee': return unit * Math.max(1, n0(inputs.employees || qty));
      case 'batch': return unit * Math.max(1, n0(inputs.batches || qty));
      case 'department': return unit * Math.max(1, n0(inputs.departments || qty));
      case 'automated_process': return unit * Math.max(1, n0(inputs.workflows || qty));
      case 'connected_system': return unit * Math.max(1, n0(inputs.systems || qty));
      case 'monthly_sub': return unit * Math.max(1, n0(inputs.months || qty));
      case 'annual_sub': return unit * Math.max(1, n0(inputs.years || qty));
      case 'usage': return unit * Math.max(1, n0(inputs.usageUnits || qty));
      case 'custom': return unit * qty;
      default: return unit * qty;
    }
  }

  /* price = loadedCost / (1 - margin - relativeFees). Margin is on price, not markup on cost. */
  function priceFromCost(loadedCost, marginPct, relativeFeePct) {
    const denom = 1 - n0(marginPct) / 100 - n0(relativeFeePct) / 100;
    if (denom <= 0) return null;
    return round2(n0(loadedCost) / denom);
  }
  function markupToMargin(markupPct) { const m = n0(markupPct) / 100; return round2((m / (1 + m)) * 100); }

  function sharedCostShare(state, hours) {
    const items = (state.costItems || []).filter(c => c.scope === 'shared' && c.bearer === 'platform' && !c.unknown && num(c.amount) !== null);
    let monthly = 0; const parts = [];
    for (const c of items) {
      const perMonth = c.period === 'annual' ? n0(c.amount) / 12 : c.period === 'monthly' ? n0(c.amount) : 0;
      const allocated = perMonth * (num(c.allocationPct) === null ? 100 : n0(c.allocationPct)) / 100;
      monthly += allocated; parts.push({ name: c.name, monthlyAllocated: round2(allocated) });
    }
    const capacity = num(state.settings.monthlyCapacityHours);
    const share = (capacity && capacity > 0) ? monthly * (hours / capacity) : null;
    return { monthlyShared: round2(monthly), share: share === null ? null : round2(share), parts,
      unknownShared: (state.costItems || []).some(c => c.scope === 'shared' && c.unknown) };
  }

  /* Main calculation. quote: {client, lines[], discountPct, priceOverride, commissions[], feesPct, taxPct, currency}
     Returns full breakdown + explanations + warnings. Unknowns stay unknown. */
  function calculate(state, quote) {
    const settings = state.settings || {};
    const warnings = [], explanations = [];
    const services = {}; (state.services || []).forEach(s => { services[s.id] = s; });
    const lines = []; let totalHours = 0, subtotal = 0, directCost = 0, hasUnknownPrice = false;

    for (const line of quote.lines || []) {
      const service = services[line.serviceId];
      if (!service) { warnings.push('خدمة غير موجودة في سطر من الأسطر — تم تجاهلها.'); continue; }
      const h = lineHours(service, line);
      totalHours += h.total;
      // direct costs attached to the line
      let lineDirect = 0;
      for (const c of line.directCosts || []) {
        if (c.bearer === 'client') continue; // client's own tools/costs stay out
        if (c.unknown || num(c.amount) === null) { warnings.push(`تكلفة مباشرة مجهولة في «${service.name}»: ${c.name || ''} — لا تُحسب صفراً.`); continue; }
        lineDirect += n0(c.amount);
      }
      if (service.category === 'product') {
        lineDirect += n0((line.inputs || {}).marketingCost) + n0((line.inputs || {}).hostingMonthly) * 12;
      }
      directCost += lineDirect;
      lines.push({ line, service, hours: h, directCost: round2(lineDirect), basePrice: null, complexityAmount: 0, addonsAmount: 0, lineTotal: null });
    }

    // time cost
    const ownerRate = num(settings.ownerHourRate), teamRate = num(settings.teamHourRate);
    const teamSharePct = n0(settings.teamSharePct);
    let timeCost = null;
    if (ownerRate === null) warnings.push('تكلفة ساعة نواف غير مُدخلة — تكلفة الوقت مجهولة، ولا يُعرض «صافي ربح» نهائي.');
    else {
      const blended = ownerRate * (1 - teamSharePct / 100) + (teamRate ?? ownerRate) * (teamSharePct / 100);
      timeCost = round2(totalHours * blended);
      explanations.push(`تكلفة الوقت = ${round2(totalHours)} ساعة × ${round2(blended)}$ (سعر ساعة مرجّح) = ${timeCost}$.`);
    }
    const shared = sharedCostShare(state, totalHours);
    if (shared.share === null && shared.monthlyShared > 0) warnings.push('السعة الشهرية (ساعات) غير مُدخلة — حصة التكاليف المشتركة مجهولة.');
    if (shared.unknownShared) warnings.push('توجد تكاليف مشتركة مجهولة القيمة — النتيجة تقريبية.');
    const riskPct = n0(settings.riskReservePct);
    const knownCostBase = directCost + (timeCost ?? 0) + (shared.share ?? 0);
    const riskReserve = round2(knownCostBase * riskPct / 100);
    const loadedCost = round2(knownCostBase + riskReserve);
    explanations.push(`التكلفة المحمّلة = مباشرة ${round2(directCost)}$ + وقت ${timeCost ?? 'مجهول'}$ + حصة مشتركة ${shared.share ?? 'مجهولة'}$ + احتياطي مخاطر ${riskReserve}$ = ${loadedCost}$.`);

    // relative fees: payment/collection + tax/withholding (no defaults invented)
    const feePct = num(quote.feesPct) ?? num(settings.paymentFeePct);
    const taxPct = num(quote.taxPct) ?? num(settings.taxPct);
    if (feePct === null) warnings.push('رسوم الدفع/التحصيل غير مُدخلة — لم تُفترض أي نسبة.');
    if (taxPct === null) warnings.push('الضرائب/الاستقطاع غير مُدخلة — لم تُفترض أي نسبة.');
    const commissions = quote.commissions || [];
    let commissionPctOfPrice = 0, commissionFixed = 0;
    for (const c of commissions) {
      if (c.basis === 'fixed') commissionFixed += n0(c.amount);
      else if (c.basis === 'contract' || c.basis === 'collected') commissionPctOfPrice += n0(c.pct);
      // 'profit' basis computed after profit is known
    }
    const relativePct = n0(feePct) + n0(taxPct) + commissionPctOfPrice;

    // line prices (cost_plus lines need loaded cost share)
    for (const L of lines) {
      const shareOfLoaded = totalHours > 0 ? loadedCost * (L.hours.total / totalHours) : loadedCost / Math.max(1, lines.length);
      L.basePrice = lineBasePrice(L.service, L.line, { settings, hours: L.hours.total, lineLoadedCost: shareOfLoaded + commissionFixed / Math.max(1, lines.length), feePctTotal: relativePct });
      if (L.basePrice === null) { hasUnknownPrice = true; warnings.push(`سعر «${L.service.name}» غير مُدخل — المجموع ناقص وليس صفراً.`); }
      const lvl = COMPLEXITY_LEVELS.find(x => x.level === n0(L.line.complexityLevel || 1)) || COMPLEXITY_LEVELS[0];
      const compPct = num(L.line.complexityPct) ?? lvl.pct;
      // complexity applies to price OR extra hours — never both (anti double-count)
      if (L.line.complexityMode === 'hours') {
        L.complexityAmount = 0;
        explanations.push(`تعقيد «${L.service.name}» (${lvl.label}) محسوب ساعات إضافية فقط — بلا زيادة سعر، منعاً للاحتساب المزدوج.`);
      } else {
        L.complexityAmount = round2(n0(L.basePrice) * compPct / 100) + n0(L.line.complexityAmount);
      }
      L.addonsAmount = round2((L.line.addons || []).reduce((s, a) => s + (num(a.pct) !== null ? n0(L.basePrice) * n0(a.pct) / 100 : n0(a.amount)), 0));
      const gross = n0(L.basePrice) + L.complexityAmount + L.addonsAmount;
      L.lineTotal = L.basePrice === null ? null : round2(gross * (1 - n0(L.line.discountPct) / 100));
      if (L.lineTotal !== null) subtotal += L.lineTotal;
    }
    subtotal = round2(subtotal);
    const discountPct = n0(quote.discountPct);
    const afterDiscount = round2(subtotal * (1 - discountPct / 100) - n0(quote.discountAmount));
    const finalPrice = num(quote.priceOverride) !== null ? round2(quote.priceOverride) : afterDiscount;

    const targetMargin = num(settings.targetMarginPct), minMargin = num(settings.minMarginPct);
    const suggestedPrice = targetMargin === null ? null : priceFromCost(loadedCost + commissionFixed, targetMargin, relativePct);
    const minimumPrice = minMargin === null ? null : priceFromCost(loadedCost + commissionFixed, minMargin, relativePct);
    if (targetMargin !== null) explanations.push(`السعر المقترح = التكلفة المحمّلة ÷ (1 − الهامش ${targetMargin}% − الرسوم النسبية ${round2(relativePct)}%). الهامش نسبة من السعر، وليس زيادة على التكلفة.`);
    const feesAmount = round2(finalPrice * (n0(feePct) + n0(taxPct)) / 100);
    let commissionAmount = round2(commissionFixed + finalPrice * commissionPctOfPrice / 100);
    let operatingProfit = round2(finalPrice - loadedCost - feesAmount - commissionAmount);
    for (const c of commissions) if (c.basis === 'profit') {
      const amt = round2(Math.max(0, operatingProfit) * n0(c.pct) / 100);
      commissionAmount = round2(commissionAmount + amt); operatingProfit = round2(operatingProfit - amt);
      explanations.push(`عمولة «${c.name || COMMISSION_LABELS[c.type] || ''}» = ${n0(c.pct)}% من الربح المعرّف قبلها = ${amt}$.`);
    }
    const marginPct = finalPrice > 0 ? round2(operatingProfit / finalPrice * 100) : null;
    const revenuePerHour = totalHours > 0 ? round2(finalPrice / totalHours) : null;
    const profitPerHour = totalHours > 0 ? round2(operatingProfit / totalHours) : null;
    const breakEvenPrice = priceFromCost(loadedCost + commissionFixed, 0, relativePct);
    const maxDiscountPct = (minimumPrice !== null && subtotal > 0) ? round2(Math.max(0, (1 - minimumPrice / subtotal) * 100)) : null;
    const capacity = num(settings.monthlyCapacityHours);
    const capacityUsePct = capacity ? round2(totalHours / capacity * 100) : null;
    if (minimumPrice !== null && finalPrice < minimumPrice) warnings.push(`تحذير: السعر النهائي ${finalPrice}$ تحت الحد الأدنى ${minimumPrice}$.`);
    if (capacityUsePct !== null && capacityUsePct > 100) warnings.push(`تحذير: الساعات ${round2(totalHours)} تتجاوز السعة الشهرية ${capacity} ساعة (${capacityUsePct}%).`);
    const unknowns = warnings.length > 0 || timeCost === null || hasUnknownPrice;
    return {
      lines, totalHours: round2(totalHours), directCost: round2(directCost), timeCost,
      sharedMonthly: shared.monthlyShared, sharedShare: shared.share, sharedParts: shared.parts,
      riskReserve, loadedCost, subtotal, discountPct, afterDiscount, finalPrice,
      suggestedPrice, minimumPrice, breakEvenPrice, feesAmount, feePct, taxPct,
      commissionAmount, commissionPctOfPrice: round2(commissionPctOfPrice),
      operatingProfit, marginPct, revenuePerHour, profitPerHour, maxDiscountPct,
      capacityUsePct, warnings, explanations, hasUnknowns: unknowns,
      profitLabel: unknowns ? 'ربح تشغيلي تقديري (توجد بنود مجهولة — ليس صافي ربح)' : 'ربح تشغيلي'
    };
  }

  function scenarios(state, quote) {
    const defs = state.settings.scenarioDefs || [
      { key:'economy', label:'اقتصادي', scopeFactor:0.8, priceFactor:0.85, note:'نطاق أضيق: مخرجات أساسية، دعم أقصر' },
      { key:'recommended', label:'موصى به', scopeFactor:1, priceFactor:1, note:'النطاق الكامل كما هو مسعّر' },
      { key:'premium', label:'متميّز', scopeFactor:1.3, priceFactor:1.35, note:'نطاق أوسع: دعم ومتابعة وتعديلات إضافية' }
    ];
    const base = calculate(state, quote);
    return defs.map(d => {
      const q = JSON.parse(JSON.stringify(quote));
      q.lines = (q.lines || []).map(l => ({ ...l, hoursOverride: undefined,
        inputs: Object.fromEntries(Object.entries(l.inputs || {}).map(([k, v]) => [k, typeof v === 'number' ? round2(v * d.scopeFactor) : v])) }));
      const r = calculate(state, q);
      const price = round2(base.finalPrice * d.priceFactor);
      const profit = round2(price - r.loadedCost - r.feesAmount - r.commissionAmount);
      return { ...d, price, cost: r.loadedCost, profit, marginPct: price > 0 ? round2(profit / price * 100) : null,
        hours: r.totalHours, durationWeeks: num(state.settings.hoursPerWeek) ? round2(r.totalHours / state.settings.hoursPerWeek) : null };
    });
  }

  function simulations(state, quote) {
    const base = calculate(state, quote);
    const variant = mutate => { const q = JSON.parse(JSON.stringify(quote)); mutate(q); return calculate(state, q); };
    const row = (label, r) => ({ label, finalPrice: r.finalPrice, profit: r.operatingProfit, marginPct: r.marginPct,
      hours: r.totalHours, belowMinimum: r.minimumPrice !== null && r.finalPrice < r.minimumPrice,
      overCapacity: r.capacityUsePct !== null && r.capacityUsePct > 100 });
    const rows = [row('الأساسي', base)];
    rows.push(row('خصم إضافي 10%', variant(q => { q.discountPct = n0(q.discountPct) + 10; })));
    rows.push(row('خصم إضافي 20%', variant(q => { q.discountPct = n0(q.discountPct) + 20; })));
    rows.push(row('ساعات +30%', variant(q => { q.lines.forEach(l => { l.hoursOverride = round2((num(l.hoursOverride) ?? 0) + 0); l.inputs = l.inputs || {}; ['prepHours','customizationHours','reviewHours','followupHours','analysisHours','devHours','testHours','docHours','productionHours','designHours','updateHours','hours'].forEach(k => { if (typeof l.inputs[k] === 'number') l.inputs[k] = round2(l.inputs[k] * 1.3); }); if (typeof l.inputs.sessions === 'number') l.inputs.sessions = Math.ceil(l.inputs.sessions * 1.3); }); })));
    rows.push(row('تكاليف مباشرة +20%', variant(q => { q.lines.forEach(l => (l.directCosts || []).forEach(c => { if (num(c.amount) !== null) c.amount = round2(c.amount * 1.2); })); })));
    rows.push(row('عمولة إضافية 10% من العقد', variant(q => { q.commissions = [...(q.commissions || []), { type:'custom', basis:'contract', pct:10 }]; })));
    rows.push(row('متدربون +50%', variant(q => { q.lines.forEach(l => { if (l.inputs && typeof l.inputs.employees === 'number') l.inputs.employees = Math.ceil(l.inputs.employees * 1.5); }); })));
    const cur = (state.currencies || []).find(c => c.code === (quote.currency || 'USD'));
    if (cur && cur.code !== 'USD' && num(cur.ratePerUsd)) {
      rows.push({ label: `سعر الصرف الحالي (${cur.code})`, finalPrice: round2(base.finalPrice * cur.ratePerUsd), currency: cur.code,
        profit: round2(base.operatingProfit * cur.ratePerUsd), marginPct: base.marginPct, hours: base.totalHours, belowMinimum:false, overCapacity:false });
      rows.push({ label: `صرف +10% (${cur.code})`, finalPrice: round2(base.finalPrice * cur.ratePerUsd * 1.1), currency: cur.code,
        profit: round2(base.operatingProfit * cur.ratePerUsd * 1.1), marginPct: base.marginPct, hours: base.totalHours, belowMinimum:false, overCapacity:false });
    }
    return rows;
  }

  function installmentPlan(total, plan) {
    const t = round2(total);
    if (!plan || plan.type === 'single') return [{ label:'دفعة واحدة', pct:100, amount:t }];
    if (plan.type === 'two') return split(t, [50, 50], ['الدفعة الأولى','الدفعة الثانية']);
    if (plan.type === 'three') return split(t, [40, 30, 30], ['الدفعة الأولى','الدفعة الثانية','الدفعة الثالثة']);
    if (plan.type === 'monthly') { const m = Math.max(1, Math.round(n0(plan.months || 3))); return split(t, Array(m).fill(100 / m), Array.from({length:m}, (_, i) => 'شهر ' + (i + 1))); }
    if (plan.type === 'milestones' || plan.type === 'custom') {
      const items = (plan.items || []).filter(i => n0(i.pct) > 0);
      if (items.length) return split(t, items.map(i => n0(i.pct)), items.map(i => i.label || 'مرحلة'));
    }
    return [{ label:'دفعة واحدة', pct:100, amount:t }];
  }
  function split(total, pcts, labels) {
    const sum = pcts.reduce((a, b) => a + b, 0) || 100;
    let acc = 0;
    return pcts.map((p, i) => {
      const amount = i === pcts.length - 1 ? round2(total - acc) : round2(total * p / sum);
      acc = round2(acc + amount);
      return { label: labels[i], pct: round2(p / sum * 100), amount };
    });
  }

  function actualProfitability(quote) {
    const a = quote.actual || {}; const est = quote.totals || {};
    const collected = (quote.payments || []).reduce((s, p) => s + n0(p.paidAmount), 0);
    const actualCost = round2(n0(a.costs) + n0(a.expenses) + n0(a.commissions) + n0(a.fees));
    const actualProfit = round2(collected - actualCost);
    const variance = (est.operatingProfit !== undefined && est.operatingProfit !== null)
      ? round2(actualProfit - n0(est.operatingProfit)) : null;
    return { collected: round2(collected), actualCost, actualProfit, variance,
      hoursVariance: (num(a.hours) !== null && num(est.totalHours) !== null) ? round2(a.hours - est.totalHours) : null,
      revisionsActual: n0(a.revisions) };
  }

  function reports(state) {
    const quotes = state.quotes || [];
    const by = keyFn => { const m = {}; quotes.forEach(q => { const k = keyFn(q) || 'غير محدد'; m[k] = m[k] || { count:0, contracted:0, collected:0, estProfit:0 }; m[k].count++; if (['accepted','project'].includes(q.status)) m[k].contracted += n0(q.totals && q.totals.finalPrice); m[k].collected += (q.payments || []).reduce((s, p) => s + n0(p.paidAmount), 0); m[k].estProfit += n0(q.totals && q.totals.operatingProfit); }); return m; };
    const decided = quotes.filter(q => ['accepted','project','rejected'].includes(q.status));
    const accepted = quotes.filter(q => ['accepted','project'].includes(q.status));
    const contracted = accepted.reduce((s, q) => s + n0(q.totals && q.totals.finalPrice), 0);
    const collected = quotes.reduce((s, q) => s + (q.payments || []).reduce((x, p) => x + n0(p.paidAmount), 0), 0);
    const due = quotes.reduce((s, q) => s + (q.payments || []).reduce((x, p) => x + Math.max(0, n0(p.amount) - n0(p.paidAmount)), 0), 0);
    const withHours = quotes.filter(q => n0(q.totals && q.totals.totalHours) > 0);
    const serviceProfit = {};
    quotes.forEach(q => (q.totals && q.totals.lineSummary || []).forEach(l => { serviceProfit[l.name] = (serviceProfit[l.name] || 0) + n0(l.lineTotal); }));
    const svcSorted = Object.entries(serviceProfit).sort((a, b) => b[1] - a[1]);
    return {
      totalQuotes: quotes.length,
      acceptanceRatePct: decided.length ? round2(accepted.length / decided.length * 100) : null,
      avgContract: accepted.length ? round2(contracted / accepted.length) : null,
      contracted: round2(contracted), collected: round2(collected), due: round2(due),
      estProfit: round2(quotes.reduce((s, q) => s + n0(q.totals && q.totals.operatingProfit), 0)),
      actualProfit: round2(quotes.reduce((s, q) => s + actualProfitability(q).actualProfit, 0)),
      avgDiscountPct: quotes.length ? round2(quotes.reduce((s, q) => s + n0(q.discountPct), 0) / quotes.length) : null,
      revenuePerHour: withHours.length ? round2(withHours.reduce((s, q) => s + n0(q.totals.finalPrice), 0) / withHours.reduce((s, q) => s + n0(q.totals.totalHours), 0)) : null,
      topService: svcSorted[0] || null, bottomService: svcSorted[svcSorted.length - 1] || null,
      rejectionReasons: by(q => q.status === 'rejected' ? (q.rejectionReason || 'بدون سبب مسجل') : null),
      byCountry: by(q => q.client && q.client.country), byStatus: by(q => STATUS_LABELS[q.status] || q.status),
      byService: by(q => q.totals && q.totals.lineSummary && q.totals.lineSummary[0] && q.totals.lineSummary[0].name),
      byMonth: by(q => String(q.createdAt || '').slice(0, 7))
    };
  }

  /* Permissions: owner sees everything; team members only granted areas.
     Profit/cost/commission areas are owner-only unless explicitly granted. */
  function canAccess(state, role, area) {
    if (role === 'owner') return true;
    const grants = ((state.settings || {}).permissions || {})[role] || [];
    if (['profit','costs','commissions','settings'].includes(area)) return grants.includes(area);
    return grants.includes(area) || grants.includes('calculator');
  }

  function nextQuoteNumber(state, date) {
    const d = date || new Date();
    const prefix = 'MD-' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + '-';
    const used = (state.quotes || []).filter(q => String(q.number || '').startsWith(prefix)).length;
    return prefix + String(used + 1).padStart(3, '0');
  }

  function convert(amountUsd, currency, state) {
    const cur = (state.currencies || []).find(c => c.code === currency);
    if (!cur || currency === 'USD') return { amount: round2(amountUsd), rate: 1, rateDate: null };
    if (num(cur.ratePerUsd) === null) return { amount: null, rate: null, rateDate: cur.rateDate || null };
    const decimals = num(cur.decimals) ?? 2;
    const f = Math.pow(10, decimals);
    return { amount: Math.round(amountUsd * cur.ratePerUsd * f) / f, rate: cur.ratePerUsd, rateDate: cur.rateDate || null };
  }

  return { num, round2, PRICING_METHODS, METHOD_LABELS, QUOTE_STATUSES, STATUS_LABELS, COMPLEXITY_LEVELS,
    COMPLEXITY_FACTORS, COMMISSION_TYPES, COMMISSION_LABELS, CATEGORY_FIELDS, tierPrice, lineHours, lineBasePrice,
    priceFromCost, markupToMargin, sharedCostShare, calculate, scenarios, simulations, installmentPlan,
    actualProfitability, reports, canAccess, nextQuoteNumber, convert };
});
