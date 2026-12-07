(function () {
  var THEME_KEY = 'nawaf_theme';
  var LANG_KEY = 'nawaf_lang';

  var dict = {
    'نواف البوسطة': 'Nawaf Albosta',
    'مدرّب ذكاء اصطناعي': 'AI Trainer',
    'المحتوى': 'Articles',
    'الكورسات': 'Courses',
    'عني': 'About',
    'التعاون والشركات': 'Work With Me',
    'تواصل معي': 'Contact',
    'الدليل المجاني': 'Free Guide',
    'الرئيسية': 'Home',
    'المقالات والأدلة': 'Articles & Guides',
    'احصل على الدليل المجاني': 'Get Free Guide',
    'تصفّح الكورسات': 'Browse Courses',
    'تصفّح البرامج التدريبية': 'Browse Workshops',
    'اطلب ورشة لمعهدك': 'Book a Workshop',
    'تحدث معي على واتساب': 'Chat on WhatsApp',
    'كيف أستطيع مساعدتك؟': 'How can I help?',
    '© 2026 نواف البوسطة — جميع الحقوق محفوظة': '© 2026 Nawaf Albosta — All rights reserved',
    'سياسة الخصوصية': 'Privacy Policy',
    'شروط الاستخدام': 'Terms of Use',
    'الخصوصية': 'Privacy',
    'الشروط': 'Terms',
    'الروابط': 'Links',
    'تعلّم مجاناً': 'Learn Free',
    'واتساب': 'WhatsApp',
    'المقالات والأدلة': 'Articles & Guides',
    'مركز المحتوى والمقالات': 'Content & Articles Hub',
    'مقالات وأدلة عملية عن توظيف الذكاء الاصطناعي في الشغل اليومي للمعلمين، المسوّقين، وصنّاع المحتوى.': 'Practical articles and guides on applying AI in daily work for teachers, marketers, and creators.',
    'حمّل دليل ٥ برومبتات مجاني': 'Download 5 Free Prompts Guide',
    'اقرأ المزيد ←': 'Read more →',
    'شارك المقال': 'Share Article',
    'محتويات المقال': 'Table of Contents',
    'الكاتب': 'Author',
    'عني ←': 'About me →',
    'نسخ الرابط': 'Copy Link',
    'كل المقالات والأدلة': 'All Articles & Guides',
    'أهلاً، أنا نواف البوسطة': "Hi, I'm Nawaf Albosta",
    'تواصل معي مباشرة': 'Contact Me Directly',
    'نموذج التواصل والحجز': 'Contact & Booking Form',
    'إرسال الرسالة': 'Send Message',
    'إرسال طلب التعاون': 'Send Partnership Request',
    'ابدأ بالدليل المجاني': 'Start with Free Guide'
  };

  var reverseDict = {};
  Object.keys(dict).forEach(function (ar) {
    reverseDict[dict[ar]] = ar;
  });

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
    localStorage.setItem(THEME_KEY, theme);
    var btn = document.getElementById('themeToggleBtn');
    if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
  }

  function translateNodeText(node, toEn) {
    if (node.nodeType === 3) {
      var raw = node.nodeValue;
      var trimmed = raw.trim();
      if (!trimmed) return;
      var target = toEn ? dict[trimmed] : reverseDict[trimmed];
      if (target) {
        node.nodeValue = raw.replace(trimmed, target);
      }
      return;
    }
    if (node.nodeType === 1 && !/^(SCRIPT|STYLE|TEXTAREA|INPUT|SELECT)$/.test(node.tagName)) {
      for (var i = 0; i < node.childNodes.length; i++) {
        translateNodeText(node.childNodes[i], toEn);
      }
    }
  }

  function applyLang(lang) {
    var isEn = lang === 'en';
    document.documentElement.lang = isEn ? 'en' : 'ar';
    document.documentElement.dir = isEn ? 'ltr' : 'rtl';
    localStorage.setItem(LANG_KEY, lang);
    translateNodeText(document.body, isEn);

    var h1 = document.querySelector('.hero h1');
    if (h1) {
      if (isEn) {
        h1.dataset.arHtml = h1.dataset.arHtml || h1.innerHTML;
        h1.innerHTML = 'Nawaf Albosta<br><span class="red">AI in Your Daily Work</span>';
      } else if (h1.dataset.arHtml) {
        h1.innerHTML = h1.dataset.arHtml;
      }
    }
    var lead = document.querySelector('.hero .lead');
    if (lead) {
      if (isEn) {
        lead.dataset.arText = lead.dataset.arText || lead.textContent;
        lead.textContent = 'Practical Arabic AI content, hands-on training for educators & teams, and business workflow automation.';
      } else if (lead.dataset.arText) {
        lead.textContent = lead.dataset.arText;
      }
    }

    var lbtn = document.getElementById('langToggleBtn');
    if (lbtn) lbtn.textContent = isEn ? 'عربي' : 'EN';
  }

  function injectControls() {
    var nav = document.querySelector('header nav');
    if (!nav || document.getElementById('themeToggleBtn')) return;

    var wrap = document.createElement('span');
    wrap.style.cssText = 'display:inline-flex;align-items:center;gap:6px;';

    var langBtn = document.createElement('button');
    langBtn.type = 'button';
    langBtn.id = 'langToggleBtn';
    langBtn.className = 'pref-btn';
    langBtn.setAttribute('aria-label', 'Switch language');
    langBtn.addEventListener('click', function () {
      var cur = document.documentElement.lang === 'en' ? 'ar' : 'en';
      applyLang(cur);
    });

    var themeBtn = document.createElement('button');
    themeBtn.type = 'button';
    themeBtn.id = 'themeToggleBtn';
    themeBtn.className = 'pref-btn';
    themeBtn.setAttribute('aria-label', 'Toggle dark mode');
    themeBtn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(cur);
    });

    wrap.append(langBtn, themeBtn);
    nav.append(wrap);
  }

  var style = document.createElement('style');
  style.textContent = [
    '.pref-btn{background:var(--surface,#fff);color:var(--ink,#141414)!important;border:1px solid var(--line-strong,#e3cfd3);border-radius:999px;padding:6px 11px!important;min-height:34px!important;font-size:13px!important;font-weight:800;cursor:pointer;margin:0!important;line-height:1;display:inline-flex;align-items:center;justify-content:center;}',
    '.pref-btn:hover{border-color:var(--red,#E31E24);color:var(--red,#E31E24)!important;}',
    'html[data-theme="dark"]{--bg:#0f0f12;--bg-soft:#16161b;--surface:#1c1c22;--surface-2:#271a1d;--line:#2b2b34;--line-strong:#3c3c48;--ink:#f4f4f6;--muted:#b4b4c0;--faint:#858594;--ink-on-light:#f4f4f6;--muted-on-light:#b4b4c0;--red-soft:#2c171b;}',
    'html[data-theme="dark"] body{background:var(--bg);color:var(--ink);}',
    'html[data-theme="dark"] header.site,html[data-theme="dark"] .site-header{background:rgba(15,15,18,0.92);border-bottom-color:var(--line);}',
    'html[data-theme="dark"] footer,html[data-theme="dark"] .site-footer{background:var(--surface);border-top-color:var(--line);}',
    'html[data-theme="dark"] input,html[data-theme="dark"] select,html[data-theme="dark"] textarea{background:#121216;color:var(--ink);border-color:var(--line-strong);}',
    'html[data-theme="dark"] .btn-ghost,html[data-theme="dark"] .button.secondary{background:var(--surface);color:var(--ink)!important;border-color:var(--line-strong);}'
  ].join('\n');
  document.head.appendChild(style);

  function init() {
    injectControls();
    var savedTheme = localStorage.getItem(THEME_KEY) || 'light';
    applyTheme(savedTheme);
    var savedLang = localStorage.getItem(LANG_KEY) || 'ar';
    if (savedLang === 'en') applyLang('en');
    else {
      var lbtn = document.getElementById('langToggleBtn');
      if (lbtn) lbtn.textContent = 'EN';
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
