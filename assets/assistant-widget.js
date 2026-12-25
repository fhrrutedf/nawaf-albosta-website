/* assistant-widget v1.0.1 — production redeploy to apply server env */
/* Manasa Digital smart assistant widget — Arabic RTL, site identity.
   Talks only to /api/assistant on this site. No keys in the browser. */
(function () {
  'use strict';
  if (window.__manasaAssistant) return;
  window.__manasaAssistant = true;

  var css = [
    '#md-asst-btn{position:fixed;bottom:18px;inset-inline-start:18px;z-index:99990;background:#E31E24;color:#fff;border:0;border-radius:999px;padding:13px 20px;font:700 15px Cairo,Almarai,system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 28px rgba(227,30,36,.35);display:flex;gap:8px;align-items:center}',
    '#md-asst-btn:hover{background:#c4141a}',
    '#md-asst-panel{position:fixed;bottom:84px;inset-inline-start:18px;z-index:99991;width:min(380px,calc(100vw - 24px));max-height:min(560px,calc(100dvh - 110px));display:none;flex-direction:column;background:#fff;color:#141414;border:1px solid #eee;border-radius:18px;box-shadow:0 18px 50px rgba(0,0,0,.22);overflow:hidden;font-family:Cairo,Almarai,system-ui,sans-serif}',
    '#md-asst-panel.open{display:flex}',
    '#md-asst-head{background:#141414;color:#fff;padding:14px 16px;display:flex;justify-content:space-between;align-items:center}',
    '#md-asst-head b{font-size:16px}#md-asst-head small{display:block;color:#ffb3b8;font-size:12px;margin-top:2px}',
    '#md-asst-close{background:none;border:0;color:#fff;font-size:20px;cursor:pointer;line-height:1}',
    '#md-asst-msgs{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;background:#FFF7F8}',
    '.md-asst-msg{max-width:88%;padding:10px 13px;border-radius:14px;font-size:14.5px;line-height:1.75;white-space:pre-wrap;word-break:break-word}',
    '.md-asst-bot{background:#fff;border:1px solid #f3d9dc;align-self:flex-start;border-start-start-radius:4px}',
    '.md-asst-user{background:#E31E24;color:#fff;align-self:flex-end;border-start-end-radius:4px}',
    '.md-asst-links{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
    '.md-asst-links a{background:#FFF0F2;color:#b30f16;border:1px solid #f3c3c8;border-radius:999px;padding:4px 11px;font-size:12.5px;text-decoration:none;font-weight:700}',
    '#md-asst-chips{display:flex;flex-wrap:wrap;gap:6px;padding:10px 12px 4px;background:#fff}',
    '#md-asst-chips button{background:#141414;color:#fff;border:0;border-radius:999px;padding:6px 12px;font:600 12.5px Cairo,Almarai,sans-serif;cursor:pointer}',
    '#md-asst-form{display:flex;gap:8px;padding:12px;background:#fff;border-top:1px solid #f0f0f0}',
    '#md-asst-input{flex:1;border:1px solid #ddd;border-radius:12px;padding:11px 13px;font:400 14.5px Cairo,Almarai,sans-serif;min-width:0}',
    '#md-asst-send{background:#E31E24;color:#fff;border:0;border-radius:12px;padding:0 18px;font:700 14.5px Cairo,Almarai,sans-serif;cursor:pointer}',
    '#md-asst-send:disabled{opacity:.55;cursor:wait}',
    '@media (prefers-color-scheme:dark){#md-asst-panel{background:#161616;color:#f5f5f5;border-color:#2a2a2a}#md-asst-msgs{background:#101010}.md-asst-bot{background:#1e1e1e;border-color:#333}.md-asst-links a{background:#2a1517;color:#ffb3b8;border-color:#4a2226}#md-asst-chips,#md-asst-form{background:#161616}#md-asst-form{border-top-color:#2a2a2a}#md-asst-input{background:#1e1e1e;color:#f5f5f5;border-color:#333}#md-asst-chips button{background:#2a2a2a}}',
    '@media (max-width:480px){#md-asst-panel{inset-inline:12px;width:auto;bottom:80px}#md-asst-btn{bottom:14px;inset-inline-start:14px;padding:12px 17px}}'
  ].join('');

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var btn = document.createElement('button');
  btn.id = 'md-asst-btn';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'افتح مساعد Manasa Digital');
  btn.innerHTML = '<span aria-hidden="true">💬</span> اسأل المساعد';

  var panel = document.createElement('section');
  panel.id = 'md-asst-panel';
  panel.setAttribute('dir', 'rtl');
  panel.setAttribute('aria-label', 'مساعد Manasa Digital الذكي');
  panel.innerHTML =
    '<div id="md-asst-head"><div><b>مساعد Manasa Digital</b><small>بيرد عليك وبيوجهك للخدمة المناسبة</small></div>' +
    '<button id="md-asst-close" type="button" aria-label="إغلاق">×</button></div>' +
    '<div id="md-asst-msgs" aria-live="polite"></div>' +
    '<div id="md-asst-chips"></div>' +
    '<form id="md-asst-form"><input id="md-asst-input" type="text" maxlength="1000" placeholder="اكتب سؤالك هون…" autocomplete="off">' +
    '<button id="md-asst-send" type="submit">إرسال</button></form>';

  document.body.appendChild(btn);
  document.body.appendChild(panel);

  var msgs = panel.querySelector('#md-asst-msgs');
  var chips = panel.querySelector('#md-asst-chips');
  var form = panel.querySelector('#md-asst-form');
  var input = panel.querySelector('#md-asst-input');
  var send = panel.querySelector('#md-asst-send');
  var greeted = false;

  function addMsg(text, who, links) {
    var d = document.createElement('div');
    d.className = 'md-asst-msg ' + (who === 'user' ? 'md-asst-user' : 'md-asst-bot');
    d.textContent = text;
    if (links && links.length) {
      var wrap = document.createElement('div');
      wrap.className = 'md-asst-links';
      links.forEach(function (l) {
        if (!l || !l.url) return;
        var a = document.createElement('a');
        a.href = l.url;
        a.textContent = l.label || l.url;
        wrap.appendChild(a);
      });
      d.appendChild(wrap);
    }
    msgs.appendChild(d);
    msgs.scrollTop = msgs.scrollHeight;
    return d;
  }

  var quick = [
    ['أنا معلم', 'أنا معلم وأريد تخفيف وقت التحضير والامتحانات'],
    ['عندي شركة', 'عندي شركة وأريد أتمتة عملية متكررة'],
    ['صاحب معهد', 'أنا صاحب معهد وأريد تطوير مهارات المعلمين'],
    ['صانع محتوى', 'أنا صانع محتوى وأريد إنتاجاً أسرع'],
    ['رائد أعمال', 'عندي مشروع وأريد بناء منتج رقمي'],
    ['شو الخدمات؟', 'شو الخدمات اللي بتقدموها؟']
  ];
  quick.forEach(function (q) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = q[0];
    b.addEventListener('click', function () { ask(q[1]); });
    chips.appendChild(b);
  });

  function ask(text) {
    text = String(text || '').trim();
    if (!text || send.disabled) return;
    addMsg(text, 'user');
    input.value = '';
    send.disabled = true;
    var typing = addMsg('عم يكتب…', 'bot');
    fetch('/api/assistant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text })
    }).then(function (r) { return r.json(); }).then(function (data) {
      typing.remove();
      addMsg(data.text || 'صار عطل مؤقت، جرّب مرة ثانية أو تواصل معنا من صفحة التواصل.', 'bot', data.links);
    }).catch(function () {
      typing.remove();
      addMsg('تعذر الاتصال بالمساعد حالياً. جرّب بعد قليل، أو تواصل معنا من صفحة التواصل.', 'bot',
        [{ label: 'صفحة التواصل', url: 'https://www.manasadigital.com/contact' }]);
    }).finally(function () {
      send.disabled = false;
      input.focus();
    });
  }

  btn.addEventListener('click', function () {
    panel.classList.toggle('open');
    if (panel.classList.contains('open')) {
      if (!greeted) {
        greeted = true;
        addMsg('أهلاً بك في Manasa Digital 👋 أنا مساعد نواف البوسطة الذكي. قلّي مين أنت وشو تحتاج، وبوجهك للخدمة أو الكورس أو الدليل المناسب.', 'bot');
      }
      input.focus();
    }
  });
  panel.querySelector('#md-asst-close').addEventListener('click', function () {
    panel.classList.remove('open');
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    ask(input.value);
  });
})();
