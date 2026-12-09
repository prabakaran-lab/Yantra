/* Solution · "Any age. Any brand. One screen." (machine agnostic section).
   Six machines, each with its own connection: one by one a cable plugs from the machine into the Yantra gateway
   in the protocol that machine speaks, data starts to flow, and the machine lands as a live row on one dashboard.
   Sample data. Runs only while on screen; still (all connected) for reduced motion. */
(function () {
  'use strict';
  var host = document.querySelector('[data-ag]'); if (!host) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 1200, H = 510, STEP = 1.7, N0 = .5;
  var M = [
    ['Legacy lathe', '/img/solution/legacy.webp', 'Retrofit I/O', 'Spindle 1,140 rpm'],
    ['Rotomold', '/img/machines/rotomolding.webp', 'RotoSight', 'Mold air 412 °F'],
    ['Injection molding', '/img/solution/imm.webp', 'Euromap 63', '1,284 shots'],
    ['CNC', '/img/solution/cnc.webp', 'MTConnect', 'OEE 82%'],
    ['Welding', '/img/solution/welding.webp', 'Current transformer', 'Arc on 74%'],
    ['Robot', '/img/solution/robot.webp', 'OPC-UA', 'Cycle 38 s']
  ];
  /* Two layouts from one set of numbers: wide (machines | gateway | dashboard) and phone (machines in 2 columns, gateway, dashboard, top to bottom). */
  var mob = window.matchMedia && matchMedia('(max-width: 760px)').matches;
  if (mob) { W = 340; }
  var TX, TW, TH, TG, TY0, GX, GY, GR, DX, DY, DW, RH, DB;
  if (!mob) {
    TX = 30; TW = 300; TH = 60; TG = 12; TY0 = 72; GX = 600; GY = TY0 + (M.length * TH + (M.length - 1) * TG) / 2; GR = 66; DX = 870; DY = 14; DW = 300; RH = TH + TG;
  } else {
    TW = 158; TH = 52; TG = 10; TY0 = 46; GR = 38; GX = 96; DX = 6; DW = 328; RH = 62;
  }
  function tx(i) { return mob ? (i % 2 ? 176 : 6) : TX; }
  function ty(i) { return mob ? TY0 + Math.floor(i / 2) * (TH + TG) : TY0 + i * (TH + TG); }
  if (mob) { var gridEnd = ty(4) + TH; GY = gridEnd + 56 + GR; DY = GY + GR + 34; H = DY + 56 + M.length * RH + 6; DB = H - 4; }
  else { DB = ty(M.length - 1) + TH + 12; }
  function rowY(i) { return mob ? DY + 54 + i * RH : ty(i); }
  var s = '<svg class="ag-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Six different machines, each connected by its own cable and protocol to the Yantra gateway, all shown live on one dashboard">' +
    '<defs>' + M.map(function (m, i) { var iw = mob ? 40 : 64; return '<clipPath id="ag-t' + i + '"><rect x="' + (tx(i) + 8) + '" y="' + (ty(i) + 8) + '" width="' + iw + '" height="' + (TH - 16) + '" rx="10"/></clipPath>'; }).join('') + '</defs>';
  M.forEach(function (m, i) {
    var d;
    if (!mob) {
      var y = ty(i) + TH / 2, ey = GY + (i - (M.length - 1) / 2) * 13, sx = TX + TW, ex = GX - GR + 4;
      d = 'M' + sx + ' ' + y + ' C ' + (sx + 120) + ' ' + y + ' ' + (ex - 120) + ' ' + ey + ' ' + ex + ' ' + ey;
    } else {
      var left = i % 2 === 0, px = left ? tx(i) + TW : tx(i), py = ty(i) + TH / 2, cx = 170 + (i - 2.5) * 2.4, tgx = GX + (i - 2.5) * 9, tgy = GY - GR + 3 + Math.abs(i - 2.5) * 0.4;
      d = 'M' + px + ' ' + py + ' C ' + (px + (left ? 12 : -12)) + ' ' + py + ' ' + cx + ' ' + (py + 6) + ' ' + cx + ' ' + (py + 22) + ' L ' + cx + ' ' + (GY - GR - 20) + ' C ' + cx + ' ' + (GY - GR - 8) + ' ' + tgx + ' ' + (GY - GR - 14) + ' ' + tgx + ' ' + tgy;
    }
    s += '<path d="' + d + '" class="ag-cab"/><path id="ag-c' + i + '" d="' + d + '" class="ag-cabon" pathLength="1"/>' +
      '<g class="ag-pkg">' + [0, 1].map(function (k) { return '<circle r="3.2" class="ag-pk"><animateMotion dur="1.3s" begin="-' + (k * .65 + i * .2).toFixed(2) + 's" repeatCount="indefinite"><mpath href="#ag-c' + i + '"/></animateMotion></circle>'; }).join('') + '</g>' +
      '<g class="ag-plug"><rect x="-8" y="-9" width="16" height="18" rx="4"/><rect x="8" y="-5" width="7" height="3" rx="1"/><rect x="8" y="2" width="7" height="3" rx="1"/></g>';
  });
  var od = mob ? 'M' + GX + ' ' + (GY + GR) + ' L ' + GX + ' ' + DY : 'M' + (GX + GR) + ' ' + GY + ' C ' + (GX + 120) + ' ' + GY + ' ' + (DX - 70) + ' ' + GY + ' ' + DX + ' ' + GY;
  s += '<path id="ag-out" d="' + od + '" class="ag-cab ag-cab2"/><path d="' + od + '" class="ag-outon" pathLength="1"/>' +
    [0, 1, 2].map(function (k) { return '<circle r="3.4" class="ag-pk ag-pko"><animateMotion dur="1.1s" begin="-' + (k * .37).toFixed(2) + 's" repeatCount="indefinite"><mpath href="#ag-out"/></animateMotion></circle>'; }).join('');
  s += '<text x="' + (mob ? 8 : TX + 4) + '" y="' + (mob ? 30 : DY + 34) + '" class="ag-dh">Your machines</text><text x="' + (mob ? W - 8 : TX + TW) + '" y="' + (mob ? 30 : DY + 34) + '" class="ag-dc ag-lc">6 types · any brand</text>';
  M.forEach(function (m, i) {
    var y = ty(i), x = tx(i), iw = mob ? 40 : 64, tw = mob ? 54 : 86;
    s += '<g class="ag-tile"><rect x="' + x + '" y="' + y + '" width="' + TW + '" height="' + TH + '" rx="16" class="ag-tb"/>' +
      '<rect x="' + (x + 8) + '" y="' + (y + 8) + '" width="' + iw + '" height="' + (TH - 16) + '" rx="10" fill="#fff"/>' +
      '<image href="' + m[1] + '" x="' + (x + 8) + '" y="' + (y + 8) + '" width="' + iw + '" height="' + (TH - 16) + '" preserveAspectRatio="xMidYMid ' + (i === 1 ? 'meet' : 'slice') + '" clip-path="url(#ag-t' + i + ')" class="ag-ti"/>' +
      '<text x="' + (x + tw) + '" y="' + (y + (mob ? 23 : 26)) + '" class="ag-tn">' + m[0] + '</text><text x="' + (x + tw) + '" y="' + (y + (mob ? 39 : 44)) + '" class="ag-tp">' + m[2] + '</text>' +
      '<circle cx="' + (mob ? (i % 2 === 0 ? x + TW : x) : x + TW - 4) + '" cy="' + (y + TH / 2) + '" r="5" class="ag-port"/></g>';
  });
  var gm = mob ? 40 : 44;
  s += '<g class="ag-gw"><circle cx="' + GX + '" cy="' + GY + '" r="' + GR + '" class="ag-rip"/><circle cx="' + GX + '" cy="' + GY + '" r="' + GR + '" class="ag-rip d2"/><circle cx="' + GX + '" cy="' + GY + '" r="' + GR + '" class="ag-gd"/>' +
    '<image href="/img/scene/gateway.webp?v=5" x="' + (GX - gm) + '" y="' + (GY - gm * 0.85) + '" width="' + (gm * 2) + '" height="' + (gm * 1.7) + '"/>' +
    (mob
      ? '<text x="' + (GX + GR + 16) + '" y="' + (GY - 8) + '" class="ag-gl ag-gl2">Yantra gateway</text><text x="' + (GX + GR + 16) + '" y="' + (GY + 10) + '" class="ag-gs ag-gs2"><tspan class="ag-gn">0</tspan> of 6 connected</text><text x="' + (GX + GR + 16) + '" y="' + (GY + 26) + '" class="ag-gs ag-gs2"><tspan class="ag-gp">waiting</tspan></text>'
      : '<text x="' + GX + '" y="' + (GY + GR + 26) + '" class="ag-gl">Yantra gateway</text><text x="' + GX + '" y="' + (GY + GR + 44) + '" class="ag-gs"><tspan class="ag-gn">0</tspan> of 6 connected · <tspan class="ag-gp">waiting</tspan></text>') + '</g>';
  var spx = mob ? 128 : 150;
  s += '<rect x="' + DX + '" y="' + DY + '" width="' + DW + '" height="' + (DB - DY) + '" rx="22" class="ag-db"/>' +
    '<text x="' + (DX + 22) + '" y="' + (DY + 34) + '" class="ag-dh">One dashboard</text>' +
    '<g class="ag-cnt"><rect x="' + (DX + DW - 112) + '" y="' + (DY + 18) + '" width="92" height="24" rx="12"/><text x="' + (DX + DW - 66) + '" y="' + (DY + 34.5) + '" class="ag-dc">0 of 6 live</text></g>' +
    '<line x1="' + (DX + 22) + '" x2="' + (DX + DW - 22) + '" y1="' + (mob ? DY + 48 : TY0 - 10) + '" y2="' + (mob ? DY + 48 : TY0 - 10) + '" class="ag-dl"/>' +
    M.map(function (m, i) {
      var y = rowY(i), c = y + TH / 2, sp = ''; if (mob) c = y + (RH - 10) / 2 + 1; for (var k = 0; k < 9; k++) sp += (k ? ' L' : 'M') + (DX + spx + k * 5) + ' ' + (c + 3 - (Math.sin(k * 1.3 + i) * 5 + 3)).toFixed(1);
      return '<g class="ag-row"><rect x="' + (DX + 10) + '" y="' + (y + 2) + '" width="' + (DW - 20) + '" height="' + (TH - 4) + '" rx="12" class="ag-rb"/>' +
        '<circle cx="' + (DX + 28) + '" cy="' + c + '" r="4" class="ag-rd"/><text x="' + (DX + 42) + '" y="' + (c - 3) + '" class="ag-rn">' + m[0] + '</text><text x="' + (DX + 42) + '" y="' + (c + 13) + '" class="ag-ry">' + m[2] + '</text>' +
        '<path d="' + sp + '" class="ag-rs"/><text x="' + (DX + DW - 22) + '" y="' + (c + 4.5) + '" class="ag-rv">' + m[3] + '</text></g>';
    }).join('') +
    '</svg>';
  if (window.matchMedia) { var mq = matchMedia('(max-width: 760px)'); var chg = function () { if (mq.matches !== mob) location.reload(); }; if (mq.addEventListener) mq.addEventListener('change', chg); }
  host.innerHTML = s; host.classList.add('ag');
  var $ = function (q) { return host.querySelector(q); }, $$ = function (q) { return host.querySelectorAll(q); };
  var tiles = $$('.ag-tile'), rows = $$('.ag-row'), cabs = $$('.ag-cabon'), plugs = $$('.ag-plug'), pkgs = $$('.ag-pkg'), gn = $('.ag-gn'), gp = $('.ag-gp'), dc = $('.ag-cnt .ag-dc'), outon = $('.ag-outon');
  var LOOP = N0 + M.length * STEP + 3.2;
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ez(k) { k = clamp(k); return 1 - Math.pow(1 - k, 3); }
  function frame(t) {
    t = t % LOOP; var done = t > N0 + M.length * STEP, n = 0, live = 0, active = -1;
    M.forEach(function (m, i) {
      var tt = t - N0 - i * STEP, k = done ? 1 : ez(tt / .75), con = done || tt > .8, lv = done || tt > 1.1;
      if (tt >= 0 && !con) active = i;
      cabs[i].style.strokeDashoffset = (1 - k).toFixed(3);
      var p = cabs[i], L = p.getTotalLength ? p.getTotalLength() : 0;
      if (L) { var q = p.getPointAtLength(L * k), q2 = p.getPointAtLength(Math.max(0, L * k - 2)), ang = Math.atan2(q.y - q2.y, q.x - q2.x) * 180 / Math.PI; plugs[i].setAttribute('transform', 'translate(' + q.x.toFixed(1) + ' ' + q.y.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')'); }
      plugs[i].classList.toggle('on', tt >= 0 && !con);
      pkgs[i].classList.toggle('on', con);
      tiles[i].classList.toggle('on', con); tiles[i].classList.toggle('now', !done && tt >= 0 && tt < STEP);
      rows[i].classList.toggle('on', lv); rows[i].classList.toggle('now', !done && lv && tt < STEP);
      if (con) n++; if (lv) live++;
    });
    gn.textContent = n; gp.textContent = active >= 0 ? 'plugging ' + M[active][2] : n === 6 ? 'all live' : n ? 'live' : 'waiting';
    dc.textContent = live === 6 ? 'All 6 live ✓' : live + ' of 6 live';
    host.classList.toggle('flow', n > 0); host.classList.toggle('done', done);
    outon.style.strokeDashoffset = n > 0 ? 0 : 1;
  }
  host.__frame = frame;
  if (reduce) { frame(LOOP - 1); return; }
  var acc = 0, last = 0, raf = 0, on = false;
  function loop(ts) { acc += last ? Math.min(.1, (ts - last) / 1000) : 0; last = ts; frame(acc); raf = on ? requestAnimationFrame(loop) : 0; }
  frame(0);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { var was = on; on = es[0].isIntersecting; host.classList.toggle('play', on); last = 0; if (on && !was) acc = 0; if (on && !raf) raf = requestAnimationFrame(loop); }, { threshold: .25 }).observe(host);
  else { on = true; host.classList.add('play'); raf = requestAnimationFrame(loop); }
})();
