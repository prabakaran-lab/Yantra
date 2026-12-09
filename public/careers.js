/* after a successful submit every form goes to /thank-you */
function tyGo(f, b, x) { var n = String((b && b.name) || '').trim().split(/\s+/)[0]; location.href = '/thank-you?f=' + f + '&n=' + encodeURIComponent(n) + (b && b.email ? '&m=1' : '') + (x || ''); }
/* Careers: role panels (read more), Apply buttons that preselect the role, application form, count-up. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- role panels ---------- */
  [].forEach.call(document.querySelectorAll('.rl'), function (rl) {
    var t = rl.querySelector('.rl-toggle'), label = t.querySelector('span');
    t.addEventListener('click', function () {
      var open = rl.classList.toggle('open');
      t.setAttribute('aria-expanded', String(open));
      label.textContent = open ? 'Show less' : 'Read more';
    });
  });

  /* ---------- form ---------- */
  var form = $('careerForm'), msg = $('kmsg'), bar = $('kprog'), ok = $('ksuccess'), btn = form.querySelector('.msubmit');
  var sel = form.elements.role;
  var req = ['name', 'email', 'phone', 'role'];
  function progress() {
    var n = req.filter(function (k) { var el = form.elements[k]; return el.value.trim() && el.checkValidity(); }).length;
    if (form.elements.link.value.trim()) n += 0.5;
    bar.style.transform = 'scaleX(' + Math.min(1, n / 4.5) + ')';
  }
  form.addEventListener('input', progress);
  progress();

  [].forEach.call(document.querySelectorAll('.rl-apply'), function (b) {
    b.addEventListener('click', function () {
      var v = b.dataset.role;
      [].forEach.call(sel.options, function (o) { if (o.text === v) sel.value = o.value || o.text; });
      progress();
      var target = $('apply');
      // the shared header script handles in-page anchors; use it through a real link click
      var a = document.createElement('a'); a.href = '#apply'; a.style.display = 'none'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { var f = form.elements.name; if (f && !form.hidden) f.focus({ preventScroll: true }); }, 900);
      if (ok && !ok.hidden) { ok.hidden = true; form.hidden = false; }
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    msg.className = 'mmsg';
    var bad = [].slice.call(form.elements).find(function (el) { return el.name && el.willValidate && !el.checkValidity(); });
    if (bad) { msg.className = 'mmsg err'; msg.textContent = bad.validationMessage || 'Please check the highlighted field.'; bad.focus(); return; }
    var body = {};
    new FormData(form).forEach(function (v, k) { v = String(v).trim(); if (v) body[k] = v; });
    btn.disabled = true; msg.textContent = 'Sending…';
    fetch('/api/careers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error([].concat(d.message).join(', ')); return d; }); })
      .then(function () { tyGo('careers', body); })
      .catch(function (err) { msg.className = 'mmsg err'; msg.textContent = err.message; })
      .then(function () { btn.disabled = false; });
  });
  $('kother').addEventListener('click', function () { ok.hidden = true; ok.classList.remove('show'); form.hidden = false; });

  /* ---------- count-up ---------- */
  var cnt = document.querySelector('[data-count]');
  if (cnt) {
    var run = function () {
      var to = +cnt.dataset.count;
      if (reduce) { cnt.textContent = to; return; }
      var t0 = performance.now();
      (function step(t) { var p = Math.min(1, (t - t0) / 900); cnt.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); })(t0);
    };
    if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { run(); io.disconnect(); } }, { threshold: 0.6 }); io.observe(cnt); } else run();
  }
})();
