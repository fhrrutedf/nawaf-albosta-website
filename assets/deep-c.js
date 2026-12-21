/* Manasa Digital — Deep-C interactions (preview only)
   Scope: works / about / contact / homs. Progressive enhancement only:
   every feature no-ops when its markup is absent, and no approved
   link, form field, or text is created, removed, or rewritten.
   Works filtering composes with the page's own tab script: this file
   loads after it, so its listeners run last and re-apply the search. */
(function () {
  'use strict';
  document.documentElement.classList.add('dc-js');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- scroll reveal ---- */
  var revealEls = document.querySelectorAll('.dc-reveal');
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('dc-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('dc-in'); });
  }

  /* ---- animated bars (distribution + proof); width comes from data-w ---- */
  function fillBars(scope) {
    scope.querySelectorAll('.dc-bar-fill[data-w]').forEach(function (bar) {
      bar.style.width = bar.getAttribute('data-w') + '%';
    });
  }
  document.querySelectorAll('.dc-panel, .dc-proof').forEach(function (panel) {
    if ('IntersectionObserver' in window && !reduced) {
      var bio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { fillBars(e.target); bio.unobserve(e.target); }
        });
      }, { threshold: 0.25 });
      bio.observe(panel);
    } else { fillBars(panel); }
  });

  /* ---- counters: animate to the documented figure, then stop ---- */
  document.querySelectorAll('[data-dc-count]').forEach(function (el) {
    var target = parseInt(el.getAttribute('data-dc-count'), 10);
    var prefix = el.getAttribute('data-dc-prefix') || '';
    if (!target || reduced || !('IntersectionObserver' in window)) {
      el.textContent = prefix + target; return;
    }
    el.textContent = prefix + '0';
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        cio.unobserve(el);
        var start = null, dur = 1100;
        function tick(ts) {
          if (!start) start = ts;
          var p = Math.min((ts - start) / dur, 1);
          el.textContent = prefix + Math.round(target * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.4 });
    cio.observe(el);
  });

  /* ================= works: search composed with category tabs ============ */
  var grid = document.getElementById('worksGrid');
  var search = document.getElementById('dcWorkSearch');
  if (grid && search) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.work-card'));
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.work-tabs button[data-filter]'));
    var countEl = document.getElementById('dcWorkCount');
    var emptyEl = document.getElementById('dcWorkEmpty');
    var distRows = Array.prototype.slice.call(document.querySelectorAll('.dc-dist-row[data-dc-filter]'));

    function norm(s) {
      return (s || '').toLowerCase()
        .replace(/[ً-ٰٟ]/g, '')
        .replace(/[إأآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
        .replace(/\s+/g, ' ').trim();
    }
    cards.forEach(function (c) { c.setAttribute('data-dc-text', norm(c.textContent)); });

    function activeFilter() {
      var t = tabs.filter(function (x) { return x.getAttribute('aria-pressed') === 'true'; })[0];
      return t ? t.getAttribute('data-filter') : 'all';
    }
    function apply(pop) {
      var f = activeFilter(), q = norm(search.value), shown = 0;
      cards.forEach(function (c) {
        var ok = (f === 'all' || c.getAttribute('data-cat') === f) &&
                 (!q || c.getAttribute('data-dc-text').indexOf(q) !== -1);
        c.hidden = !ok;
        if (ok) {
          shown++;
          if (pop && !reduced) {
            c.classList.remove('dc-pop'); void c.offsetWidth; c.classList.add('dc-pop');
          }
        }
      });
      if (countEl) countEl.innerHTML = 'المعروض الآن: <b>' + shown + '</b> من ' + cards.length;
      if (emptyEl) emptyEl.hidden = shown !== 0;
      distRows.forEach(function (r) {
        r.setAttribute('aria-pressed', r.getAttribute('data-dc-filter') === f ? 'true' : 'false');
      });
    }
    search.addEventListener('input', function () { apply(false); });
    /* registered after the page's own tab handler -> runs after it */
    tabs.forEach(function (t) { t.addEventListener('click', function () { apply(true); }); });
    distRows.forEach(function (row) {
      row.addEventListener('click', function () {
        var tab = tabs.filter(function (t) {
          return t.getAttribute('data-filter') === row.getAttribute('data-dc-filter');
        })[0];
        if (tab) tab.click();
        var bar = document.querySelector('.dc-filterbar');
        if (bar) bar.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      });
    });
    var reset = document.getElementById('dcWorkReset');
    if (reset) reset.addEventListener('click', function () {
      search.value = '';
      var all = tabs.filter(function (t) { return t.getAttribute('data-filter') === 'all'; })[0];
      if (all) all.click(); else apply(true);
      search.focus();
    });
    document.addEventListener('keydown', function (e) {
      var tag = (document.activeElement || {}).tagName;
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        e.preventDefault(); search.focus();
      }
    });
    apply(false);
  }

  /* ================= about: timeline filter ================================ */
  var tlTools = document.querySelector('.dc-tl-tools');
  if (tlTools) {
    var chips = Array.prototype.slice.call(tlTools.querySelectorAll('.dc-chip[data-dc-kind]'));
    var items = Array.prototype.slice.call(document.querySelectorAll('.timeline li[data-dc-kind]'));
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        chips.forEach(function (c) { c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
        var k = chip.getAttribute('data-dc-kind');
        items.forEach(function (li) {
          li.classList.toggle('dc-hide', !(k === 'all' || li.getAttribute('data-dc-kind') === k));
        });
      });
    });
  }

  /* ================= contact: topic picker + preview + progress ============ */
  var form = document.getElementById('contactForm');
  var topicSelect = document.getElementById('cTopic');
  if (form && topicSelect) {
    var topicBtns = Array.prototype.slice.call(document.querySelectorAll('.dc-topic[data-dc-topic]'));
    var pvTopic = document.getElementById('dcPvTopic');
    var pvName = document.getElementById('dcPvName');
    var pvNotes = document.getElementById('dcPvNotes');
    var nameInput = document.getElementById('cName');
    var phoneInput = document.getElementById('cPhone');
    var notesInput = document.getElementById('cNotes');
    var barFill = document.getElementById('dcFormBar');
    var barLabel = document.getElementById('dcFormBarLabel');
    var charCount = document.getElementById('dcCharCount');
    var topicTouched = false;

    function syncTopics() {
      topicBtns.forEach(function (b) {
        b.setAttribute('aria-pressed',
          topicTouched && b.getAttribute('data-dc-topic') === topicSelect.value ? 'true' : 'false');
      });
    }
    function refresh() {
      if (pvTopic) pvTopic.textContent = topicSelect.options[topicSelect.selectedIndex].text;
      if (pvName) pvName.textContent = (nameInput && nameInput.value.trim()) || '—';
      if (pvNotes) {
        var n = notesInput ? notesInput.value.trim() : '';
        pvNotes.textContent = n ? (n.length > 90 ? n.slice(0, 90) + '…' : n) : '—';
      }
      if (charCount && notesInput) {
        charCount.textContent = notesInput.value.length + ' / ' + (notesInput.maxLength || 1000) + ' حرف';
      }
      var done = 0, total = 4;
      if (topicTouched) done++;
      if (nameInput && nameInput.value.trim().length >= 2) done++;
      if (phoneInput && phoneInput.value.trim().length >= 6) done++;
      if (notesInput && notesInput.value.trim().length >= 3) done++;
      if (barFill) barFill.style.width = Math.round(done / total * 100) + '%';
      if (barLabel) barLabel.textContent = done === total
        ? 'النموذج مكتمل — يمكنك الإرسال.'
        : 'اكتمال النموذج: ' + done + ' من ' + total + ' خطوات.';
      syncTopics();
    }
    topicBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        topicSelect.value = b.getAttribute('data-dc-topic');
        topicTouched = true;
        topicSelect.dispatchEvent(new Event('change', { bubbles: true }));
        refresh();
        form.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      });
    });
    topicSelect.addEventListener('change', function () { topicTouched = true; refresh(); });
    [nameInput, phoneInput, notesInput].forEach(function (input) {
      if (input) input.addEventListener('input', refresh);
    });
    refresh();
  }
})();
