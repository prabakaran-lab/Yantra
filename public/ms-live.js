/* Solution page, "A solution for every machine on your floor": each machine tile becomes a live, connected machine
   (gateway on the machine, a live read-out panel with a sparkline, a shift timeline and the protocol it talks).
   Sample data. Runs only while on screen; still for reduced motion. */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // [label, value, unit, base, jitter, step per second (counter) or 0, protocol, idle window in a 16 s loop [from, to]]
  var M = [
    ['OEE today', 82, '%', 82, 1.2, 0, 'FANUC FOCAS', [9, 12]],
    ['Shots this shift', 1284, '', 1284, 0, .9, 'OPC-UA · Euromap', [5, 7.5]],
    ['Arm 2 · mold air', 412, '°F', 412, 3, 0, 'RotoSight + PiatIQ', [12, 14]],
    ['Utilization', 76, '%', 76, 1, 0, 'MTConnect', [3, 6]],
    ['Strokes this shift', 2140, '', 2140, 0, 1.3, 'Digital I/O + CT', [10, 13]],
    ['Shots this shift', 860, '', 860, 0, .5, 'Retrofit I/O box', [6, 8]]
  ];
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function fmt(v, u) { var s = Math.round(v).toLocaleString('en-US'); return s + (u ? (u === '%' ? '%' : ' ' + u) : ''); }
  var cards = [].slice.call(document.querySelectorAll('.ms-sec .ms'));
  if (!cards.length) return;
  var items = cards.map(function (card, i) {
    var d = M[i % M.length], box = card.querySelector('.ms-img'); card.classList.add('msl');
    var hud = el('div', 'msl-hud', '<div class="msl-st"><i></i><b>Running</b><small>live</small></div><div class="msl-k">' + d[0] + '</div><div class="msl-v">' + fmt(d[1], d[2]) + '</div>' +
      '<svg class="msl-sp" viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden="true"><polyline points=""/></svg>');
    var gw = el('div', 'msl-gw', '<span class="msl-rip"></span><img src="/img/scene/gateway.webp?v=5" alt="" width="240" height="161"><em>Yantra</em>');
    box.appendChild(hud); box.appendChild(gw);
    var tl = el('div', 'msl-tl', '<div class="msl-bar"></div><i class="msl-now"></i><div class="msl-ax"><span>6 am</span><span>now</span></div>');
    box.parentNode.insertBefore(tl, box.nextSibling);
    var bar = tl.querySelector('.msl-bar'), segs = '';
    for (var k = 0; k < 28; k++) { var idle = (k * 7 + i * 3) % 11 === 0 || (k * 5 + i) % 13 === 0; segs += '<span class="' + (idle ? 'i' : 'r') + '"></span>'; }
    bar.innerHTML = segs;
    var proto = el('span', 'msl-proto', '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3v4M11 3v4M3 7h10v2a5 5 0 0 1-10 0V7zM8 14v-1"/></svg>' + d[6]);
    card.querySelector('.ms-b').appendChild(proto);
    return { card: card, d: d, st: hud.querySelector('.msl-st b'), hud: hud, v: hud.querySelector('.msl-v'), pl: hud.querySelector('polyline'), hist: [], val: d[1], t: 0, on: false };
  });
  function frame(it, dt) {
    it.t += dt; var d = it.d, lt = it.t % 16, idle = lt >= d[7][0] && lt < d[7][1];
    if (it.card.classList.contains('idle') !== idle) { it.card.classList.toggle('idle', idle); it.st.textContent = idle ? 'Idle' : 'Running'; }
    if (d[5]) { if (!idle) it.val += d[5] * dt; } else it.val = d[3] + (idle ? -d[4] * 4 : Math.sin(it.t * 1.3 + d[3]) * d[4]);
    it.v.textContent = fmt(it.val, d[2]);
    it.acc = (it.acc || 0) + dt;
    if (it.acc > .25) {
      it.acc = 0; it.hist.push(idle ? 4 : 14 + Math.sin(it.t * 2.1) * 6 + Math.sin(it.t * 5.7) * 3); if (it.hist.length > 26) it.hist.shift();
      it.pl.setAttribute('points', it.hist.map(function (h, j) { return (j * 4).toFixed(1) + ',' + (24 - h).toFixed(1); }).join(' '));
    }
  }
  items.forEach(function (it) { for (var j = 0; j < 30; j++) frame(it, .25); }); // start with a filled sparkline
  if (reduce) return;
  var raf = 0, last = 0;
  function loop(ts) { var dt = last ? Math.min(.1, (ts - last) / 1000) : 0; last = ts; var any = false; items.forEach(function (it) { if (it.on) { any = true; frame(it, dt); } }); raf = any ? requestAnimationFrame(loop) : 0; if (!any) last = 0; }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { var it = e.target.__it; if (it) { it.on = e.isIntersecting; e.target.classList.toggle('play', it.on); } }); if (!raf && items.some(function (x) { return x.on; })) raf = requestAnimationFrame(loop); }, { threshold: .2 });
    items.forEach(function (it) { it.card.__it = it; io.observe(it.card); });
  } else { items.forEach(function (it) { it.on = true; it.card.classList.add('play'); }); raf = requestAnimationFrame(loop); }
})();
