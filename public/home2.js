/* Home: count-up numbers and the auto-rotating testimonial stage. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- count-up ---------- */
  var nums = [].slice.call(document.querySelectorAll('[data-count]'));
  function run(el) {
    var to = +el.dataset.count;
    if (reduce) { el.textContent = to; return; }
    var t0 = performance.now();
    (function step(t) {
      var p = Math.min(1, (t - t0) / 1400);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { io.observe(n); });
  } else nums.forEach(run);

  /* ---------- testimonials ---------- */
  var stage = document.getElementById('ts');
  if (!stage) return;
  var qs = [].slice.call(stage.querySelectorAll('.tq')), tabs = [].slice.call(stage.querySelectorAll('.tb'));
  var cur = 0, timer = 0, visible = false;
  function show(i) {
    cur = (i + qs.length) % qs.length;
    qs.forEach(function (q, k) { q.classList.toggle('on', k === cur); });
    tabs.forEach(function (t, k) {
      var on = k === cur;
      if (on && !t.classList.contains('on')) { t.classList.remove('on'); void t.offsetWidth; }
      t.classList.toggle('on', on);
      t.setAttribute('aria-selected', String(on));
    });
  }
  function arm() {
    clearTimeout(timer);
    if (reduce || !visible || stage.classList.contains('paused')) return;
    timer = setTimeout(function () { show(cur + 1); arm(); }, 7000);
  }
  tabs.forEach(function (t, i) { t.addEventListener('click', function () { show(i); arm(); }); });
  stage.addEventListener('mouseenter', function () { stage.classList.add('paused'); clearTimeout(timer); });
  stage.addEventListener('mouseleave', function () { stage.classList.remove('paused'); show(cur); arm(); });
  stage.addEventListener('focusin', function () { stage.classList.add('paused'); clearTimeout(timer); });
  stage.addEventListener('focusout', function () { stage.classList.remove('paused'); arm(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) { show(cur); arm(); } else clearTimeout(timer); }, { threshold: 0.3 }).observe(stage);
  } else { visible = true; arm(); }
})();
