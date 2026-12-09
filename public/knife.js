/* Solution hero: Yantra24x7 as a multi-tool. One orange body, one tool per protocol.
   The tools swing open one by one, each label appears, then the labels take turns: a data pulse runs from the
   label into the body ("speaks the language of the machine you already own"). Runs only while on screen. */
(function () {
  'use strict';
  var host = document.querySelector('[data-knife]'); if (!host) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 640, H = 500, ROT = -9, BX = 330, BY = 350; // body centre and tilt
  var LP = [212, 350], RP = [448, 350];               // pivots (body coordinates, before tilt)
  /* [label, pivot, open angle (deg), length, shape, label x, label y] */
  var T = [
    ['Profibus / Profinet', LP, -150, 150, 'blade', 92, 222],
    ['Ethernet', LP, -180, 118, 'small', 66, 300],
    ['FANUC MTLINKi', LP, -118, 182, 'saw', 150, 88],
    ['OPC-UA', LP, -92, 150, 'scissor', 300, 72],
    ['D I/O', RP, -106, 104, 'awl', 398, 148],
    ['MTConnect', RP, -46, 112, 'driver', 576, 172],
    ['Current Transformer', RP, -72, 196, 'big', 516, 76],
    ['Modbus', RP, -18, 126, 'opener', 590, 262],
    ['ERP', [330, 388], 104, 54, 'cork', 318, 470],
    ['RS232 / 485', [262, 388], 128, 58, 'small', 196, 470],
    ['WhatsApp Alerts', null, 0, 0, 'ring', 92, 452]
  ];
  var CL = { blade: 0, small: 0, saw: 0, scissor: 0, awl: 180, driver: 180, big: 180, opener: 180, cork: 0, ring: 0 };
  function shape(k, L) {
    var g = 'fill="url(#kn-st)" stroke="#8b8b8b" stroke-width="1"';
    switch (k) {
      case 'big': return '<path ' + g + ' d="M0 -11 H' + (L * .55) + ' Q' + (L * .92) + ' -11 ' + L + ' 3 L' + (L * .18) + ' 12 H0 Z"/><path d="M' + (L * .1) + ' -4 h12" stroke="#a9a9a9" stroke-width="2" stroke-linecap="round"/>';
      case 'blade': return '<path ' + g + ' d="M0 -9 H' + (L * .6) + ' Q' + (L * .92) + ' -9 ' + L + ' 2 L' + (L * .2) + ' 9 H0 Z"/>';
      case 'small': return '<path ' + g + ' d="M0 -7 H' + (L * .62) + ' Q' + (L * .95) + ' -6 ' + L + ' 1 L' + (L * .25) + ' 7 H0 Z"/>';
      case 'saw': var t = ''; for (var x = 14; x < L - 10; x += 8) t += ' L' + x + ' -13 L' + (x + 4) + ' -8';
        return '<path ' + g + ' d="M0 -8' + t + ' L' + (L - 6) + ' -8 L' + L + ' 0 L' + (L - 6) + ' 8 H0 Z"/>';
      case 'scissor': return '<path ' + g + ' d="M0 -6 L' + L + ' -2 L' + (L * .2) + ' 3 Z"/><path ' + g + ' d="M0 6 L' + (L * .9) + ' 4 L' + (L * .2) + ' -1 Z"/><circle r="4" fill="#d9d9d9" stroke="#8b8b8b"/>';
      case 'awl': return '<path ' + g + ' d="M0 -6 L' + (L * .7) + ' -4 L' + L + ' 0 L' + (L * .7) + ' 4 L0 6 Z"/><ellipse cx="' + (L * .45) + '" cy="0" rx="5" ry="2" fill="none" stroke="#8b8b8b"/>';
      case 'driver': return '<path ' + g + ' d="M0 -5 H' + (L - 14) + ' L' + L + ' -7 V7 L' + (L - 14) + ' 5 H0 Z"/>';
      case 'opener': return '<path ' + g + ' d="M0 -7 H' + (L - 26) + ' C' + (L - 6) + ' -10 ' + L + ' 4 ' + (L - 10) + ' 8 L' + (L - 20) + ' 2 L' + (L - 30) + ' 7 H0 Z"/>';
      case 'cork': var p = 'M0 0'; for (var i = 0; i < 5; i++) p += ' q5 -8 10 0 q5 8 10 0'; return '<path d="' + p.replace('M0 0', 'M0 0') + '" fill="none" stroke="#9a9a9a" stroke-width="3" stroke-linecap="round" transform="scale(' + (L / 100) + ' 1)"/>';
      default: return '';
    }
  }
  function rot(p, deg, c) { var r = deg * Math.PI / 180, x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * Math.cos(r) - y * Math.sin(r), c[1] + x * Math.sin(r) + y * Math.cos(r)]; }
  var s = '<svg class="kn-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Yantra24x7 as a multi-tool: one device that speaks FANUC MTLINKi, OPC-UA, digital I/O, current transformer, Modbus, MTConnect, Ethernet, Profibus and Profinet, RS232 and RS485, ERP and WhatsApp alerts">' +
    '<defs><linearGradient id="kn-st" x1="0" y1="-1" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="#fdfdfd"/><stop offset=".5" stop-color="#cfcfd3"/><stop offset="1" stop-color="#eeeeef"/></linearGradient>' +
    '<linearGradient id="kn-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffab5a"/><stop offset=".45" stop-color="#f7861e"/><stop offset="1" stop-color="#d9650a"/></linearGradient>' +
    '<linearGradient id="kn-gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
    '<g class="kn-leads"></g>' +
    '<ellipse cx="' + BX + '" cy="' + (BY + 62) + '" rx="190" ry="12" class="kn-sh"/>' +
    '<g class="kn-knife" transform="rotate(' + ROT + ' ' + BX + ' ' + BY + ')"><g class="kn-tools"></g>' +
    /* keyring + chain */
    '<g class="kn-ring"><circle cx="150" cy="352" r="7" fill="none" stroke="#9a9a9a" stroke-width="3"/>' +
    [0, 1, 2, 3].map(function (i) { return '<ellipse cx="' + (138 - i * 12) + '" cy="' + (360 + i * 7) + '" rx="7" ry="4" fill="none" stroke="#a9a9a9" stroke-width="2.4" transform="rotate(30 ' + (138 - i * 12) + ' ' + (360 + i * 7) + ')"/>'; }).join('') +
    '<circle cx="86" cy="396" r="14" fill="none" stroke="#b5b5b5" stroke-width="3"/></g>' +
    /* body */
    '<rect x="160" y="314" width="340" height="74" rx="37" fill="#c45a08"/>' +
    '<rect x="160" y="310" width="340" height="74" rx="37" fill="url(#kn-body)"/>' +
    '<rect x="176" y="314" width="308" height="26" rx="13" fill="url(#kn-gl)"/>' +
    '<circle cx="212" cy="347" r="5" class="kn-rv"/><circle cx="448" cy="347" r="5" class="kn-rv"/>' +
    '<image href="/img/scene/logo-white.png" x="240" y="324" width="180" height="43.5" class="kn-logo"/>' +
    '<rect x="160" y="310" width="340" height="74" rx="37" class="kn-pulse"/></g>' +
    '<g class="kn-labels"></g></svg>';
  host.innerHTML = s; host.classList.add('kn');
  var svg = host.querySelector('svg'), ring = host.querySelector('.kn-ring'), tools = host.querySelector('.kn-tools'), leads = host.querySelector('.kn-leads'), labels = host.querySelector('.kn-labels');
  var tg = [], lb = [], ld = [], tip = [], base = [], lpos = [];
  T.forEach(function (t, i) {
    if (t[4] !== 'ring') {
      var g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'kn-t'); g.innerHTML = shape(t[4], t[3]); tools.insertBefore(g, tools.firstChild); tg[i] = g;
    }
    var w = t[0].length * 7.3 + 30;
    var l = document.createElementNS('http://www.w3.org/2000/svg', 'g'); l.setAttribute('class', 'kn-l');
    l.innerHTML = '<rect x="' + (t[5] - w / 2) + '" y="' + (t[6] - 15) + '" width="' + w + '" height="30" rx="15"/><text x="' + t[5] + '" y="' + (t[6] + 4.6) + '">' + t[0] + '</text>';
    labels.appendChild(l); lb[i] = l;
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('class', 'kn-ld'); p.setAttribute('pathLength', '1'); leads.appendChild(p); ld[i] = p;
    var d = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); d.setAttribute('r', '3.5'); d.setAttribute('class', 'kn-dot'); leads.appendChild(d); p.__dot = d;
  });
  function ease(k) { k = Math.max(0, Math.min(1, k)); var c = 1.4; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }
  function place(i, a) {
    var t = T[i];
    var el, lx;
    if (t[4] === 'ring') { el = ring; lx = [86, 396]; }
    else { tg[i].setAttribute('transform', 'translate(' + t[1][0] + ' ' + t[1][1] + ') rotate(' + a.toFixed(2) + ')'); el = tg[i]; lx = [t[3] * .8, 0]; }
    var sm = svg.getScreenCTM(), em = el.getScreenCTM();
    if (sm && em) { var pt = svg.createSVGPoint(); pt.x = lx[0]; pt.y = lx[1]; var mm = sm.inverse().multiply(em), q = pt.matrixTransform(mm); pt.x = 0; pt.y = 0; var o = pt.matrixTransform(mm); tip[i] = [q.x, q.y]; base[i] = [o.x, o.y]; }
    else tip[i] = [BX, BY];
  }
  function leadPath(i) {
    var t = T[i], a = tip[i], w = t[0].length * 7.3 + 30, b = base[i] || [BX, BY];
    var dx = a[0] - b[0], dy = a[1] - b[1], n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n;
    if (t[4] === 'ring') { dx = -.3; dy = 1; }
    var gap = 26 + Math.abs(dx) * w / 2 + Math.abs(dy) * 15;
    var lx = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, a[0] + dx * gap)), ly = Math.max(20, Math.min(H - 18, a[1] + dy * gap));
    if (!lpos[i] || Math.abs(lpos[i][0] - lx) > .5 || Math.abs(lpos[i][1] - ly) > .5) {
      lpos[i] = [lx, ly]; var r = lb[i].firstChild, tx = lb[i].lastChild;
      r.setAttribute('x', (lx - w / 2).toFixed(1)); r.setAttribute('y', (ly - 15).toFixed(1)); tx.setAttribute('x', lx.toFixed(1)); tx.setAttribute('y', (ly + 4.6).toFixed(1));
    }
    var ex = lx - dx * (Math.abs(dx) * w / 2 + 2), ey = ly - dy * (Math.abs(dy) * 15 + 2);
    return 'M' + ex.toFixed(1) + ' ' + ey.toFixed(1) + ' L' + a[0].toFixed(1) + ' ' + a[1].toFixed(1);
  }
  var active = -1;
  function frame(t) {
    T.forEach(function (x, i) {
      var t0 = .35 + i * .2, k = (t - t0) / .7, cl = CL[x[4]], a = cl + (x[2] - cl) * ease(k);
      place(i, k <= 0 ? cl : a);
      var shown = t > t0 + .55;
      lb[i].classList.toggle('on', shown); ld[i].setAttribute('d', leadPath(i)); ld[i].classList.toggle('on', shown);
    });
    var open = .35 + T.length * .2 + 1;
    var ai = t > open ? Math.floor((t - open) / 1.3) % T.length : -1;
    if (ai !== active) { active = ai; lb.forEach(function (l, i) { l.classList.toggle('hot', i === ai); }); ld.forEach(function (p, i) { p.classList.toggle('hot', i === ai); }); host.classList.toggle('beat', ai >= 0); }
    if (ai >= 0) {
      var k = ((t - open) % 1.3) / .9, p = ld[ai], dot = p.__dot;
      if (k <= 1 && p.getTotalLength) { var pt = p.getPointAtLength(p.getTotalLength() * k); dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y); dot.style.opacity = 1; } else dot.style.opacity = 0;
      ld.forEach(function (q, i) { if (i !== ai) q.__dot.style.opacity = 0; });
      host.classList.toggle('hit', k > .9 && k < 1.3);
    }
  }
  if (reduce) { frame(99); return; }
  var acc = 0, last = 0, raf = 0, on = false;
  function loop(ts) { acc += last ? Math.min(.1, (ts - last) / 1000) : 0; last = ts; frame(acc); raf = on ? requestAnimationFrame(loop) : 0; }
  frame(0);
  host.__frame = function (t) { acc = t; frame(t); };
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { on = es[0].isIntersecting; last = 0; if (on && !raf) raf = requestAnimationFrame(loop); }, { threshold: .2 }).observe(host);
  else { on = true; raf = requestAnimationFrame(loop); }
})();
