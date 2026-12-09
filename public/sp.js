/* Products: problem -> fix picker. Each problem opens a 3-beat motion story (Today / With Yantra24x7 / You get) that plays by itself and loops while open.
   Click / hover / arrow keys pick a problem; on a wide screen the picker also steps through the problems until you touch it. */
(function () {
  var root = document.querySelector('[data-sp]'); if (!root) return;
  var items = [].slice.call(root.querySelectorAll('.sp-i')), btns = items.map(function (i) { return i.querySelector('.sp-b'); });
  var narrow = matchMedia('(max-width: 900px)'), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cur = 0, auto = !reduce, seen = false, timers = [], BEAT = 3400;
  var ms = items.map(function (i) { return i.querySelector('.ms'); });
  function beat(m, n) { m.classList.remove('b2', 'b3'); m.classList.add('b1'); if (n >= 2) m.classList.add('b2'); if (n >= 3) m.classList.add('b3'); }
  function clear() { timers.forEach(clearTimeout); timers = []; }
  function run(i, from) {
    clear(); var m = ms[i]; if (!m) return;
    if (reduce) { beat(m, 3); return; }
    from = from || 1; beat(m, from);
    for (var n = from + 1; n <= 3; n++) (function (n) { timers.push(setTimeout(function () { beat(m, n); }, (n - from) * BEAT)); })(n);
    timers.push(setTimeout(function () { run(i, 1); }, (4 - from) * BEAT + 600));
  }
  function set(i) { cur = i; items.forEach(function (it, k) { var on = k === i; it.classList.toggle('on', on); btns[k].setAttribute('aria-expanded', on ? 'true' : 'false'); }); if (seen) run(i, 1); else clear(); }
  function sync() { root.classList.toggle('auto', auto && seen && !narrow.matches); }
  function stop() { auto = false; sync(); }
  btns.forEach(function (b, i) {
    b.addEventListener('click', function () { stop(); if (narrow.matches && items[i].classList.contains('on')) { items[i].classList.remove('on'); b.setAttribute('aria-expanded', 'false'); clear(); } else set(i); });
    b.addEventListener('mouseenter', function () { if (!narrow.matches && matchMedia('(hover: hover)').matches && cur !== i) { stop(); set(i); } });
    b.addEventListener('focus', function () { if (!narrow.matches && cur !== i) { stop(); set(i); } });
    b.addEventListener('keydown', function (e) { var d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (d) { e.preventDefault(); btns[(i + d + btns.length) % btns.length].focus(); } });
    b.querySelector('.sp-pg').addEventListener('animationend', function () { if (root.classList.contains('auto')) set((cur + 1) % items.length); });
  });
  ms.forEach(function (m, i) { [].forEach.call(m.querySelectorAll('.ms-dots button'), function (d) { d.addEventListener('click', function () { stop(); run(i, +d.getAttribute('data-b')); }); }); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; sync(); if (seen) run(cur, 1); else clear(); }, { threshold: .3 }).observe(root); else { seen = true; sync(); run(cur, 1); }
  if (narrow.addEventListener) narrow.addEventListener('change', sync);
  root.addEventListener('pointerdown', stop);
})();
