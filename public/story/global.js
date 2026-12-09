/* Yantra24x7 story system: the global layer for every page.
   - page transition: graphite wipe with a status pill Idle -> Running (600 ms max, none for reduced motion)
   - header: "LIVE · [n] machines connected" pill (set window.YANTRA_LIVE_COUNT, or data-live-count, from the platform)
   - mega menu: a one-line story hook + hour on every item, and a mini status preview on hover
   - footer: "It's [local time] on a shop floor somewhere." with a mini clock
   - phones: sticky bar with Book · WhatsApp · Call
   Load after megamenu.js (defer).                                                                        */
(function (w, d) {
  'use strict';
  var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WA = 'https://wa.me/919500910403', TEL = 'tel:+919500910403';
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- page transitions ---------- */
  var wipe = d.querySelector('.sg-wipe');
  if (!wipe) {
    wipe = d.createElement('div'); wipe.className = 'sg-wipe done'; wipe.setAttribute('aria-hidden', 'true');
    wipe.innerHTML = '<span class="sg-wipe-pill"><i></i><b class="a">Idle</b><b class="b">Running</b></span>';
    d.body.appendChild(wipe);
  }
  w.addEventListener('pageshow', function () { wipe.classList.remove('leave'); });
  if (!reduce) d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target && a.target !== '_self') return;
    if (a.hasAttribute('download') || a.origin !== location.origin) return;
    if (a.pathname === location.pathname && a.hash) return;           /* in-page anchor */
    if (/^(mailto|tel|https?:\/\/wa\.me)/.test(a.getAttribute('href'))) return;
    e.preventDefault(); wipe.classList.remove('done'); wipe.classList.add('leave');
    setTimeout(function () { location.href = a.href; }, 280);
  });

  /* ---------- header live pill ---------- */
  var right = d.querySelector('.yh-right');
  if (right && !d.querySelector('.sg-live')) {
    var n = w.YANTRA_LIVE_COUNT;
    right.insertAdjacentHTML('afterbegin', '<a class="sg-live" href="/products#p-production" title="Placeholder until the live platform count is connected">' +
      '<i aria-hidden="true"></i><span>LIVE</span><b data-live-count>' + (n ? Number(n).toLocaleString('en-IN') : '[n]') + '</b><span class="sg-live-w">machines connected</span></a>');
  }

  /* ---------- mega menu story hooks ---------- */
  var HOOK = {
    'Operator': '06:00', 'Supervisor': '10:42', 'Maintenance': '03:07', 'Production Manager': '12:00', 'Quality Engineer': '14:15',
    'Plant Head': '07:00', 'Management': '07:00', 'Aerospace': '14:15', 'Auto Components': '10:00', 'Precision Engineering': '14:15',
    'Defense': '14:15', 'Medical Devices': '09:00', 'Pumps & Valves': '14:15', 'Energy': '19:00', 'Roto & Injection Molding': '13:30',
    'Yantra24x7 AI': '03:07', 'Traceability': '14:15', 'Production Monitoring': '10:42', 'Machine Health': '02:40',
    'Digital Shop Floor': '06:00', 'Energy Management': '19:00', 'Tool Life': '11:20', 'Part Program': '08:05', 'ERP Connect': '22:00',
    'RotoSight': '13:30', 'PiatIQ': '13:30'
  };
  var STATUS = { '03:07': 'stopped', '02:40': 'idle', '10:42': 'idle', '14:15': 'stopped', '19:00': 'idle' };
  function hooks() {
    d.querySelectorAll('.ymm-grid a, .ymm-mp a').forEach(function (a) {
      var b = a.querySelector('b'), s = a.querySelector('small'); if (!b || !s || s.querySelector('.sg-hr')) return;
      var h = HOOK[b.textContent.trim()]; if (!h) return;
      a.setAttribute('data-hour', h);
      s.insertAdjacentHTML('beforeend', ' <em class="sg-hr">· ' + h + '</em>');
    });
    d.querySelectorAll('.ymm-pv').forEach(function (pv) {
      var stage = pv.querySelector('.ymm-stage'); if (!stage || stage.querySelector('.sg-mmprev')) return;
      stage.insertAdjacentHTML('beforeend', '<span class="sg-mmprev" aria-hidden="true"><b class="sg-mmprev-h">06:00</b><span class="sg-pill sg-pill-sm" data-status="running"><span class="sg-pill-t">Running</span></span></span>');
      var pr = stage.querySelector('.sg-mmprev'), hh = pr.querySelector('.sg-mmprev-h'), pill = pr.querySelector('.sg-pill'), tm;
      var grid = pv.closest('.ymm');
      grid.querySelectorAll('.ymm-grid a').forEach(function (a) {
        var go = function () {
          var h = a.getAttribute('data-hour'); if (!h) return;
          hh.textContent = h; clearTimeout(tm);
          var st = STATUS[h];
          pill.setAttribute('data-status', st || 'running'); pill.firstChild.textContent = st === 'stopped' ? 'Stopped' : st === 'idle' ? 'Idle' : 'Running';
          pr.classList.remove('play'); void pr.offsetWidth; pr.classList.add('play');
          if (st && !reduce) tm = setTimeout(function () { pill.setAttribute('data-status', 'running'); pill.firstChild.textContent = 'Running'; }, 1300);   /* Yantra sees it, it's fixed */
        };
        a.addEventListener('pointerenter', go); a.addEventListener('focus', go);
      });
    });
  }
  hooks();
  if (!d.querySelector('.ymm')) w.addEventListener('load', hooks);

  /* ---------- footer clock line ---------- */
  var bar = d.querySelector('.yf-bar');
  if (bar && !d.querySelector('.sg-foot')) {
    bar.insertAdjacentHTML('beforebegin', '<p class="sg-foot"><span class="sg-foot-c" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line class="h" x1="12" y1="12" x2="12" y2="7"/><line class="m" x1="12" y1="12" x2="12" y2="4"/></svg></span>' +
      '<span>It’s <time class="sg-foot-t"></time> on a shop floor somewhere. <b>Every machine. Every part. Every minute.</b></span></p>');
    var t = d.querySelector('.sg-foot-t'), c = d.querySelector('.sg-foot-c svg');
    (function tick() {
      var now = new Date(), H = now.getHours(), M = now.getMinutes();
      t.textContent = pad(H) + ':' + pad(M); t.setAttribute('datetime', pad(H) + ':' + pad(M));
      c.style.setProperty('--h', ((H % 12) * 30 + M / 2) + 'deg'); c.style.setProperty('--m', (M * 6) + 'deg');
      setTimeout(tick, (60 - now.getSeconds()) * 1000);
    })();
  }

  /* ---------- sticky mobile bar ---------- */
  if (!d.querySelector('.sg-mbar')) {
    d.body.insertAdjacentHTML('beforeend', '<nav class="sg-mbar" aria-label="Quick contact">' +
      '<a class="sg-mbar-book" href="/contact">Book a pilot</a>' +
      '<a href="' + WA + '" target="_blank" rel="noopener">WhatsApp</a>' +
      '<a href="' + TEL + '">Call</a></nav>');
    d.documentElement.classList.add('has-mbar');
  }
})(window, document);
