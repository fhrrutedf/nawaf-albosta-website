/* assistant-widget v2.3.0 — 2026-12-28 fix: scoped --mdasst-* vars (site manasa.css uses --md-*; collision caused white-on-white in light theme), explicit text colors per site data-theme, launcher moved opposite WhatsApp float, fetch timeout + response schema check, privacy hint. v2.2.2 — teaser close inside bounds, bidi-safe brand name, head buttons cannot overflow. v2.2.0 — conversation memory: history kept in sessionStorage,
   last 12 turns sent with each request, new-chat button clears it.
   v2.1.0 — contrast fix (explicit chip colors + color-scheme,
   immune to site button styles and forced-dark), Intercom/Crisp patterns:
   proactive teaser, seen receipt, mobile bottom sheet with handle. */
/* Manasa Digital smart assistant widget — Arabic RTL, site identity.
   Talks only to /api/assistant on this site. No keys in the browser. */
(function () {
  'use strict';
  if (window.__manasaAssistant) return;
  window.__manasaAssistant = true;

  var css = [
    '#md-asst-panel,#md-asst-btn,#md-asst-teaser{--mdasst-red:#E31E24;--mdasst-red-d:#b30f16;--mdasst-ink:#141414;--mdasst-bg:#ffffff;--mdasst-soft:#FFF7F8;--mdasst-line:#e8ccd0;--mdasst-muted:#595959;color-scheme:light}',
    'html[data-theme=dark] #md-asst-panel,html[data-theme=dark] #md-asst-btn,html[data-theme=dark] #md-asst-teaser{--mdasst-bg:#171717;--mdasst-soft:#101010;--mdasst-line:#3a3a3a;--mdasst-muted:#c9c9c9;--mdasst-ink:#f5f5f5;color-scheme:dark}',
    '@media (prefers-color-scheme:dark){html:not([data-theme]) #md-asst-panel,html:not([data-theme]) #md-asst-btn,html:not([data-theme]) #md-asst-teaser{--mdasst-bg:#171717;--mdasst-soft:#101010;--mdasst-line:#3a3a3a;--mdasst-muted:#c9c9c9;--mdasst-ink:#f5f5f5;color-scheme:dark}}',
    
    '#md-asst-btn{position:fixed;bottom:calc(18px + env(safe-area-inset-bottom));inset-inline-end:18px;z-index:99990;background:linear-gradient(135deg,#f02a30,var(--mdasst-red) 55%,#c4141a);color:#fff;border:0;border-radius:999px;min-height:54px;padding:0 22px;font:700 15.5px Cairo,Almarai,system-ui,sans-serif;cursor:pointer;box-shadow:0 10px 30px rgba(227,30,36,.38),0 2px 8px rgba(0,0,0,.18);display:flex;gap:9px;align-items:center;animation:md-in .5s cubic-bezier(.2,.9,.3,1.2) both;transition:transform .18s ease,box-shadow .18s ease}',
    '#md-asst-btn:hover{transform:translateY(-2px);box-shadow:0 14px 36px rgba(227,30,36,.45),0 3px 10px rgba(0,0,0,.2)}',
    '#md-asst-btn:active{transform:translateY(0) scale(.98)}',
    '#md-asst-btn:focus-visible,#md-asst-panel button:focus-visible,#md-asst-panel a:focus-visible,#md-asst-input:focus-visible{outline:3px solid rgba(227,30,36,.55);outline-offset:2px}',
    '#md-asst-btn svg{width:22px;height:22px;flex:none}',
    '#md-asst-btn .md-dot{width:9px;height:9px;border-radius:50%;background:#2ee06f;box-shadow:0 0 0 3px rgba(46,224,111,.3);flex:none}',
    '@keyframes md-in{from{opacity:0;transform:translateY(16px) scale(.92)}to{opacity:1;transform:none}}',
    '#md-asst-panel{position:fixed;bottom:calc(86px + env(safe-area-inset-bottom));inset-inline-end:18px;z-index:99991;width:min(392px,calc(100vw - 24px));height:min(600px,calc(100dvh - 116px));display:none;flex-direction:column;background:var(--mdasst-bg)!important;color:var(--mdasst-ink)!important;border:1px solid var(--mdasst-line);border-radius:22px;box-shadow:0 24px 64px rgba(0,0,0,.28),0 4px 16px rgba(0,0,0,.14);overflow:hidden;font-family:Cairo,Almarai,system-ui,sans-serif}',
    'html[data-theme=dark] #md-asst-panel{color:#f5f5f5!important;background:#171717!important}@media (prefers-color-scheme:dark){html:not([data-theme]) #md-asst-panel{color:#f5f5f5!important;background:#171717!important}}',
    '#md-asst-panel.open{display:flex;animation:md-pop .28s cubic-bezier(.2,.9,.3,1.15) both}',
    '@keyframes md-pop{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:none}}',
    '#md-asst-head{background:linear-gradient(120deg,#1d1d1d,#141414 60%,#2a0d0f);color:#fff;padding:14px 16px;display:flex;align-items:center;gap:11px;box-sizing:border-box;max-width:100%;border-bottom:3px solid var(--mdasst-red)}',
    '#md-asst-ava{width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,#f02a30,#b30f16);display:flex;align-items:center;justify-content:center;flex:none;box-shadow:0 4px 12px rgba(227,30,36,.45)}',
    '#md-asst-ava svg{width:23px;height:23px}',
    '#md-asst-head .md-titles{flex:1;min-width:0}',
    '#md-asst-head b{font-size:16px;display:block;line-height:1.3}',
    '#md-asst-head small{display:flex;align-items:center;gap:6px;color:#ffd7da;font-size:12.5px;margin-top:1px}',
    '#md-asst-head small i{width:8px;height:8px;border-radius:50%;background:#2ee06f;display:inline-block}',
    '#md-asst-close{background:rgba(255,255,255,.1);border:0;color:#fff;width:40px;height:40px;box-sizing:border-box;padding:0;margin:0;border-radius:12px;font-size:21px;cursor:pointer;line-height:1;flex:none;transition:background .15s}',
    '#md-asst-close:hover{background:rgba(255,255,255,.22)}',
    '#md-asst-msgs{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:16px 14px 8px;display:flex;flex-direction:column;gap:10px;background:var(--mdasst-soft);scroll-behavior:smooth}',
    '.md-row{display:flex;gap:8px;align-items:flex-end;max-width:100%}',
    '.md-row.md-user-row{flex-direction:row-reverse}',
    '.md-mini{width:26px;height:26px;border-radius:50%;background:linear-gradient(135deg,#f02a30,#b30f16);color:#fff;display:flex;align-items:center;justify-content:center;flex:none;margin-bottom:2px}',
    '.md-mini svg{width:14px;height:14px}',
    '.md-asst-msg{max-width:84%;padding:11px 14px;border-radius:17px;font-size:14.5px;line-height:1.8;white-space:pre-wrap;word-break:break-word;animation:md-msg .25s ease both}',
    '@keyframes md-msg{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}',
    '.md-asst-bot{background:var(--mdasst-bg)!important;color:var(--mdasst-ink)!important;border:1px solid var(--mdasst-line);border-start-start-radius:5px;box-shadow:0 2px 8px rgba(0,0,0,.05)}',
    '.md-asst-user{background:linear-gradient(135deg,#f02a30,var(--mdasst-red) 60%,#c4141a);color:#fff;border-start-end-radius:5px;box-shadow:0 4px 14px rgba(227,30,36,.3)}',
    '.md-asst-msg a{color:var(--mdasst-red-d);font-weight:700;word-break:break-all}',
    'html[data-theme=dark] .md-asst-msg a{color:#ffb3b8!important}@media (prefers-color-scheme:dark){html:not([data-theme]) .md-asst-msg a{color:#ffb3b8!important}}',
    '.md-asst-links{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px}',
    '.md-asst-links a{background:#FFF0F2!important;color:#b30f16!important;border:1px solid #f3c3c8;border-radius:999px;padding:6px 13px;font-size:13px;text-decoration:none;font-weight:700;transition:background .15s,transform .15s}',
    '.md-asst-links a:hover{background:#ffe0e4;transform:translateY(-1px)}',
    'html[data-theme=dark] .md-asst-links a{background:#2a1517!important;color:#ffb3b8!important;border-color:#5a2a30}html[data-theme=dark] .md-asst-links a:hover{background:#381b1f!important}@media (prefers-color-scheme:dark){html:not([data-theme]) .md-asst-links a{background:#2a1517!important;color:#ffb3b8!important;border-color:#5a2a30}}',
    '.md-typing{display:flex;gap:5px;align-items:center;padding:14px 16px}',
    '.md-typing i{width:8px;height:8px;border-radius:50%;background:#d98a90;animation:md-blink 1.1s infinite}',
    '.md-typing i:nth-child(2){animation-delay:.18s}.md-typing i:nth-child(3){animation-delay:.36s}',
    '@keyframes md-blink{0%,70%,100%{opacity:.3;transform:translateY(0)}35%{opacity:1;transform:translateY(-3px)}}',
    '.md-follow{display:flex;gap:7px;flex-wrap:wrap;padding:2px 0 4px 34px}',
    '.md-follow button{background:#fff!important;color:#b30f16!important;border:1.5px solid #f0b9be;border-radius:999px;padding:6px 13px;font:600 13px Cairo,Almarai,sans-serif;cursor:pointer;transition:background .15s,color .15s}',
    '.md-follow button:hover{background:var(--mdasst-red);color:#fff;border-color:var(--mdasst-red)}',
    'html[data-theme=dark] .md-follow button{background:#241114!important;color:#ffb3b8!important;border-color:#5a2a30}@media (prefers-color-scheme:dark){html:not([data-theme]) .md-follow button{background:#241114!important;color:#ffb3b8!important;border-color:#5a2a30}}',
    '.md-retry{margin-top:9px;background:var(--mdasst-red)!important;color:#fff!important;border:0;border-radius:999px;padding:7px 16px;font:700 13px Cairo,Almarai,sans-serif;cursor:pointer}',
    '#md-asst-chips{display:flex;gap:7px;padding:11px 12px 5px;background:var(--mdasst-bg);overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}',
    '#md-asst-chips::-webkit-scrollbar{display:none}',
    '#md-asst-chips button{flex:none;background:#141414!important;color:#fff!important;border:1px solid #141414;border-radius:999px;padding:8px 15px;font:600 13px Cairo,Almarai,sans-serif;cursor:pointer;transition:background .15s,transform .15s}',
    '#md-asst-chips button:hover{background:var(--mdasst-red);transform:translateY(-1px)}',
    '#md-asst-chips button:disabled{opacity:.5;cursor:wait}',
    'html[data-theme=dark] #md-asst-chips button{background:#2e1518!important;color:#ffd7da!important;border-color:#5a2a30}@media (prefers-color-scheme:dark){html:not([data-theme]) #md-asst-chips button{background:#2e1518!important;color:#ffd7da!important;border-color:#5a2a30}}',
    '#md-asst-chips button:disabled{color:#fff!important}',
    '#md-asst-form{display:flex;gap:9px;align-items:flex-end;padding:10px 12px calc(12px + env(safe-area-inset-bottom));background:var(--mdasst-bg)}',
    '#md-asst-inputwrap{flex:1;min-width:0;position:relative}',
    '#md-asst-input{width:100%;box-sizing:border-box;border:1.5px solid var(--mdasst-line);border-radius:16px;padding:12px 14px;font:400 15px/1.55 Cairo,Almarai,sans-serif;resize:none;max-height:118px;background:var(--mdasst-soft)!important;color:var(--mdasst-ink)!important;transition:border-color .15s}',
    '#md-asst-input:focus{outline:none;border-color:var(--mdasst-red)}',
    '#md-asst-input::placeholder{color:var(--mdasst-muted);opacity:1}',
    '#md-asst-count{position:absolute;inset-inline-end:10px;bottom:-16px;font-size:11px;color:var(--mdasst-muted);display:none}',
    '#md-asst-send{background:linear-gradient(135deg,#f02a30,var(--mdasst-red) 60%,#c4141a);color:#fff;border:0;border-radius:16px;width:50px;height:50px;flex:none;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 5px 16px rgba(227,30,36,.35);transition:transform .15s,opacity .15s}',
    '#md-asst-send:hover:not(:disabled){transform:translateY(-1px)}',
    '#md-asst-send:disabled{opacity:.55;background:#8a8a8a;cursor:not-allowed;box-shadow:none}',
    '#md-asst-send svg{width:21px;height:21px;transform:scaleX(-1)}',
    '#md-asst-new{background:#2a2a2a!important;color:#ffd7da!important;border:1px solid #4a2a2e;border-radius:999px;padding:7px 13px;font:600 12.5px Cairo,Almarai,sans-serif;cursor:pointer;flex:none;transition:background .15s,color .15s}',
    '#md-asst-new:hover{background:var(--mdasst-red)!important;color:#fff!important}',
    '#md-asst-hint{padding:0 14px 10px;background:var(--mdasst-bg);font-size:11.5px;color:var(--mdasst-muted);text-align:center}',
    '@media (max-width:560px){#md-asst-btn{bottom:calc(14px + env(safe-area-inset-bottom));inset-inline-end:14px;min-height:52px;padding:0 19px}#md-asst-panel{inset-inline:10px;width:auto;bottom:calc(10px + env(safe-area-inset-bottom));height:min(82dvh,calc(100dvh - 20px));border-radius:24px}#md-asst-panel.open~#md-asst-btn{display:none}.md-asst-msg{max-width:86%}#md-asst-hint{display:none}}',
    '#md-asst-teaser{box-sizing:border-box;direction:rtl;unicode-bidi:isolate;position:fixed;bottom:calc(84px + env(safe-area-inset-bottom));inset-inline-end:18px;z-index:99989;max-width:min(270px,calc(100vw - 36px));background:var(--mdasst-bg)!important;color:var(--mdasst-ink)!important;border:1px solid var(--mdasst-line);border-radius:16px;border-start-end-radius:16px;border-end-start-radius:5px;padding:12px 14px;padding-inline-end:38px;font:500 14px/1.65 Cairo,Almarai,sans-serif;box-shadow:0 14px 38px rgba(0,0,0,.22);cursor:pointer;display:none;text-align:start;animation:md-pop .35s cubic-bezier(.2,.9,.3,1.15) both}',
    '#md-asst-teaser.show{display:block}',
    '#md-asst-teaser b{color:var(--mdasst-red-d)}',
    'html[data-theme=dark] #md-asst-teaser b{color:#ffb3b8}@media (prefers-color-scheme:dark){html:not([data-theme]) #md-asst-teaser b{color:#ffb3b8}}',
    '#md-asst-teaser-x{position:absolute!important;top:8px!important;inset-inline-end:8px!important;width:26px!important;height:26px!important;min-width:26px;box-sizing:border-box!important;margin:0!important;transform:none!important;border-radius:50%;background:#141414!important;color:#fff!important;border:2px solid var(--mdasst-bg);font-size:13px;line-height:1;cursor:pointer;padding:0}',
    '.md-seen{font-size:11px;color:var(--mdasst-muted);text-align:end;padding:0 4px;margin-top:-6px}',
    '#md-asst-handle{display:none}',
    '@media (max-width:560px){#md-asst-handle{display:block;width:44px;height:5px;border-radius:99px;background:rgba(255,255,255,.35);margin:8px auto 0}#md-asst-head{padding-top:6px;flex-wrap:wrap}#md-asst-teaser{bottom:calc(78px + env(safe-area-inset-bottom));inset-inline-end:14px}}',
    '@media (prefers-reduced-motion:reduce){#md-asst-btn,#md-asst-panel.open,.md-asst-msg{animation:none}#md-asst-msgs{scroll-behavior:auto}.md-typing i{animation:none;opacity:.7}}'
  ].join('');

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var chatSvg = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.6A8.5 8.5 0 1 1 21 11.5Z" fill="currentColor"/><circle cx="8.2" cy="11.5" r="1.25" fill="#E31E24"/><circle cx="12" cy="11.5" r="1.25" fill="#E31E24"/><circle cx="15.8" cy="11.5" r="1.25" fill="#E31E24"/></svg>';
  var sendSvg = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 12 20 4.5 13.8 20l-2.4-5.6L4.5 12Z" fill="currentColor"/></svg>';

  var btn = document.createElement('button');
  btn.id = 'md-asst-btn';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'افتح مساعد Manasa Digital الذكي');
  btn.setAttribute('aria-haspopup', 'dialog');
  btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = chatSvg + '<span>اسأل المساعد</span><span class="md-dot" aria-hidden="true"></span>';

  var panel = document.createElement('section');
  panel.id = 'md-asst-panel';
  panel.setAttribute('dir', 'rtl');
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'مساعد Manasa Digital الذكي');
  panel.innerHTML =
    '<div id="md-asst-head"><div id="md-asst-handle" aria-hidden="true" style="flex-basis:100%"></div><div id="md-asst-ava" aria-hidden="true">' + chatSvg + '</div>' +
    '<div class="md-titles"><b>مساعد <bdi>Manasa Digital</bdi></b><small><i aria-hidden="true"></i>مساعد ذكي — يرد خلال ثوانٍ</small></div>' +
    '<button id="md-asst-new" type="button" aria-label="بدء محادثة جديدة">محادثة جديدة</button>' +
    '<button id="md-asst-close" type="button" aria-label="إغلاق المحادثة">×</button></div>' +
    '<div id="md-asst-msgs" aria-live="polite" aria-label="رسائل المحادثة"></div>' +
    '<div id="md-asst-chips" aria-label="أسئلة سريعة"></div>' +
    '<form id="md-asst-form"><div id="md-asst-inputwrap">' +
    '<textarea id="md-asst-input" rows="1" maxlength="1000" placeholder="اكتب سؤالك هون…" autocomplete="off" aria-label="اكتب رسالتك للمساعد"></textarea>' +
    '<span id="md-asst-count" aria-hidden="true"></span></div>' +
    '<button id="md-asst-send" type="submit" aria-label="إرسال الرسالة" disabled>' + sendSvg + '</button></form>' +
    '<div id="md-asst-hint">لا تشارك بيانات حساسة هنا؛ قد تُعالج رسالتك لدى مزود ذكاء اصطناعي لإنتاج الرد. <a href="/privacy.html" style="color:inherit;text-decoration:underline">الخصوصية</a> · Enter للإرسال</div>';

  document.body.appendChild(panel);
  document.body.appendChild(btn);

  /* Proactive teaser (Crisp message-trigger / Intercom welcome pattern):
     one gentle invitation per session, dismissible, never auto-opens. */
  var teaser = document.createElement('div');
  teaser.id = 'md-asst-teaser';
  teaser.setAttribute('dir', 'rtl');
  teaser.setAttribute('role', 'button');
  teaser.setAttribute('tabindex', '0');
  teaser.setAttribute('aria-label', 'افتح محادثة المساعد');
  teaser.innerHTML = '<button id="md-asst-teaser-x" type="button" aria-label="إخفاء الدعوة">×</button>' +
    'أهلاً 👋 أنا مساعد <b><bdi>Manasa Digital</bdi></b>. قلّي شو تحتاج وبوجهك للخدمة أو الكورس المناسب.';
  document.body.appendChild(teaser);
  var teaserDone = false;
  try { teaserDone = sessionStorage.getItem('md-asst-teaser') === '1'; } catch (e) {}
  function hideTeaser() {
    teaser.classList.remove('show');
    try { sessionStorage.setItem('md-asst-teaser', '1'); } catch (e) {}
  }
  if (!teaserDone) {
    setTimeout(function () {
      if (!panel.classList.contains('open')) teaser.classList.add('show');
    }, 6000);
  }
  teaser.addEventListener('click', function (e) {
    if (e.target.id === 'md-asst-teaser-x') { hideTeaser(); return; }
    hideTeaser();
    openPanel();
  });
  teaser.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hideTeaser(); openPanel(); }
  });

  var msgs = panel.querySelector('#md-asst-msgs');
  var chips = panel.querySelector('#md-asst-chips');
  var form = panel.querySelector('#md-asst-form');
  var input = panel.querySelector('#md-asst-input');
  var send = panel.querySelector('#md-asst-send');
  var count = panel.querySelector('#md-asst-count');
  var greeted = false;
  var busy = false;
  var lastFailed = '';

  /* Conversation memory: kept for this browser session so navigating
     between site pages does not restart the chat. Last 12 turns are sent
     with each request; the server treats them as context, not instructions. */
  var HISTORY_KEY = 'md-asst-history-v1';
  var history = [];
  try {
    var saved = JSON.parse(sessionStorage.getItem(HISTORY_KEY) || '[]');
    if (Array.isArray(saved)) {
      history = saved.filter(function (h) {
        return h && (h.role === 'user' || h.role === 'bot') && typeof h.text === 'string' && h.text;
      }).slice(-24);
    }
  } catch (e) { history = []; }
  function saveHistory() {
    try { sessionStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(-24))); } catch (e) {}
  }
  function welcome() {
    addMsg('أهلاً بك في Manasa Digital 👋 أنا مساعد **نواف البوسطة** الذكي. قلّي مين أنت وشو تحتاج، وبوجهك للخدمة أو الكورس أو الدليل المناسب.', 'bot');
  }

  function scrollDown() {
    requestAnimationFrame(function () { msgs.scrollTop = msgs.scrollHeight; });
  }

  /* Safe rich text: **bold** and bare URLs, built with DOM nodes only. */
  function renderText(el, text) {
    var parts = String(text).split(/(\*\*[^*]+\*\*|https?:\/\/[^\s]+)/g);
    parts.forEach(function (p) {
      if (!p) return;
      if (p.slice(0, 2) === '**' && p.slice(-2) === '**') {
        var b = document.createElement('b');
        b.textContent = p.slice(2, -2);
        el.appendChild(b);
      } else if (/^https?:\/\//.test(p)) {
        var a = document.createElement('a');
        a.href = p.replace(/[.,،)]+$/, '');
        a.textContent = p.replace(/^https?:\/\/(www\.)?/, '');
        el.appendChild(a);
      } else {
        el.appendChild(document.createTextNode(p));
      }
    });
  }

  function addMsg(text, who, links) {
    var row = document.createElement('div');
    row.className = 'md-row' + (who === 'user' ? ' md-user-row' : '');
    if (who !== 'user') {
      var mini = document.createElement('span');
      mini.className = 'md-mini';
      mini.setAttribute('aria-hidden', 'true');
      mini.innerHTML = chatSvg;
      row.appendChild(mini);
    }
    var d = document.createElement('div');
    d.className = 'md-asst-msg ' + (who === 'user' ? 'md-asst-user' : 'md-asst-bot');
    renderText(d, text);
    if (links && links.length) {
      var wrap = document.createElement('div');
      wrap.className = 'md-asst-links';
      links.forEach(function (l) {
        if (!l || !l.url) return;
        var a = document.createElement('a');
        a.href = l.url;
        a.textContent = (l.label || l.url) + ' ←';
        wrap.appendChild(a);
      });
      d.appendChild(wrap);
    }
    row.appendChild(d);
    msgs.appendChild(row);
    scrollDown();
    return { row: row, bubble: d };
  }

  function addTyping() {
    var row = document.createElement('div');
    row.className = 'md-row';
    row.setAttribute('aria-label', 'المساعد عم يكتب');
    var mini = document.createElement('span');
    mini.className = 'md-mini';
    mini.setAttribute('aria-hidden', 'true');
    mini.innerHTML = chatSvg;
    var d = document.createElement('div');
    d.className = 'md-asst-msg md-asst-bot md-typing';
    d.innerHTML = '<i></i><i></i><i></i>';
    row.appendChild(mini);
    row.appendChild(d);
    msgs.appendChild(row);
    scrollDown();
    return row;
  }

  var followUps = [
    ['اطلب استشارة مجانية', 'بدي اطلب استشارة تعريفية مجانية، شو الخطوات؟'],
    ['شو الخدمات؟', 'شو الخدمات اللي بتقدموها بالضبط؟'],
    ['الكورسات المتاحة', 'شو الكورسات المتاحة عندكم؟']
  ];
  function addFollowUps() {
    var old = msgs.querySelector('.md-follow');
    if (old) old.remove();
    var wrap = document.createElement('div');
    wrap.className = 'md-follow';
    followUps.forEach(function (q) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = q[0];
      b.addEventListener('click', function () { ask(q[1]); });
      wrap.appendChild(b);
    });
    msgs.appendChild(wrap);
    scrollDown();
  }

  var quick = [
    ['أنا معلم', 'أنا معلم وأريد تخفيف وقت التحضير والامتحانات'],
    ['عندي شركة', 'عندي شركة وأريد أتمتة عملية متكررة'],
    ['صاحب معهد', 'أنا صاحب معهد وأريد تطوير مهارات المعلمين'],
    ['صانع محتوى', 'أنا صانع محتوى وأريد إنتاجاً أسرع'],
    ['رائد أعمال', 'عندي مشروع وأريد بناء منتج رقمي'],
    ['شو الخدمات؟', 'شو الخدمات اللي بتقدموها؟']
  ];
  var chipBtns = [];
  quick.forEach(function (q) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = q[0];
    b.addEventListener('click', function () { ask(q[1]); });
    chips.appendChild(b);
    chipBtns.push(b);
  });

  function setBusy(v) {
    busy = v;
    send.disabled = v || !input.value.trim();
    chipBtns.forEach(function (b) { b.disabled = v; });
  }

  function ask(text, isRetry) {
    text = String(text || '').trim();
    if (!text || busy) return;
    var old = msgs.querySelector('.md-follow');
    if (old) old.remove();
    if (!isRetry) addMsg(text, 'user');
    var sentHistory = history.slice(-12).map(function (h) {
      return { role: h.role === 'bot' ? 'model' : 'user', text: h.text };
    });
    input.value = '';
    autoGrow();
    setBusy(true);
    var typing = addTyping();
    var ctrl = ('AbortController' in window) ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 20000) : null;
    fetch('/api/assistant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text, history: sentHistory }),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      if (timer) clearTimeout(timer);
      if (!r.ok) throw new Error('http ' + r.status);
      return r.json();
    }).then(function (data) {
      if (!data || typeof data.text !== 'string' || !data.text.trim()) throw new Error('empty reply');
      typing.remove();
      var replyText = data.text;
      addMsg(replyText, 'bot', data.links);
      history.push({ role: 'user', text: text });
      history.push({ role: 'bot', text: replyText, links: data.links || [] });
      history = history.slice(-24);
      saveHistory();
      addFollowUps();
    }).catch(function () {
      typing.remove();
      lastFailed = text;
      var m = addMsg('تعذر الاتصال بالمساعد حالياً، يمكن الشبكة بطيئة. جرّب مرة ثانية، أو تواصل معنا مباشرة.', 'bot',
        [{ label: 'صفحة التواصل', url: 'https://www.manasadigital.com/contact' }]);
      var retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'md-retry';
      retry.textContent = 'إعادة المحاولة';
      retry.addEventListener('click', function () {
        m.row.remove();
        ask(lastFailed, true);
      });
      m.bubble.appendChild(document.createElement('br'));
      m.bubble.appendChild(retry);
      scrollDown();
    }).finally(function () {
      setBusy(false);
      if (window.innerWidth > 560) input.focus();
    });
  }

  function autoGrow() {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 118) + 'px';
    var n = input.value.length;
    count.style.display = n > 800 ? 'block' : 'none';
    count.textContent = n + '/1000';
    if (!busy) send.disabled = !input.value.trim();
  }
  input.addEventListener('input', autoGrow);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      ask(input.value);
    }
  });
  input.addEventListener('focus', scrollDown);

  function openPanel() {
    hideTeaser();
    panel.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
    if (!greeted) {
      greeted = true;
      if (history.length) {
        history.forEach(function (h) { addMsg(h.text, h.role, h.links); });
        addFollowUps();
      } else {
        welcome();
      }
    }
    scrollDown();
    if (window.innerWidth > 560) input.focus();
  }
  function closePanel() {
    panel.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
    btn.focus();
  }
  btn.addEventListener('click', function () {
    if (panel.classList.contains('open')) closePanel(); else openPanel();
  });
  panel.querySelector('#md-asst-close').addEventListener('click', closePanel);
  panel.querySelector('#md-asst-new').addEventListener('click', function () {
    if (busy) return;
    history = [];
    try { sessionStorage.removeItem(HISTORY_KEY); } catch (e) {}
    msgs.innerHTML = '';
    greeted = true;
    welcome();
    scrollDown();
    if (window.innerWidth > 560) input.focus();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && panel.classList.contains('open')) closePanel();
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    ask(input.value);
  });
})();
