/* Solution page, "Three promises": three live panels instead of illustrations.
   1) floor scan finds the hidden machines   2) every machine connects, legacy included   3) a gate check blocks the bad part.
   All numbers are sample data. Runs only while on screen; still frame under reduced motion. */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function h(tag, cls, p, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (p) p.appendChild(e); return e; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function shell(host, n, title) {
    host.innerHTML = '';
    host.classList.add('lw', 'pm');
    h('div', 'lw-hd', host, '<i class="lw-led"></i><span class="lw-t">' + title + '</span><span class="pm-n">' + n + '</span>');
    var body = h('div', 'lw-body pm-body', host), ft = h('div', 'lw-ft', host);
    return { body: body, ft: ft };
  }
  function kpi(cls, label, val) { return '<span class="lw-k ' + cls + '"><small>' + label + '</small><b>' + val + '</b></span>'; }
  function set(el, html) { if (el.__h !== html) { el.innerHTML = html; el.__h = html; } }

  /* ---------- 1. find the machines nobody sees ---------- */
  function scan(host) {
    var sh = shell(host, '01', 'Floor scan');
    var names = ['CNC 01', 'VMC 02', 'IMM 03', 'VMC 04', 'CNC 05', 'Press 06', 'IMM 07', 'Weld 08', 'VMC 09', 'CNC 10', 'Lathe 11', 'IMM 12'];
    var hidden = { 1: 1, 3: 1, 4: 1, 6: 1, 9: 1, 10: 1 };
    var grid = h('div', 'pm-grid', sh.body), sweep = h('i', 'pm-sweep', grid), tiles = [];
    names.forEach(function (n, i) { tiles.push(h('div', 'pm-tile' + (hidden[i] ? ' hid' : ' vis'), grid, '<b>' + n + '</b><span>' + (hidden[i] ? 'Not visible' : 'Reporting') + '</span>')); });
    function frame(t) {
      t = t % 11; var p = clamp(t / 5, 0, 1), found = 0;
      sweep.style.left = (p * 100) + '%'; sweep.style.opacity = t < 5.3 ? 1 : 0;
      tiles.forEach(function (el, i) {
        if (!hidden[i]) return;
        var col = i % 4, on = p > (col + .55) / 4;
        if (on) found++;
        el.classList.toggle('found', on); el.lastChild.textContent = on ? 'Found · connected' : 'Not visible';
      });
      set(sh.ft, kpi('', 'Seen before', '6') + kpi(found ? 'rec' : '', 'Hidden found', found) + kpi(found === 6 ? 'ok' : '', 'On the floor', 6 + found));
    }
    return { frame: frame, still: 8 };
  }

  /* ---------- 2. connect all of them, legacy included ---------- */
  function connect(host) {
    var sh = shell(host, '02', 'Machine connections');
    var rows = [
      ['CNC', 'FANUC FOCAS', function (j) { return (8400 + Math.round(j * 90)).toLocaleString('en-US') + ' rpm'; }],
      ['Injection molding', 'Euromap / OPC-UA', function (j) { return (31 + j * .6).toFixed(1) + ' s cycle'; }],
      ['Robot', 'Controller I/O', function (j) { return (12.6 + j * .4).toFixed(1) + ' s cycle'; }],
      ['Die casting', 'MTConnect', function (j) { return (48 + j * .8).toFixed(1) + ' s cycle'; }],
      ['Legacy machine', 'Retrofit I/O box', function () { return 'Run signal ON'; }]
    ];
    var list = h('ul', 'pm-rows', sh.body), els = rows.map(function (r, i) { return h('li', 'pm-row', list, '<b>' + r[0] + '</b><em>' + r[1] + '</em><span class="pm-rd"></span><i class="pm-pill"></i>'); });
    function frame(t) {
      t = t % 12; var n = 0;
      rows.forEach(function (r, i) {
        var on = t > 1.2 + i * 1.15, el = els[i];
        if (on) n++;
        el.classList.toggle('on', on);
        el.querySelector('.pm-pill').textContent = on ? 'Connected' : (t > .3 + i * 1.15 ? 'Connecting…' : 'Waiting');
        el.querySelector('.pm-rd').textContent = on ? r[2](Math.sin(t * 1.7 + i * 2)) : '—';
      });
      set(sh.ft, kpi(n === 5 ? 'ok' : 'rec', 'Connected', n + ' / 5') + kpi('', 'Replaced', '0') + kpi('', 'Legacy', '1 of 5'));
    }
    return { frame: frame, still: 9 };
  }

  /* ---------- 3. gate check ---------- */
  function gate(host) {
    var sh = shell(host, '03', 'Gate check · bore Ø (mm)');
    var LO = 24.90, HI = 25.10, TL = 24.95, TH = 25.05;
    var vals = [25.012, 24.987, 25.031, 24.996, 25.082, 25.004, 24.978, 25.022, 25.009, 24.941, 25.017, 24.991];
    var rd = h('div', 'pm-read', sh.body, '<b class="pm-v">—</b><span class="pm-tag"></span>');
    var bar = h('div', 'pm-tol', sh.body, '<i class="pm-ok"></i><i class="pm-mk"></i><small class="a">' + LO.toFixed(2) + '</small><small class="b">' + TL.toFixed(2) + '</small><small class="c">' + TH.toFixed(2) + '</small><small class="d">' + HI.toFixed(2) + '</small>');
    var okEl = bar.querySelector('.pm-ok'), mk = bar.querySelector('.pm-mk');
    okEl.style.left = ((TL - LO) / (HI - LO) * 100) + '%'; okEl.style.width = ((TH - TL) / (HI - LO) * 100) + '%';
    bar.querySelector('.b').style.left = ((TL - LO) / (HI - LO) * 100) + '%'; bar.querySelector('.c').style.left = ((TH - LO) / (HI - LO) * 100) + '%';
    var hist = h('div', 'pm-hist', sh.body), cells = []; for (var i = 0; i < 12; i++) cells.push(h('i', '', hist));
    var v = rd.querySelector('.pm-v'), tag = rd.querySelector('.pm-tag');
    function frame(t) {
      var k = Math.floor(t / 1.5), idx = k % vals.length, cur = vals[idx], ph = t - k * 1.5;
      var shown = ph < .35 ? cur + (Math.sin(ph * 40) * .01) : cur, bad = cur < TL || cur > TH, done = ph > .35;
      v.textContent = shown.toFixed(3);
      mk.style.left = (clamp((shown - LO) / (HI - LO), 0, 1) * 100) + '%'; mk.classList.toggle('bad', done && bad);
      tag.className = 'pm-tag' + (done ? (bad ? ' bad' : ' ok') : ''); tag.textContent = done ? (bad ? '✗ Blocked at the gate' : '✓ Pass') : 'Measuring…';
      var checked = k + (done ? 1 : 0), blocked = 0, ci;
      for (ci = 0; ci < checked; ci++) { var vv = vals[ci % vals.length]; if (vv < TL || vv > TH) blocked++; }
      cells.forEach(function (c, j) { var n = checked - 12 + j; if (n < 0) { c.className = ''; return; } var vv = vals[n % vals.length]; c.className = (vv < TL || vv > TH) ? 'bad' : 'ok'; });
      set(sh.ft, kpi('', 'Checked', checked) + kpi('ok', 'Passed', checked - blocked) + kpi(blocked ? 'bad' : '', 'Blocked', blocked));
    }
    return { frame: frame, still: 7.4 };
  }

  var ws = [], raf = 0;
  function loop(ts) {
    var any = false;
    ws.forEach(function (w) { if (!w.on) return; any = true; w.acc += Math.min(.1, (ts - (w.last || ts)) / 1000); w.last = ts; w.frame(w.acc); });
    raf = any ? requestAnimationFrame(loop) : 0;
  }
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { var w = e.target.__w; if (w) { w.on = e.isIntersecting && !reduce; w.last = 0; } });
    if (!raf && ws.some(function (w) { return w.on; })) raf = requestAnimationFrame(loop);
  }, { threshold: .15 }) : null;
  [].forEach.call(document.querySelectorAll('[data-pm]'), function (host) {
    var k = host.getAttribute('data-pm'), w = k === 'scan' ? scan(host) : k === 'connect' ? connect(host) : k === 'gate' ? gate(host) : null;
    if (!w) return; w.acc = 0; w.on = false; host.__w = w; ws.push(w); w.frame(reduce ? w.still : 0);
    if (io) io.observe(host); else { w.on = !reduce; }
  });
  if (!io && !reduce && ws.length) raf = requestAnimationFrame(loop);
})();
