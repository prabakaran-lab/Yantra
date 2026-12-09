/* Home: the 3D plant. Builds the machines from boxes, lets you turn the floor (drag / swipe / arrow keys), select a machine,
   and runs a small incident loop: a machine stops, the right people are told, it is back to running. All numbers are sample data. */
(function () {
  'use strict';
  var host = document.getElementById('pltScene'); if (!host) return;
  var view = host.parentNode, plane = host.querySelector('.plt-plane'), card = document.getElementById('pltCard');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var K = { run: document.getElementById('kRun'), idle: document.getElementById('kIdle'), stop: document.getElementById('kStop'), oee: document.getElementById('kOee') };

  /* ---- machine kinds: [x, y, w, d, z, h, tone] boxes inside a 100 x 80 cell ---- */
  var KIND = {
    cnc:  [[0, 0, 100, 80, 0, 34, 'a base'], [8, 12, 62, 56, 34, 24, 'a2'], [88, 46, 12, 28, 0, 62, 'b']],
    imm:  [[0, 17, 100, 46, 0, 26, 'a base'], [4, 28, 62, 24, 26, 14, 'b'], [6, 28, 24, 24, 40, 24, 'c'], [72, 17, 28, 46, 26, 22, 'a2']],
    laser: [[0, 0, 100, 80, 0, 18, 'a base'], [0, 30, 100, 14, 18, 34, 'b'], [40, 30, 20, 14, 52, 14, 'c']],
    press: [[14, 8, 72, 64, 0, 42, 'a base'], [26, 18, 48, 44, 42, 26, 'b'], [0, 50, 12, 20, 0, 48, 'a2']],
    weld: [[26, 14, 48, 52, 0, 14, 'a base'], [43, 33, 14, 14, 14, 52, 'b'], [30, 33, 40, 12, 66, 12, 'c']],
    roto: [[0, 0, 100, 80, 0, 14, 'a base'], [12, 6, 76, 68, 14, 50, 'b'], [30, 20, 40, 40, 64, 10, 'c']],
    die:  [[6, 6, 88, 68, 0, 44, 'a base'], [24, 18, 52, 44, 44, 18, 'b'], [0, 30, 10, 30, 0, 30, 'c']]
  };
  var TOP = { cnc: 62, imm: 50, laser: 66, press: 68, weld: 78, roto: 74, die: 62 };
  var LAY = [
    ['CNC 01', 'cnc', 30, 30], ['CNC 02', 'cnc', 180, 30], ['VMC 03', 'cnc', 330, 30], ['VMC 04', 'cnc', 470, 30],
    ['IMM 05', 'imm', 30, 170], ['IMM 06', 'imm', 180, 170], ['Press 07', 'press', 330, 170], ['Weld 08', 'weld', 470, 170],
    ['Rotomold 09', 'roto', 30, 310], ['CNC 10', 'cnc', 180, 310], ['Die cast 11', 'die', 330, 310], ['Press 12', 'press', 470, 310]
  ];
  var START = ['run', 'run', 'run', 'idle', 'run', 'run', 'run', 'run', 'idle', 'run', 'run', 'run'];

  function el(tag, cls, p, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (p) p.appendChild(e); return e; }
  function r(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }

  /* ---- build ---- */
  el('i', 'plt-slab', plane); el('i', 'plt-floor', plane);
  [[118, 0], [262, 0]].forEach(function (a) { var s = el('i', 'plt-aisle', plane); s.style.top = a[0] + 'px'; });
  var M = LAY.map(function (m, i) {
    var g = el('div', 'mx', plane); g.style.cssText = 'left:' + m[2] + 'px;top:' + m[3] + 'px;width:100px;height:80px';
    g.tabIndex = 0; g.setAttribute('role', 'button'); g.setAttribute('aria-label', m[0] + ' status');
    el('i', 'mx-sh', g);
    KIND[m[1]].forEach(function (b) {
      var bx = el('div', 'bx ' + b[6], g); bx.style.cssText = 'left:' + b[0] + 'px;top:' + b[1] + 'px;width:' + b[2] + 'px;height:' + b[3] + 'px;--z:' + b[4] + 'px;--h:' + b[5] + 'px';
      el('i', 'f t', bx); var fr = el('i', 'f fr', bx); el('i', 'f rt', bx);
      if (/\ba2?\b/.test(b[6]) && b[5] >= 22 && b[2] >= 40) el('i', 'win', fr);
    });
    // tower light: a pole and three beacons, the one for the current state is lit
    var pole = el('div', 'bx b', g); pole.style.cssText = 'left:5px;top:5px;width:4px;height:4px;--z:' + (TOP[m[1]] - 2) + 'px;--h:12px'; ['t', 'fr', 'rt'].forEach(function (c) { el('i', 'f ' + c, pole); });
    ['r', 'a', 'g'].forEach(function (k, n) { var bc = el('div', 'bx sl ' + k, g); bc.style.cssText = 'left:2.5px;top:2.5px;width:9px;height:9px;--z:' + (TOP[m[1]] + 10 + n * 7) + 'px;--h:7px'; ['t', 'fr', 'rt'].forEach(function (c) { el('i', 'f ' + c, bc); }); });
    var beam = el('div', 'bx beam', g); beam.style.cssText = 'left:44px;top:34px;width:12px;height:12px;--z:' + TOP[m[1]] + 'px;--h:110px'; ['t', 'fr', 'rt'].forEach(function (c) { el('i', 'f ' + c, beam); });
    var pad = el('i', 'mx-pad', g); g.insertBefore(pad, g.firstChild);
    el('span', 'mx-lbl', g, m[0]);
    g.style.setProperty('--d', (i * -0.37).toFixed(2) + 's');
    el('i', 'mx-ring', g);
    var tag = el('div', 'mx-tag', g); tag.style.setProperty('--top', TOP[m[1]] + 'px'); tag.style.left = '50px'; tag.style.top = '40px';
    var o = { name: m[0], kind: m[1], el: g, tag: tag, s: START[i], oee: r(64, 89), since: Date.now() - r(20, 300) * 60000, evt: '' };
    g.dataset.s = o.s;
    g.addEventListener('click', function () { if (!moved) select(i, true); });
    g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(i, true); } });
    return o;
  });
  // a text list for screen readers
  var sr = el('ul', 'sr-only', host.parentNode); sr.setAttribute('aria-label', 'Machines and their status');

  // two AGVs drive along the aisles
  [[118, '0s'], [262, '-7s']].forEach(function (a, n) {
    var w = el('div', 'agv', plane); w.style.cssText = 'top:' + (a[0] + 6) + 'px;animation-delay:' + a[1] + ';animation-direction:' + (n ? 'alternate-reverse' : 'alternate');
    [['a2', 0, 0, 26, 14, 0, 7], ['c', 6, 2, 14, 10, 7, 7]].forEach(function (b) { var bx = el('div', 'bx ' + b[0], w); bx.style.cssText = 'left:' + b[1] + 'px;top:' + b[2] + 'px;width:' + b[3] + 'px;height:' + b[4] + 'px;--z:' + b[5] + 'px;--h:' + b[6] + 'px'; ['t', 'fr', 'rt'].forEach(function (c) { el('i', 'f ' + c, bx); }); });
  });

  /* ---- state, KPIs, card ---- */
  var sel = -1, userAt = 0;
  var LBL = { run: 'Running', idle: 'Idle', stop: 'Stopped' };
  function dur(ms) { var m = Math.max(0, Math.floor(ms / 60000)); return m >= 60 ? Math.floor(m / 60) + 'h ' + ('0' + (m % 60)).slice(-2) + 'm' : m + ' min'; }
  function kpis() {
    var c = { run: 0, idle: 0, stop: 0 }, sum = 0;
    M.forEach(function (m) { c[m.s]++; sum += m.s === 'run' ? m.oee : m.s === 'idle' ? m.oee * .35 : 0; });
    K.run.textContent = c.run; K.idle.textContent = c.idle; K.stop.textContent = c.stop; K.oee.textContent = Math.round(sum / M.length) + '%';
    sr.innerHTML = M.map(function (m) { return '<li>' + m.name + ': ' + LBL[m.s] + ', OEE ' + m.oee + '%</li>'; }).join('');
  }
  function draw() {
    if (sel < 0) { card.innerHTML = '<div class="plt-card-h"><b>Tap a machine</b></div><p class="plt-evt">Turn the floor by dragging. Select any machine to see its status.</p>'; return; }
    var m = M[sel], e = m.evt;
    card.innerHTML = '<div class="plt-card-h"><b>' + m.name + '</b><span class="plt-chip ' + m.s + '">' + LBL[m.s] + '</span></div>' +
      '<dl><div><dt>OEE today</dt><dd>' + m.oee + '%</dd></div><div><dt>' + (m.s === 'run' ? 'Running for' : m.s === 'idle' ? 'Idle for' : 'Stopped for') + '</dt><dd>' + dur(Date.now() - m.since) + '</dd></div><div><dt>Shift</dt><dd>A</dd></div></dl>' +
      '<p class="plt-evt ' + (m.s === 'stop' ? 'bad' : e.indexOf('✓') === 0 ? 'ok' : '') + '">' + (e || (m.s === 'run' ? 'Producing to target.' : m.s === 'idle' ? 'Waiting for material. Operator prompted.' : 'Stopped. Supervisor and maintenance alerted.')) + '</p>';
  }
  function setS(i, s, evt) {
    var m = M[i]; if (m.s === s) return; m.s = s; m.since = Date.now(); m.evt = evt || ''; m.el.dataset.s = s;
    m.tag.innerHTML = '<i></i>' + m.name + ' · ' + LBL[s];
    kpis(); if (i === sel) draw();
  }
  function select(i, byUser) {
    if (sel >= 0) M[sel].el.classList.remove('on');
    sel = i; M[i].el.classList.add('on'); if (byUser) userAt = Date.now();
    M[i].tag.innerHTML = '<i></i>' + M[i].name + ' · ' + LBL[M[i].s]; draw();
  }
  M.forEach(function (m) { m.tag.innerHTML = '<i></i>' + m.name + ' · ' + LBL[m.s]; });
  kpis(); draw();

  /* ---- incident loop: stop -> alert -> back to running ---- */
  var tick = 0, hit = -1;
  function loop() {
    tick++;
    var n = tick % 10;
    if (n === 2) {
      var pool = M.map(function (m, i) { return m.s === 'run' && i !== sel ? i : -1; }).filter(function (i) { return i >= 0; });
      hit = pool[r(0, pool.length - 1)]; if (hit == null) return;
      setS(hit, 'stop', 'Alert sent: supervisor and maintenance notified (4 s).'); M[hit].el.classList.add('tg');
      if (Date.now() - userAt > 9000) select(hit, false);
    } else if (n === 7 && hit >= 0) {
      setS(hit, 'run', '✓ Back to running. Idle time recovered.');
    } else if (n === 9 && hit >= 0) {
      M[hit].el.classList.remove('tg'); M[hit].evt = ''; hit = -1;
    } else if (n === 5) {
      var j = r(0, M.length - 1); if (j !== hit && M[j].s !== 'stop') setS(j, M[j].s === 'run' ? 'idle' : 'run', M[j].s === 'run' ? 'Waiting for material. Operator prompted.' : '✓ Material loaded. Producing again.');
    }
    if (sel >= 0 && M[sel].s !== 'stop') draw();
  }

  /* ---- turn the floor: drag, swipe, arrow keys, and a slow sway while nobody touches it ---- */
  var sec = document.getElementById('plant');
  var rz = 38, rx = 58, baseRz = 38, drag = false, sx = 0, sy = 0, moved = false, idleAt = 0, sway = 0, on = false;
  function paint() { host.style.setProperty('--rz', rz.toFixed(2) + 'deg'); host.style.setProperty('--rx', rx.toFixed(2) + 'deg'); }
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  view.addEventListener('pointerdown', function (e) { drag = true; moved = false; sx = e.clientX; sy = e.clientY; view.classList.add('drag'); idleAt = Date.now(); });
  window.addEventListener('pointermove', function (e) {
    if (!drag) return; var dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) + Math.abs(dy) > 5) moved = true;
    if (moved) { rz = clamp(rz + dx * .32, 14, 68); rx = clamp(rx - dy * .2, 46, 68); baseRz = rz; sx = e.clientX; sy = e.clientY; paint(); }
  });
  window.addEventListener('pointerup', function () { drag = false; view.classList.remove('drag'); setTimeout(function () { moved = false; }, 0); idleAt = Date.now(); });
  view.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') { rz = clamp(rz - 6, 14, 68); baseRz = rz; paint(); } else if (e.key === 'ArrowRight') { rz = clamp(rz + 6, 14, 68); baseRz = rz; paint(); } });
  /* the idle sway runs at ~24 fps and stops while the page is scrolling: it is the one thing that restyles the whole 3D tree */
  var lastPaint = 0, scrollAt = 0;
  window.addEventListener('scroll', function () { scrollAt = Date.now(); sec.classList.add('plt-scrolling'); }, { passive: true });
  setInterval(function () { if (Date.now() - scrollAt > 350) sec.classList.remove('plt-scrolling'); }, 200);
  function frame(t) {
    if (!on) return;
    if (!drag && !reduce && Date.now() - idleAt > 2500 && Date.now() - scrollAt > 350 && (window.__capture || t - lastPaint > 40) && !document.hidden) { lastPaint = t; sway = Math.sin(t / 3200) * 7; rz = clamp(baseRz + sway, 14, 68); paint(); }
    requestAnimationFrame(frame);
  }

  /* ---- fit the 760 px scene to the column ---- */
  function fit() { var s = view.clientWidth / (window.innerWidth < 900 ? 700 : 760); host.style.setProperty('--s', s.toFixed(4)); view.style.setProperty('--s', s.toFixed(4)); }
  fit(); paint();
  if (window.ResizeObserver) new ResizeObserver(fit).observe(view); else window.addEventListener('resize', fit);

  /* ---- run only while on screen ---- */
  var timer = 0;
  function start() { if (on) return; on = true; sec.classList.add('plt-in-view'); timer = setInterval(loop, 1000); requestAnimationFrame(frame); }
  function stop() { on = false; sec.classList.remove('plt-in-view'); clearInterval(timer); }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es[0].isIntersecting ? start() : stop(); }, { threshold: .15 }).observe(view); else start();
})();
