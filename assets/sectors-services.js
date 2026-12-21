/* Manasa Digital — sectors + services redo interactions (preview only).
   No network, no tracking. Everything degrades: content is static HTML. */
(function () {
  'use strict';

  /* Demo example buttons: expose pressed state, keep output announced. */
  var demoBtns = document.querySelectorAll('.demo-btn');
  demoBtns.forEach(function (btn) {
    btn.setAttribute('aria-pressed', 'false');
    btn.addEventListener('click', function () {
      demoBtns.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
    });
  });

  /* Request form: mark invalid fields + move focus to the first one.
     The original submit handler (endpoint, payload, messages) is untouched. */
  var form = document.getElementById('industry-form');
  if (form) {
    var mark = function (el, bad) { el.setAttribute('aria-invalid', bad ? 'true' : 'false'); };
    form.addEventListener('submit', function () {
      var firstBad = null;
      ['organization_name', 'contact_name', 'country'].forEach(function (name) {
        var el = form.elements[name];
        var bad = !el.value.trim();
        mark(el, bad);
        if (bad && !firstBad) firstBad = el;
      });
      var pref = form.elements.preferred_contact.value;
      var phone = form.elements.phone, email = form.elements.email;
      mark(phone, pref === 'whatsapp' && !phone.value.trim());
      mark(email, pref === 'email' && !email.value.trim());
      if (!firstBad && phone.getAttribute('aria-invalid') === 'true') firstBad = phone;
      if (!firstBad && email.getAttribute('aria-invalid') === 'true') firstBad = email;
      var consent = form.elements.consent;
      mark(consent, !consent.checked);
      if (!firstBad && !consent.checked) firstBad = consent;
      if (firstBad) firstBad.focus();
    });
    form.addEventListener('input', function (e) {
      if (e.target.getAttribute && e.target.getAttribute('aria-invalid') === 'true') mark(e.target, false);
    });
  }

  /* Sticky mobile CTA: same single action, hidden while the form is visible. */
  var sticky = document.querySelector('.sticky-cta');
  var request = document.getElementById('request');
  if (sticky && request && 'IntersectionObserver' in window) {
    document.body.classList.add('has-sticky-cta');
    var hero = document.querySelector('.ind-hero');
    var heroVisible = true, formVisible = false;
    var sync = function () { sticky.hidden = heroVisible || formVisible; };
    sticky.hidden = true;
    if (hero) new IntersectionObserver(function (e) { heroVisible = e[0].isIntersecting; sync(); }).observe(hero);
    else heroVisible = false;
    new IntersectionObserver(function (e) { formVisible = e[0].isIntersecting; sync(); },
      { rootMargin: '-80px 0px 0px 0px' }).observe(request);
  }

  /* Services index: filter chips + Arabic-normalised search + empty state.
     Cards are static HTML; this only shows/hides. */
  var filterbar = document.querySelector('[data-svc-filterbar]');
  if (filterbar) {
    var chips = Array.prototype.slice.call(filterbar.querySelectorAll('[data-svc-filter]'));
    var search = filterbar.querySelector('[data-svc-search]');
    var clearBtn = filterbar.querySelector('[data-svc-clear]');
    var countEl = filterbar.querySelector('[data-svc-count]');
    var groups = Array.prototype.slice.call(document.querySelectorAll('.svc-group'));
    var empty = document.querySelector('.svc-empty');
    var resetBtn = document.querySelector('[data-svc-reset]');
    var total = document.querySelectorAll('.svc-card').length;
    var active = 'الكل';

    function norm(s) {
      return (s || '')
        .replace(/[ً-ٰٟ]/g, '')
        .replace(/[إأآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
        .replace(/\s+/g, ' ').trim().toLowerCase();
    }
    function apply() {
      var q = norm(search ? search.value : '');
      var visible = 0;
      groups.forEach(function (group) {
        var groupMatch = active === 'الكل' || group.getAttribute('data-group') === active;
        var groupVisible = 0;
        group.querySelectorAll('.svc-card').forEach(function (card) {
          var hay = norm(card.getAttribute('data-search') || card.textContent);
          var show = groupMatch && (!q || hay.indexOf(q) !== -1);
          card.hidden = !show;
          if (show) groupVisible++;
        });
        group.hidden = groupVisible === 0;
        visible += groupVisible;
      });
      if (empty) empty.hidden = visible !== 0;
      if (clearBtn) clearBtn.hidden = !(search && search.value);
      if (countEl) {
        countEl.textContent = visible === total
          ? 'كل الخدمات: ' + total + ' خدمة في خمس مجموعات'
          : 'عرض ' + visible + ' من ' + total + ' خدمة';
      }
    }
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        active = chip.getAttribute('data-svc-filter');
        chips.forEach(function (c) { c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
        apply();
      });
    });
    if (search) search.addEventListener('input', apply);
    function reset() {
      active = 'الكل';
      if (search) search.value = '';
      chips.forEach(function (c) {
        c.setAttribute('aria-pressed', c.getAttribute('data-svc-filter') === 'الكل' ? 'true' : 'false');
      });
      apply();
      if (search) search.focus();
    }
    if (clearBtn) clearBtn.addEventListener('click', function () { search.value = ''; apply(); search.focus(); });
    if (resetBtn) resetBtn.addEventListener('click', reset);
    apply();
  }
})();
