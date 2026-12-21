/* Manasa Digital — blog search/filter for /blog + /en/blog (listing in lib/content-render.js).
   Works AR + EN from data attributes; syncs ?q= & ?cat= so a filtered
   view is shareable; announces result count via aria-live; no data leaves
   the page. Cards are real HTML, so the list works with JS off. */
(function () {
  var grid = document.getElementById('dpGrid');
  if (!grid) return;
  var isEn = document.documentElement.lang === 'en';
  var pills = Array.prototype.slice.call(document.querySelectorAll('.dp-pill'));
  var search = document.getElementById('dpSearch');
  var clearBtn = document.getElementById('dpClear');
  var empty = document.getElementById('dpEmpty');
  var emptyClear = document.getElementById('dpEmptyClear');
  var count = document.getElementById('dpCount');
  var cards = Array.prototype.slice.call(grid.querySelectorAll('.dp-card'));
  var active = 'all';

  function label(n) {
    if (isEn) return n === 1 ? '1 result' : n + ' results';
    return n === 0 ? 'لا نتائج' : n === 1 ? 'نتيجة واحدة' : n === 2 ? 'نتيجتان' : n + ' نتائج';
  }
  function syncUrl() {
    try {
      var u = new URL(window.location.href);
      var q = (search.value || '').trim();
      if (q) u.searchParams.set('q', q); else u.searchParams.delete('q');
      if (active !== 'all') u.searchParams.set('cat', active); else u.searchParams.delete('cat');
      window.history.replaceState(null, '', u);
    } catch (e) { /* file:// preview: filtering still works */ }
  }
  function apply() {
    var q = (search.value || '').trim().toLowerCase();
    var visible = 0;
    cards.forEach(function (c) {
      var matchType = active === 'all' || c.getAttribute('data-type') === active ||
                      (c.getAttribute('data-cat') || '').split(' ').indexOf(active) !== -1;
      var matchText = !q || (c.getAttribute('data-search') || '').indexOf(q) !== -1;
      var show = matchType && matchText;
      c.hidden = !show;
      if (show) visible++;
    });
    empty.hidden = visible > 0;
    count.textContent = label(visible);
    clearBtn.hidden = !(q || active !== 'all');
    syncUrl();
  }
  function setFilter(v) {
    active = v;
    pills.forEach(function (p) {
      var on = p.getAttribute('data-filter') === v;
      p.classList.toggle('active', on);
      p.setAttribute('aria-pressed', String(on));
    });
    apply();
  }
  function clearAll() { search.value = ''; setFilter('all'); search.focus(); }

  pills.forEach(function (p) {
    p.addEventListener('click', function () { setFilter(p.getAttribute('data-filter')); });
  });
  search.addEventListener('input', apply);
  search.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && search.value) { search.value = ''; apply(); }
  });
  clearBtn.addEventListener('click', clearAll);
  if (emptyClear) emptyClear.addEventListener('click', clearAll);

  // Restore shared state (?q= / ?cat=) on load.
  try {
    var params = new URLSearchParams(window.location.search);
    var cat = params.get('cat');
    if (params.get('q')) search.value = params.get('q');
    if (cat && pills.some(function (p) { return p.getAttribute('data-filter') === cat; })) {
      setFilter(cat);
    } else { apply(); }
  } catch (e) { apply(); }
})();
