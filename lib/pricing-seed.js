/* Server-only seed for the internal Pricing Engine.
   Served ONLY through the authenticated /api/pricing endpoint.
   Trial prices below are internal, editable starting points — never published,
   never hard-coded into calculations (the engine reads them as data). */
function svc(id, name, category, pricingMethod, basePrice, extra = {}) {
  return { id, name, category, pricingMethod, basePrice, currency: 'USD', hoursPerUnit: null,
    unitLabel: '', tiers: [], active: true, trial: basePrice !== null,
    description: '', scope: '', deliverables: '', customFields: [], ...extra };
}
function defaultState() {
  return {
    version: 1, rulesVersion: 1, updatedAt: null,
    settings: {
      ownerHourRate: null, teamHourRate: null, teamSharePct: 0,
      monthlyCapacityHours: null, hoursPerWeek: null,
      targetMarginPct: 30, minMarginPct: 15, riskReservePct: 5,
      paymentFeePct: null, taxPct: null,
      quoteValidityDays: 14, quotePrefixNote: 'MD',
      permissions: {}, // role -> [areas]; owner-only by default for profit/costs/commissions
      countryPolicies: [], // optional; default is unified pricing, no country surcharge
      termsAr: 'يُعتمد العرض بتوقيع العميل أو تأكيد كتابي. يبدأ التنفيذ بعد الدفعة الأولى. الأسعار لا تشمل ضرائب أو رسوماً حكومية ما لم تُذكر صراحة.',
      termsEn: 'This quotation is accepted by signature or written confirmation. Work starts after the first payment. Prices exclude taxes or government fees unless explicitly stated.'
    },
    currencies: [
      { code:'USD', name:'دولار أمريكي', ratePerUsd:1, rateDate:null, source:'عملة الأساس', decimals:2 },
      { code:'SAR', name:'ريال سعودي', ratePerUsd:null, rateDate:null, source:'يدوي', decimals:2 },
      { code:'AED', name:'درهم إماراتي', ratePerUsd:null, rateDate:null, source:'يدوي', decimals:2 },
      { code:'KWD', name:'دينار كويتي', ratePerUsd:null, rateDate:null, source:'يدوي', decimals:3 },
      { code:'BHD', name:'دينار بحريني', ratePerUsd:null, rateDate:null, source:'يدوي', decimals:3 },
      { code:'QAR', name:'ريال قطري', ratePerUsd:null, rateDate:null, source:'يدوي', decimals:2 },
      { code:'OMR', name:'ريال عُماني', ratePerUsd:null, rateDate:null, source:'يدوي', decimals:3 },
      { code:'SYP', name:'ليرة سورية', ratePerUsd:null, rateDate:null, source:'يدوي', decimals:0 }
    ],
    services: [
      svc('consult-30','جلسة استشارية 30 دقيقة','service','session',0,{trial:true,description:'جلسة تعريفية مجانية (سعر تجريبي داخلي قابل للتعديل)'}),
      svc('training-companies','تدريب شركات بالذكاء الاصطناعي','training','fixed',null),
      svc('training-institutes','تدريب معاهد','training','fixed',null),
      svc('training-individual','تدريب فردي','training','hourly',null),
      svc('training-vip','تدريب VIP','training','fixed',null),
      svc('training-foundation-20','برنامج تأسيسي حتى 20 متدرباً','training','batch',750,{description:'سعر تجريبي داخلي قابل للتعديل — لا يُنشر'}),
      svc('training-specialist-dept','برنامج تخصصي لقسم حتى 15 متدرباً','training','department',1000,{description:'سعر تجريبي داخلي قابل للتعديل — لا يُنشر'}),
      svc('training-foundation-specialist','تأسيسي + تخصصي','training','fixed',1750,{description:'سعر تجريبي داخلي قابل للتعديل — لا يُنشر'}),
      svc('course-teachers','دورة الذكاء الاصطناعي للمعلمين (مسجلة)','product','fixed',null),
      svc('workshops','ورشات تدريبية','training','training_day',null),
      svc('automation-medium','أتمتة متوسطة','automation','automated_process',1750,{description:'سعر تجريبي داخلي قابل للتعديل — لا يُنشر'}),
      svc('automation-custom','أتمتة أعمال مخصصة','automation','project',null),
      svc('ai-agents','وكلاء ذكاء اصطناعي','automation','connected_system',null),
      svc('systems-dev','تطوير أنظمة وبرمجيات','automation','project',null),
      svc('integrated','حل متكامل (تدريب + أتمتة)','automation','fixed',2650,{description:'سعر تجريبي داخلي قابل للتعديل — لا يُنشر'}),
      svc('digital-products','منتجات رقمية','product','fixed',null),
      svc('maintenance','صيانة ودعم','subscription','monthly_sub',null),
      svc('subscriptions','اشتراكات','subscription','monthly_sub',null)
    ],
    costItems: [
      { id:'c-owner-time', name:'وقت نواف', kind:'وقت', scope:'direct', bearer:'platform', period:'hour', amount:null, allocationPct:100, unknown:true, note:'يُضبط من الإعدادات: تكلفة ساعة نواف' },
      { id:'c-team', name:'فريق/مساعدون', kind:'فريق', scope:'direct', bearer:'platform', period:'hour', amount:null, allocationPct:100, unknown:true },
      { id:'c-freelancers', name:'مستقلون', kind:'مستقلون', scope:'direct', bearer:'platform', period:'project', amount:null, allocationPct:100, unknown:true },
      { id:'c-tools', name:'أدوات واشتراكات برمجية', kind:'أدوات', scope:'shared', bearer:'platform', period:'monthly', amount:null, allocationPct:100, unknown:true },
      { id:'c-operations', name:'تشغيل (اتصالات/مكتب)', kind:'تشغيل', scope:'shared', bearer:'platform', period:'monthly', amount:null, allocationPct:100, unknown:true },
      { id:'c-marketing', name:'تسويق واكتساب عملاء', kind:'تسويق', scope:'shared', bearer:'platform', period:'monthly', amount:null, allocationPct:100, unknown:true },
      { id:'c-collection', name:'تحويل وتحصيل', kind:'تحصيل', scope:'direct', bearer:'platform', period:'project', amount:null, allocationPct:100, unknown:true },
      { id:'c-travel', name:'سفر وتنقل', kind:'سفر', scope:'direct', bearer:'reimbursed', period:'project', amount:null, allocationPct:100, unknown:true },
      { id:'c-taxes', name:'ضرائب/استقطاع', kind:'ضرائب', scope:'direct', bearer:'platform', period:'project', amount:null, allocationPct:100, unknown:true, note:'لا نسبة افتراضية — تُدخل لكل حالة' }
    ],
    addons: [
      { id:'a-certificates', name:'شهادات إتمام', amount:null, pct:null, hours:0 },
      { id:'a-materials', name:'مواد تدريبية مخصصة', amount:null, pct:null, hours:0 },
      { id:'a-followup', name:'متابعة بعد التنفيذ', amount:null, pct:null, hours:0 },
      { id:'a-urgent', name:'تنفيذ عاجل', amount:null, pct:null, hours:0 },
      { id:'a-extra-revision', name:'جولة تعديل إضافية', amount:null, pct:null, hours:0 },
      { id:'a-support-month', name:'شهر دعم إضافي', amount:null, pct:null, hours:0 }
    ],
    quotes: [], drafts: [], templates: [], auditLog: []
  };
}
module.exports = { defaultState };
