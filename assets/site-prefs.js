(function () {
  var THEME_KEY = 'nawaf_theme';
  var LANG_KEY = 'nawaf_lang';

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
    localStorage.setItem(THEME_KEY, theme);
    var btn = document.getElementById('themeToggleBtn');
    if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
  }

  function englishPath(path) {
    var clean = path.replace(/\/index\.html$/, '/').replace(/\.html$/, '').replace(/\/$/, '');
    if (!clean) return '/en';
    if (/^\/(?:admin|api)(?:\/|$)/.test(clean) || clean === '/learn/editor') return null;
    if (/^\/(?:blog|learn|courses)(?:\/[a-z0-9-]+)?$/.test(clean) ||
        /^\/(?:about|institutes|companies|work-with-me|contact|programs|privacy|terms|links|payment-success|tracks\/marketers|campaign(?:\/article)?)$/.test(clean)) {
      return '/en' + clean + (clean === '/campaign' ? '/' : '');
    }
    return null;
  }

  function keepLinksEnglish() {
    document.querySelectorAll('a[href]').forEach(function (link) {
      var url = new URL(link.href, location.href);
      if (url.origin !== location.origin) return;
      var next = englishPath(url.pathname);
      if (next) link.href = next + url.search + url.hash;
    });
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
      var path = location.pathname;
      var en = /^\/en(?:\/|$)/.test(path) || document.documentElement.lang === 'en';
      var next = en ? 'ar' : 'en';
      var target = en ? path.replace(/^\/en(?=\/|$)/, '') || '/' : englishPath(path);
      if (en && /^\/(privacy|terms|campaign\/article)\/?$/.test(target)) target = target.replace(/\/$/, '') + '.html';
      if (!target) return;
      localStorage.setItem(LANG_KEY, next);
      document.cookie = 'nawaf_lang_pref=' + next + '; Path=/; Max-Age=2592000; SameSite=Lax';
      location.assign(target + location.search + location.hash);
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
    var savedTheme = localStorage.getItem(THEME_KEY) || 'dark';
    applyTheme(savedTheme);
    var p = window.location.pathname || '/';
    var isEnPath = p === '/en' || p.indexOf('/en/') === 0;
    var lbtn = document.getElementById('langToggleBtn');
    if (isEnPath) {
      localStorage.setItem(LANG_KEY, 'en');
      keepLinksEnglish();
      if (lbtn) lbtn.textContent = 'عربي';
      return;
    }
    var savedLang = localStorage.getItem(LANG_KEY) || 'ar';
    if (savedLang === 'en' && englishPath(p)) location.replace(englishPath(p) + location.search + location.hash);
    else if (lbtn) lbtn.textContent = document.documentElement.lang === 'en' ? 'عربي' : 'EN';
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
