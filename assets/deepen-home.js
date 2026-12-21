/* Manasa deepen-home (أصلها deepen-2026) — مبدّل لغة الجديد + إخفاء CTA اللاصق عند النموذج */
(function () {
  'use strict';
  document.querySelectorAll('.dp-sec').forEach(function (sec) {
    var btns = sec.querySelectorAll('.dp-lang button');
    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var lang = btn.getAttribute('data-lang');
        btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        sec.querySelectorAll('[data-dp-lang]').forEach(function (el) {
          el.hidden = el.getAttribute('data-dp-lang') !== lang;
        });
      });
    });
  });
  var bar = document.querySelector('.dp-sticky');
  var target = bar && document.querySelector(bar.getAttribute('data-watch'));
  if (bar && target && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      bar.classList.toggle('dp-hide', entries[0].isIntersecting);
    }, { threshold: 0.08 }).observe(target);
  }
})();
