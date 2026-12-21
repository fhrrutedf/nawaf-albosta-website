/* Manasa Digital — deepen-sectors interactions 2026-12-21 (sectors/services publish merge).
   New content is fully bilingual AR/EN; legacy Arabic body + SEO untouched.
   No network, no tracking. Demos stay labelled fictional data. */
(function () {
  'use strict';
  var lang = 'ar';
  try { lang = localStorage.getItem('manasa_deepen_lang') === 'en' ? 'en' : 'ar'; } catch (e) {}

  var STR = {
    ar: {
      toggle: 'English', navLabel: 'تنقل داخل الصفحة',
      progress: function (a, b) { return 'اكتمل ' + a + ' من ' + b + ' حقول مطلوبة'; },
      demoBadge: 'بيانات تجريبية', demoText: 'لوحة توضيحية ببيانات وهمية معلنة — ليست نتائج عملاء ولا عرضاً حياً، وتوضح شكل التنظيم فقط.'
    },
    en: {
      toggle: 'العربية', navLabel: 'On this page',
      progress: function (a, b) { return a + ' of ' + b + ' required fields complete'; },
      demoBadge: 'Sample data', demoText: 'Illustrative dashboard with declared fictional data — not client results and not a live view; it only shows how work is organised.'
    }
  };

  /* Decision data: one main solution per sector; services point to one card. */
  var DECISIONS = {
    'real-estate': {
      mainAr: 'ابدأ من هنا: نظام تأهيل العملاء العقاريين بالذكاء الاصطناعي',
      mainEn: 'Start here: AI qualification system for real-estate leads',
      ctaAr: 'اطلب تصوراً لهذا الحل', ctaEn: 'Request a plan for this solution',
      href: '#request', prefill: 'تأهيل العملاء العقاريين',
      items: {
        unqualified: {
          ar: 'الاستفسارات تصل ناقصة، فيضيع وقت المستشار قبل معرفة الجدية. التأهيل القصير يجمع المدينة والميزانية والتمويل والموعد، ثم يُسند ملخصاً مكتملاً للمختص.',
          en: 'Enquiries arrive incomplete, so consultants spend time before knowing who is serious. Short qualification collects city, budget, financing and timing, then hands a complete summary to the specialist.',
          nextAr: 'بعد قياس التأهيل: أتمتة متابعة العملاء والفرص البيعية.',
          nextEn: 'After measuring qualification: automate lead and opportunity follow-up.' },
        followup: {
          ar: 'حتى لو كانت المشكلة الظاهرة هي ضياع المتابعة، البدء بالتأهيل يمنح كل فرصة سجلاً وملخصاً وأولوية واضحة، فلا تعتمد المتابعة على ذاكرة كل مستشار.',
          en: 'Even when lost follow-up is the visible problem, starting with qualification gives every opportunity a record, summary and clear priority, so follow-up no longer depends on each consultant’s memory.',
          nextAr: 'بعد قياس التأهيل: أتمتة متابعة العملاء والفرص البيعية.',
          nextEn: 'After measuring qualification: automate lead and opportunity follow-up.' },
        viewings: {
          ar: 'المعاينة التي لا يحضرها العميل تبدأ غالباً من طلب غير مؤهل. التأهيل أولاً يرفع جدية الحجز، ثم تُبنى عليه التأكيدات والتذكيرات وإعادة الجدولة.',
          en: 'A no-show viewing usually starts with an unqualified request. Qualification first raises booking seriousness; confirmations, reminders and rescheduling are then built on it.',
          nextAr: 'بعد قياس التأهيل: أتمتة حجز المعاينات والزيارات.',
          nextEn: 'After measuring qualification: automate viewing and visit booking.' },
        team: {
          ar: 'اختلاف أسلوب الرد يُعالج بأسئلة تأهيل موحدة وقوالب مراجعة وتدريب الفريق على تشغيلها، بدل ترك كل محادثة لاجتهاد فردي.',
          en: 'Inconsistent replies are fixed with unified qualification questions, reviewed templates and team training to run them, instead of leaving every conversation to individual improvisation.',
          nextAr: 'يرافق الحلَ تدريبُ المستشارين وفرق المبيعات العقارية على الذكاء الاصطناعي.',
          nextEn: 'The solution is paired with AI training for consultants and real-estate sales teams.' }
      }
    },
    'ecommerce': {
      mainAr: 'ابدأ من هنا: فرز وتأهيل محادثات واتساب حسب نوع الطلب + تدريب الفريق',
      mainEn: 'Start here: WhatsApp conversation triage by request type + team training',
      ctaAr: 'اطلب تصوراً لهذا الحل', ctaEn: 'Request a plan for this solution',
      href: '#request', prefill: 'فرز وتأهيل محادثات واتساب',
      items: {
        mixed: {
          ar: 'المحادثات المختلطة تُفرز حسب نوع الطلب وتُسند للمختص مع ملخص، فلا يبدأ كل رد من الصفر ولا تضيع الطلبات الجدية بين الأسئلة العامة.',
          en: 'Mixed conversations are triaged by request type and assigned to the right specialist with a summary, so no reply starts from zero and serious orders are not lost among general questions.',
          nextAr: 'بعد قياس الفرز: متابعة طلبات الجملة والتوريد المتكرر أو تصنيف الاستبدال والاسترجاع.',
          nextEn: 'After measuring triage: wholesale/repeat-supply follow-up, or returns and complaints classification.' },
        wholesale: {
          ar: 'طلبات الجملة تضيع حين تختلط بمحادثات التجزئة. الفرز أولاً يميّزها ويسندها بملخص الكمية والتكرار، ثم تُبنى متابعتها الدورية على سجل واضح.',
          en: 'Wholesale requests get lost when mixed with retail chats. Triage first separates them and assigns them with quantity and repeat-cycle context; periodic follow-up is then built on a clear record.',
          nextAr: 'الخطوة التالية بعد القياس: متابعة طلبات الجملة والتوريد المتكرر.',
          nextEn: 'Next step after measurement: wholesale and repeat-supply follow-up.' },
        returns: {
          ar: 'الاستبدال والاسترجاع والشكاوى تحتاج تصنيفاً وإسناداً سريعاً، ويبدأ ذلك من فرز المحادثة الواردة وتمييز نوعها قبل أن تتحول إلى تصعيد.',
          en: 'Exchanges, returns and complaints need fast classification and assignment, starting with triaging the incoming conversation and identifying its type before it escalates.',
          nextAr: 'الخطوة التالية بعد القياس: تصنيف الاستبدال والاسترجاع والشكاوى وإسنادها.',
          nextEn: 'Next step after measurement: classifying and assigning exchanges, returns and complaints.' },
        platform: {
          ar: 'بصراحة: إشعارات الطلب والشحن والسلة المتروكة والكوبونات وظائف جاهزة في منصتك — سلة أو زد أو شوبيفاي — ولا نبيعها لك من جديد. عملنا يبدأ حيث تتوقف المنصة: فرز المحادثات البشرية حول الطلب وتأهيلها وتدريب فريقك.',
          en: 'Honestly: order and shipping notifications, abandoned-cart messages and coupons are built-in functions of your platform — Salla, Zid or Shopify — and we do not sell them back to you. Our work starts where the platform stops: triaging the human conversations around the order and training your team.',
          nextAr: 'فعّل وظائف منصتك من إعداداتها، وابدأ معنا بفرز محادثات واتساب وتأهيلها.',
          nextEn: 'Enable your platform’s functions in its settings, and start with us on WhatsApp triage and qualification.' }
      }
    },
    'services': {
      mainAr: 'نقطة البدء المقترحة', mainEn: 'Suggested starting point',
      ctaAr: 'ناقش احتياجك', ctaEn: 'Discuss your needs',
      href: '/contact', prefill: null,
      items: {
        unsure: { card: 'استشارة وتشخيص احتياجات',
          ar: 'نراجع معك ما يستهلك وقتك والأدوات المتاحة ونقترح نقطة بداية.',
          en: 'We review your most time-consuming tasks and available tools to suggest a starting point.',
          nextAr: 'أحضر مثالاً واحداً من عملك بعد إزالة البيانات الحساسة.',
          nextEn: 'Bring one example with sensitive data removed.' },
        individual: { card: 'تدريب المسوّقين وصنّاع المحتوى وروّاد الأعمال',
          ar: 'حدّد مهارة مثل كتابة محتوى أو برمجة تطبيق، وتدرّب مع نواف على مثال من مشروعك.',
          en: 'Choose a skill such as writing content or coding an app and practise with Nawaf on your own project.',
          nextAr: 'للمعلّمين كورس مسجّل في إعداد الدروس والاختبارات.',
          nextEn: 'Teachers can also take the recorded course on lesson planning and assessment.' },
        training: { card: 'تدريب فرق الشركات على الذكاء الاصطناعي',
          ar: 'نصمّم تدريباً لقسمك حول مهمة متكررة مثل إعداد تقرير أسبوعي.',
          en: 'We plan training around a recurring departmental task such as a weekly report.',
          nextAr: 'يقارن الفريق زمن الإعداد ودقّة التقرير قبل التدريب وبعده.',
          nextEn: 'Compare preparation time and accuracy before and after training.' },
        whatsapp: { card: 'أتمتة واتساب وخدمة العملاء',
          ar: 'يصنّف الوكيل المحادثات ويرسل الحالات الحساسة إلى الموظف المسؤول.',
          en: 'The agent sorts conversations and forwards sensitive cases to staff.',
          nextAr: 'تابع زمن الرد الأول ونسبة الطلبات المكتملة.',
          nextEn: 'Track first response time and the share of complete requests.' },
        systems: { card: 'ربط الأنظمة وقواعد البيانات',
          ar: 'نربط الأدوات التي يستخدمها الفريق حتى ينتقل السجل بينها دون إعادة كتابته.',
          en: 'Connect the tools your team uses so records move between them without retyping.',
          nextAr: 'ابدأ بالسجل الأكثر تكراراً وحدّد مصدره المعتمد.',
          nextEn: 'Start with the most frequently copied record and identify its source of truth.' }
      }
    }
  };

  var pageKey = document.body.getAttribute('data-dp-page');
  var currentChoice = null;

  function applyLang() {
    document.querySelectorAll('[data-dp-i18n-root]').forEach(function (root) {
      root.setAttribute('lang', lang); root.setAttribute('dir', lang === 'en' ? 'ltr' : 'rtl');
    });
    document.querySelectorAll('[data-dp-ar]').forEach(function (el) {
      el.textContent = lang === 'en' ? el.getAttribute('data-dp-en') : el.getAttribute('data-dp-ar');
    });
    var btn = document.querySelector('.dp-lang');
    if (btn) { btn.textContent = STR[lang].toggle; btn.setAttribute('aria-pressed', lang === 'en' ? 'true' : 'false'); }
    var nav = document.querySelector('.dp-nav');
    if (nav) nav.setAttribute('aria-label', STR[lang].navLabel);
    var badge = document.querySelector('.dp-demo-label .dp-badge');
    if (badge) badge.textContent = STR[lang].demoBadge;
    var demoText = document.querySelector('.dp-demo-label .dp-demo-text');
    if (demoText) demoText.textContent = STR[lang].demoText;
    if (currentChoice) renderDecision(currentChoice, false);
    updateProgress();
  }

  var toggle = document.querySelector('.dp-lang');
  if (toggle) toggle.addEventListener('click', function () {
    lang = lang === 'ar' ? 'en' : 'ar';
    try { localStorage.setItem('manasa_deepen_lang', lang); } catch (e) {}
    applyLang();
  });

  function renderDecision(key, moveFocus) {
    var cfg = DECISIONS[pageKey]; if (!cfg || !cfg.items[key]) return;
    currentChoice = key;
    var item = cfg.items[key];
    document.querySelectorAll('.dp-choice').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-dp-choice') === key ? 'true' : 'false');
    });
    var box = document.querySelector('.dp-result'); if (!box) return;
    box.hidden = false;
    box.querySelector('h3').textContent = lang === 'en' ? cfg.mainEn : cfg.mainAr;
    box.querySelector('.dp-result-body').textContent = lang === 'en' ? item.en : item.ar;
    box.querySelector('.dp-next').textContent = lang === 'en' ? item.nextEn : item.nextAr;
    var cta = box.querySelector('.dp-cta');
    cta.textContent = lang === 'en' ? cfg.ctaEn : cfg.ctaAr; cta.setAttribute('href', cfg.href);
    /* Prefill the existing form select with the one main solution. */
    if (cfg.prefill) {
      var sel = document.getElementById('f-solution');
      if (sel) for (var i = 0; i < sel.options.length; i++)
        if (sel.options[i].text === cfg.prefill) { sel.selectedIndex = i; break; }
    }
    /* Services: highlight exactly one of the 17 cards, names untouched. */
    if (item.card) {
      document.querySelectorAll('.svc-card').forEach(function (card) {
        var h = card.querySelector('h3');
        card.classList.toggle('dp-highlight', !!h && h.textContent.trim() === item.card);
      });
    }
    if (moveFocus) box.setAttribute('tabindex', '-1'), box.focus({ preventScroll: true });
  }
  document.querySelectorAll('.dp-choice').forEach(function (b) {
    b.addEventListener('click', function () { renderDecision(b.getAttribute('data-dp-choice'), false); });
  });

  /* Scrollspy for the in-page nav. */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.dp-nav a[href^="#"]'));
  if (navLinks.length && 'IntersectionObserver' in window) {
    var byId = {}; navLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && byId[e.target.id]) {
          navLinks.forEach(function (a) { a.removeAttribute('aria-current'); });
          byId[e.target.id].setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    Object.keys(byId).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }

  /* Form progress: counts existing required fields only; submit untouched. */
  var form = document.getElementById('industry-form');
  function requiredFields() {
    if (!form) return [];
    return ['organization_name', 'contact_name', 'country', 'consent']
      .map(function (n) { return form.elements[n]; }).filter(Boolean);
  }
  function updateProgress() {
    var wrap = document.querySelector('.dp-progress'); if (!wrap || !form) return;
    var fields = requiredFields();
    var done = fields.filter(function (f) { return f.type === 'checkbox' ? f.checked : f.value.trim(); }).length;
    wrap.querySelector('.dp-progress-fill').style.width = (fields.length ? done / fields.length * 100 : 0) + '%';
    wrap.querySelector('p').textContent = STR[lang].progress(done, fields.length);
  }
  if (form) { form.addEventListener('input', updateProgress); form.addEventListener('change', updateProgress); }

  applyLang();
})();
