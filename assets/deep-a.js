/* Manasa Digital — Deep visual layer A interactions (preview only).
   All demos run on clearly-labelled fictional data; nothing is sent anywhere. */
(function () {
  'use strict';

  /* Tabs: [data-da-tabs] buttons switch [data-da-panel] panels in same widget */
  document.querySelectorAll('[data-da-tabs]').forEach(function (root) {
    var tabs = root.querySelectorAll('.da-tab');
    var panels = root.querySelectorAll('[data-da-panel]');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) { t.setAttribute('aria-selected', t === tab ? 'true' : 'false'); });
        panels.forEach(function (p) { p.hidden = p.getAttribute('data-da-panel') !== tab.getAttribute('data-da-target'); });
      });
    });
  });

  /* Choice simulator: clicking a .da-choice fills the sibling .da-out */
  document.querySelectorAll('[data-da-sim]').forEach(function (root) {
    var out = root.querySelector('.da-out');
    if (!out) return;
    var route = out.querySelector('[data-da-out-route]');
    var title = out.querySelector('[data-da-out-title]');
    var body = out.querySelector('[data-da-out-body]');
    root.querySelectorAll('.da-choice').forEach(function (btn) {
      btn.addEventListener('click', function () {
        root.querySelectorAll('.da-choice').forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        if (route) route.textContent = btn.getAttribute('data-route') || '';
        if (title) title.textContent = btn.getAttribute('data-title') || '';
        if (body) body.textContent = btn.getAttribute('data-body') || '';
        out.hidden = false;
      });
    });
  });

  /* Priority scorer: selects with numeric values -> 0-100 score + label */
  document.querySelectorAll('[data-da-score]').forEach(function (root) {
    var fields = root.querySelectorAll('select[data-weight]');
    var num = root.querySelector('[data-da-score-num]');
    var bar = root.querySelector('[data-da-score-bar]');
    var label = root.querySelector('[data-da-score-label]');
    function update() {
      var total = 0, max = 0;
      fields.forEach(function (f) {
        var w = parseFloat(f.getAttribute('data-weight')) || 1;
        total += (parseFloat(f.value) || 0) * w;
        max += 10 * w;
      });
      var score = max ? Math.round((total / max) * 100) : 0;
      if (num) num.textContent = score;
      if (bar) bar.style.width = score + '%';
      if (label) {
        label.textContent = score >= 70
          ? 'أولوية عالية — يُسند للمختص مع ملخص مكتمل'
          : score >= 40
            ? 'أولوية متوسطة — استكمال الأسئلة الناقصة ثم الإسناد'
            : 'يحتاج تأهيلاً — أسئلة قصيرة قبل أي إسناد';
      }
    }
    fields.forEach(function (f) { f.addEventListener('change', update); });
    update();
  });
})();
