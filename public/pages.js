/* Content v4 pages + blog: count-up numbers, reading progress bar and "On this page" highlight. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* count-up: the final number is already in the HTML, so crawlers and no-JS visitors read the real value */
  var nums = [].slice.call(document.querySelectorAll('.pv-stats [data-to]'));
  if (nums.length && !reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; io.unobserve(e.target);
        var el = e.target, to = +el.getAttribute('data-to'), t0 = performance.now();
        if (!to) return;
        (function step(t) { var p = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); })(t0);
      });
    }, { threshold: .6 });
    nums.forEach(function (n) { io.observe(n); });
  }
  /* blog: reading progress + table of contents highlight */
  var art = document.querySelector('.bl-art');
  if (!art) return;
  var bar = document.createElement('div'); bar.className = 'bl-prog'; bar.setAttribute('aria-hidden', 'true'); bar.innerHTML = '<i></i>';
  document.body.appendChild(bar);
  var links = [].slice.call(document.querySelectorAll('.bl-toc a')), heads = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  var raf = 0;
  function tick() {
    raf = 0;
    var r = art.getBoundingClientRect(), vh = window.innerHeight;
    var p = Math.min(1, Math.max(0, (vh * .35 - r.top) / (r.height - vh * .35)));
    bar.firstChild.style.transform = 'scaleX(' + p + ')';
    var cur = 0; heads.forEach(function (h, i) { if (h && h.getBoundingClientRect().top < 140) cur = i; });
    links.forEach(function (a, i) { a.classList.toggle('on', i === cur); });
  }
  window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
  tick();
})();

/* Blog v2: topic filter, copy link, reading ring */
(function () {
  var bar = document.querySelector('.bx-bar');
  if (bar) {
    var items = [].slice.call(document.querySelectorAll('.bx-feat, .bx-grid .bx-card')), none = document.querySelector('.bx-none');
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('.bx-f'); if (!b) return;
      [].forEach.call(bar.querySelectorAll('.bx-f'), function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      var f = b.getAttribute('data-f'), shown = 0;
      items.forEach(function (it) { var ok = f === 'all' || it.getAttribute('data-t') === f; it.classList.toggle('bx-hide', !ok); if (ok) shown++; });
      if (none) none.hidden = shown > 0;
    });
  }
  [].forEach.call(document.querySelectorAll('[data-copy]'), function (b) {
    b.addEventListener('click', function () {
      var done = function () { b.classList.add('done'); setTimeout(function () { b.classList.remove('done'); }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(b.getAttribute('data-copy')).then(done, done); else done();
    });
  });
  var ring = document.querySelector('.ba-ring .p'), art = document.querySelector('.bl-art');
  if (ring && art) {
    var r = 0;
    window.addEventListener('scroll', function () {
      if (r) return; r = requestAnimationFrame(function () {
        r = 0; var b = art.getBoundingClientRect(), vh = innerHeight;
        var p = Math.min(1, Math.max(0, (vh * .35 - b.top) / (b.height - vh * .35)));
        ring.style.strokeDashoffset = String(100 - p * 100);
      });
    }, { passive: true });
  }
})();
