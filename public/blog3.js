/* Blog home v3: search + topic tabs over the bento grid. "/" focuses the search box. */
(function () {
  var grid = document.querySelector('.bn-grid'); if (!grid) return;
  var q = document.getElementById('bhq'), bar = document.querySelector('.bn-sec .bx-bar'), none = document.querySelector('.bx-none');
  var cards = [].slice.call(grid.querySelectorAll('.bn-card[data-q]')), topic = 'all';
  function apply() {
    var term = (q && q.value || '').trim().toLowerCase(), shown = 0, filtering = term || topic !== 'all';
    grid.classList.toggle('filtering', !!filtering);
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
    q.addEventListener('input', function () { apply(); if (q.value && window.scrollY < 200) document.getElementById('guides').scrollIntoView({ behavior: 'smooth' }); });
    document.addEventListener('keydown', function (e) {
      var a = document.activeElement;
      if (e.key === '/' && a !== q && !/input|textarea|select/i.test(a.tagName)) { e.preventDefault(); q.focus(); }
    });
  }
})();
