/* Manasa Digital — Deep-B interactions (preview only, 2026-12-21)
   Additive: services filter/search, demo-panel tabs, animated bars/counters,
   workshop phase picker, scroll reveal. No network, no tracking. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- scroll reveal + bar/counter animation ---------- */
  function animateBars(scope) {
    scope.querySelectorAll('.db-bar i[data-w]').forEach(function (bar) {
      bar.style.width = bar.getAttribute('data-w') + '%';
    });
  }
  function animateCounters(scope) {
    scope.querySelectorAll('[data-db-count-to]').forEach(function (el) {
      if (el.dataset.dbDone) return;
      el.dataset.dbDone = '1';
      var target = parseFloat(el.getAttribute('data-db-count-to'));
      var suffix = el.getAttribute('data-db-suffix') || '';
      if (reduce || isNaN(target)) { el.textContent = target + suffix; return; }
      var start = null, dur = 900;
      function tick(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('db-in');
      animateBars(e.target);
      animateCounters(e.target);
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 }) : null;
  document.querySelectorAll('.db-reveal,.db-panel,.db-trackbar').forEach(function (el) {
    if (io) io.observe(el);
    else { el.classList.add('db-in'); animateBars(el); animateCounters(el); }
  });

  /* ---------- demo panel tabs ---------- */
  document.querySelectorAll('[data-db-tabs]').forEach(function (root) {
    var tabs = root.querySelectorAll('.db-tab');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) { t.setAttribute('aria-selected', t === tab ? 'true' : 'false'); });
        root.querySelectorAll('.db-tabpanel').forEach(function (panel) {
          var show = panel.id === tab.getAttribute('aria-controls');
          panel.hidden = !show;
          if (show) { animateBars(panel); animateCounters(panel); }
        });
      });
    });
  });

  /* ---------- workshop phase picker (programs) ---------- */
  document.querySelectorAll('[data-db-phases]').forEach(function (root) {
    var detail = root.querySelector('.db-phase-detail');
    var phases = root.querySelectorAll('.db-phase');
    phases.forEach(function (phase) {
      phase.addEventListener('click', function () {
        phases.forEach(function (p) { p.setAttribute('aria-pressed', p === phase ? 'true' : 'false'); });
        if (detail) {
          detail.innerHTML = '<b>' + phase.getAttribute('data-db-title') + '</b><p>' +
            phase.getAttribute('data-db-detail') + '</p>';
        }
      });
    });
  });

  /* ---------- services index: group cards + filter + search ---------- */
  var groupsHost = document.getElementById('groups');
  var filterbar = document.querySelector('[data-db-filterbar]');
  if (groupsHost && filterbar) {
    var DESCS = {
      'التدريب': 'من كورس المعلمين إلى تدريب فرق الشركات والمعاهد — تطبيق عملي على مهام حقيقية، لا محاضرات نظرية.',
      'الأتمتة': 'أتمتة العمليات المتكررة في خدمة العملاء والمبيعات والتسويق والتقارير، بحدود بشرية واضحة.',
      'وكلاء الذكاء الاصطناعي': 'وكلاء متخصصون لمهمة محددة داخل نشاطك، ببياناتك وقواعدك.',
      'تطوير الأنظمة والربط': 'أنظمة أعمال وربط بين أدواتك الحالية بدل العمل اليدوي المتكرر.',
      'الاستشارات والدعم': 'تشخيص قبل البناء، وحل متكامل يجمع البناء والتدريب والقياس، ودعم بعد التسليم.'
    };
    /* Wrap each generated <h2> + card grid into a filterable group section.
       Original names, links and card text are untouched. */
    var heads = Array.prototype.slice.call(groupsHost.querySelectorAll(':scope > h2'));
    heads.forEach(function (h2) {
      var grid = h2.nextElementSibling;
      var name = h2.textContent.trim();
      var section = document.createElement('section');
      section.className = 'db-group';
      section.setAttribute('data-db-group', name);
      var head = document.createElement('div');
      head.className = 'db-group-head';
      var badge = document.createElement('span');
      badge.className = 'db-group-badge';
      var cards = grid ? grid.querySelectorAll('.card') : [];
      badge.textContent = cards.length + (cards.length === 1 ? ' خدمة' : ' خدمات');
      groupsHost.insertBefore(section, h2);
      head.appendChild(h2);
      head.appendChild(badge);
      section.appendChild(head);
      if (DESCS[name]) {
        var desc = document.createElement('p');
        desc.className = 'db-group-desc';
        desc.textContent = DESCS[name];
        section.appendChild(desc);
      }
      if (grid) section.appendChild(grid);
      cards.forEach(function (card) {
        var t = card.querySelector('h3');
        card.setAttribute('data-db-name', t ? t.textContent.trim() : '');
      });
    });

    var countEl = filterbar.querySelector('[data-db-count]');
    var searchInput = filterbar.querySelector('[data-db-search]');
    var chips = filterbar.querySelectorAll('[data-db-filter]');
    var emptyEl = document.createElement('div');
    emptyEl.className = 'db-empty';
    emptyEl.hidden = true;
    emptyEl.textContent = 'لا توجد خدمة مطابقة — جرّب كلمة أخرى أو اطلب تشخيصاً من الأسفل.';
    groupsHost.appendChild(emptyEl);
    var activeFilter = 'الكل';

    function applyFilter() {
      var q = searchInput ? searchInput.value.trim() : '';
      var visible = 0;
      groupsHost.querySelectorAll('.db-group').forEach(function (group) {
        var groupMatch = activeFilter === 'الكل' || group.getAttribute('data-db-group') === activeFilter;
        var groupVisible = 0;
        group.querySelectorAll('.card').forEach(function (card) {
          var textMatch = !q || (card.getAttribute('data-db-name') || '').indexOf(q) !== -1;
          var show = groupMatch && textMatch;
          card.classList.toggle('db-card-hide', !show);
          if (show) groupVisible++;
        });
        group.classList.toggle('db-hide', groupVisible === 0);
        visible += groupVisible;
      });
      emptyEl.hidden = visible !== 0;
      if (countEl) countEl.textContent = 'عرض ' + visible + ' من 17 خدمة';
    }
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        activeFilter = chip.getAttribute('data-db-filter');
        chips.forEach(function (c) { c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
        applyFilter();
      });
    });
    if (searchInput) searchInput.addEventListener('input', applyFilter);
    applyFilter();
  }
})();
