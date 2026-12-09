/* Blog home v5: search + topic tabs over the library grid. "/" focuses the search box. */
(function () {
  var grid = document.querySelector('.ag-grid.lib'); if (!grid) return;
  var q = document.getElementById('bhq'), bar = document.querySelector('#guides .bx-bar'), none = document.querySelector('#guides .bx-none');
  var cards = [].slice.call(grid.querySelectorAll('.ag-card:not(.ag-tool)')), topic = 'all';
  function apply() {
    var term = (q && q.value || '').trim().toLowerCase(), shown = 0;
    grid.classList.toggle('filtering', !!term || topic !== 'all');
    cards.forEach(function (c) {
      var ok = (topic === 'all' || c.getAttribute('data-t') === topic) && (!term || c.getAttribute('data-q').indexOf(term) > -1);
      c.classList.toggle('bx-hide', !ok); if (ok) shown++;
    });
    if (none) none.hidden = shown > 0;
  }
  if (bar) bar.addEventListener('click', function (e) {
    var b = e.target.closest('.bx-f'); if (!b) return; topic = b.getAttribute('data-f');
    [].forEach.call(bar.querySelectorAll('.bx-f'), function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
    apply();
  });
  if (q) {
    q.addEventListener('input', function () { apply(); if (q.value && window.scrollY < 300) document.getElementById('guides').scrollIntoView({ behavior: 'smooth' }); });
    document.addEventListener('keydown', function (e) {
      var a = document.activeElement;
      if (e.key === '/' && a !== q && !/input|textarea|select/i.test(a.tagName)) { e.preventDefault(); q.focus(); }
    });
  }
})();

/* cards rise in one after another as they scroll into view */
(function () {
  var cards = [].slice.call(document.querySelectorAll('.ag-card')); if (!cards.length) return;
  if (!('IntersectionObserver' in window) || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) { cards.forEach(function (c) { c.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (es) {
    var n = 0;
    es.forEach(function (e) { if (!e.isIntersecting) return; var c = e.target; io.unobserve(c); setTimeout(function () { c.classList.add('in'); }, (n++ % 3) * 110); });
  }, { threshold: .15, rootMargin: '0px 0px -40px 0px' });
  cards.forEach(function (c) { io.observe(c); });
})();

/* links from the guide sidebar: /resources?topic=oee or /resources?q=downtime */
(function () {
  if (!window.URLSearchParams) return;
  var P = new URLSearchParams(location.search), t = P.get('topic'), q = P.get('q'), box = document.getElementById('bhq'), g = document.getElementById('guides');
  if (t) { var b = document.querySelector('#guides .bx-f[data-f="' + t + '"]'); if (b) b.click(); }
  if (q && box) { box.value = q; box.dispatchEvent(new Event('input')); }
  if ((t || q) && g) setTimeout(function () { g.scrollIntoView(); }, 60);
})();
