/* after a successful submit every form goes to /thank-you */
function tyGo(f, b, x) { var n = String((b && b.name) || '').trim().split(/\s+/)[0]; location.href = '/thank-you?f=' + f + '&n=' + encodeURIComponent(n) + (b && b.email ? '&m=1' : '') + (x || ''); }
/* Contact page: office tabs + map, form submit to /api/contact, progress bar, 150+ count-up. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- office tabs ---------- */
  var MAPS = {
    india: 'https://www.google.com/maps?q=56-C+Bharathi+Park+2nd+Cross+Road,+Saibaba+Colony,+Coimbatore,+Tamil+Nadu+641011&z=16&output=embed'
  };
  var tabs = [].slice.call(document.querySelectorAll('.oft button')), pill = $('oftPill');
  function place() {
    var b = document.querySelector('.oft button[aria-selected="true"]');
    if (!b || !pill) return;
    pill.style.width = b.offsetWidth + 'px';
    pill.style.transform = 'translateX(' + b.offsetLeft + 'px)';
  }
  function pick(o) {
    tabs.forEach(function (t) { t.setAttribute('aria-selected', String(t.dataset.o === o)); });
    if (MAPS[o] && $('cMap')) $('cMap').src = MAPS[o];
    place();
  }
  tabs.forEach(function (t) { t.addEventListener('click', function () { pick(t.dataset.o); }); });
  window.addEventListener('resize', place);
  place();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);

  /* ---------- form ---------- */
  var form = $('contactForm'), msg = $('cmsg'), bar = $('cprog'), ok = $('csuccess'), btn = form.querySelector('.msubmit');
  var req = ['name', 'email', 'phone'];
  function progress() {
    var n = req.filter(function (k) { var el = form.elements[k]; return el.value.trim() && el.checkValidity(); }).length;
    bar.style.transform = 'scaleX(' + (n / req.length) + ')';
  }
  form.addEventListener('input', progress);
  progress();
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    msg.className = 'mmsg';
    var bad = [].slice.call(form.elements).find(function (el) { return el.name && el.willValidate && !el.checkValidity(); });
    if (bad) { msg.className = 'mmsg err'; msg.textContent = bad.validationMessage || 'Please check the highlighted field.'; bad.focus(); return; }
    var body = {};
    new FormData(form).forEach(function (v, k) { v = String(v).trim(); if (v && k !== 'mt') body[k] = v; });
    btn.disabled = true;
    msg.textContent = 'Sending…';
    fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error([].concat(d.message).join(', ')); return d; }); })
      .then(function () {
        tyGo(body.fixFirst || body.machineCount ? 'pilot' : 'contact', body);
      })
      .catch(function (err) { msg.className = 'mmsg err'; msg.textContent = err.message; })
      .then(function () { btn.disabled = false; });
  });
  $('cother').addEventListener('click', function () { ok.hidden = true; ok.classList.remove('show'); form.hidden = false; });

  /* ---------- count-up ---------- */
  var cnt = document.querySelector('[data-count]');
  if (cnt) {
    var run = function () {
      var to = +cnt.dataset.count;
      if (reduce) { cnt.textContent = to; return; }
      var t0 = performance.now();
      (function step(t) {
        var p = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - p, 3);
        cnt.textContent = Math.round(to * e);
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { run(); io.disconnect(); } }, { threshold: 0.6 });
      io.observe(cnt);
    } else run();
  }
})();

/* Prefill from the machine check (/machine-check -> /contact?machines=...): machine types and a starter message. */
(function () {
  try {
    var m = new URLSearchParams(location.search).get('machines'); if (!m) return;
    m = m.slice(0, 300);
    var t = document.querySelector('[name="machineTypes"]'), msg = document.querySelector('[name="message"]'), n = document.querySelector('[name="machineCount"]');
    if (t && !t.value && t.type !== 'hidden') t.value = m.slice(0, 200);
    if (msg && !msg.value) msg.value = 'I checked my machines on your site and would like a Pilot PoV. Machines: ' + m + '.';
    var count = m.split(';').length;
    var nv = count <= 4 ? '1-4' : count <= 20 ? '5-20' : '21-50'; var nr = document.querySelector('input[name="machineCount"][value="' + nv + '"]'); if (nr) nr.checked = true;
  } catch (e) {}
})();

/* machine-type chips (pick any) are joined into the machineTypes field the server already accepts */
(function () {
  var f = document.getElementById('contactForm'); if (!f) return;
  var hid = f.querySelector('input[name="machineTypes"]'), boxes = f.querySelectorAll('input[name="mt"]');
  function sync() { hid.value = [].filter.call(boxes, function (b) { return b.checked; }).map(function (b) { return b.value; }).join(', '); }
  [].forEach.call(boxes, function (b) { b.addEventListener('change', sync); });
  f.addEventListener('submit', sync, true);
  /* prefill from the machine check: tick the matching chips */
  try { var m = new URLSearchParams(location.search).get('machines'); if (m) [].forEach.call(boxes, function (b) { var k = b.value.split(' ')[0].toLowerCase(); if (m.toLowerCase().indexOf(k) >= 0) b.checked = true; }); sync(); } catch (e) {}
})();
