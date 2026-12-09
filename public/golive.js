/* Home · go-live timeline: steps light up one by one when the section scrolls into view, then stay lit. */
(function () {
  'use strict';
  var list = document.querySelector('[data-gl]'); if (!list) return;
  var steps = list.querySelectorAll('.gl-st'), n = steps.length;
  function set(k) {
    list.style.setProperty('--p', n > 1 ? (Math.min(k, n - 1) / (n - 1)).toFixed(3) : 1);
    [].forEach.call(steps, function (s, i) { s.classList.toggle('on', i <= k); s.classList.toggle('now', i === k); });
  }
  if ((window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || !('IntersectionObserver' in window)) { set(n - 1); return; }
  set(-1);
  var io = new IntersectionObserver(function (es) {
    if (!es[0].isIntersecting) return; io.disconnect();
    var k = 0; set(0); var t = setInterval(function () { k++; set(k); if (k >= n - 1) clearInterval(t); }, 700);
  }, { threshold: .35 });
  io.observe(list);
})();
