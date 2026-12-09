/* Live charts for the RotoSight and PiatIQ pages.
   Real working widgets instead of illustrations: a small physical model of a roto-molding cycle produces the data,
   charts have axes, ticks and hover read-outs, the PIAT peak is detected from the data, and golden-sample status is computed live.
   All numbers are sample data (labelled on screen). Runs only while on screen, stills when reduced motion is requested.
   Units: deg F, lb, USD, minutes. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var C = { or: '#f7861e', navy: '#ffffff', gr: '#111111', bl: '#9a9a9a', rd: '#c2410c', mu: '#6b6b6b', pu: '#c8c8c8', ln: 'rgba(0,0,0,.07)', ax: '#cfcfcf', tx: '#111111' }; // brand: black / grey / orange

  function S(tag, a, p) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function H(tag, cls, p, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (p) p.appendChild(e); return e; }
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function f0(n) { return Math.round(n); }
  function f1(n) { return (Math.round(n * 10) / 10).toFixed(1); }
  function money(n) { return '$' + n.toFixed(2); }

  /* ---------- the model: air temperature inside a mold over one cycle ---------- */
  var AMB = 78, TT = 44, TP = 19, GOLD = { peak: 428, tp: 19, th: 8, tc: 9.5 };
  function model(p) {
    var norm = 1 - Math.exp(-p.tp / p.th), k = 13;
    return function (t) {
      var h = AMB + (p.peak - AMB) * (1 - Math.exp(-t / p.th)) / norm;
      var c = AMB + (p.peak - AMB) * Math.exp(-(t - p.tp) / p.tc);
      return -k * Math.log(Math.exp(-h / k) + Math.exp(-c / k)); // smooth minimum: a rounded peak
    };
  }
  function gen(p, seed, noise) {
    var f = model(p), r = rng(seed), ts = [], vs = [];
    for (var t = 0; t <= TT + 1e-6; t += 0.25) { ts.push(t); vs.push(f(t) + (r() - .5) * (noise == null ? 2.2 : noise)); }
    return { ts: ts, vs: vs, p: p };
  }
  var GS = gen(GOLD, 7, 0);
  function peakOf(s, n) { var m = -1, ix = 0; for (var i = 0; i <= n; i++) if (s.vs[i] > m) { m = s.vs[i]; ix = i; } return { v: m, i: ix, t: s.ts[ix] }; }
  function cycleParams(c, ok) {
    var r = rng(c * 97 + 5), p = { peak: GOLD.peak + (r() - .5) * 8, tp: GOLD.tp + (r() - .5) * .8, th: GOLD.th, tc: GOLD.tc };
    if (!ok) { p.peak -= 26; p.tp += 2; p.th += 1.6; }
    return p;
  }

  /* ---------- plot ---------- */
  function Plot(host, o) {
    var self = this; this.o = o; this.W = o.w; this.Hh = o.h; this.m = o.m; this.x = o.x; this.y = o.y;
    this.svg = S('svg', { viewBox: '0 0 ' + o.w + ' ' + o.h, 'class': 'lw-svg', role: 'img', 'aria-label': o.label || 'Chart' }, host);
    this.gb = S('g', {}, this.svg); this.gg = S('g', {}, this.svg); this.gs = S('g', {}, this.svg); this.gt = S('g', {}, this.svg);
    this.fs = o.fs;
  }
  Plot.prototype.px = function (v) { var m = this.m; return m.l + (v - this.x[0]) / (this.x[1] - this.x[0]) * (this.W - m.l - m.r); };
  Plot.prototype.py = function (v) { var m = this.m; return this.Hh - m.b - (v - this.y[0]) / (this.y[1] - this.y[0]) * (this.Hh - m.t - m.b); };
  Plot.prototype.band = function (x0, x1, fill, layer) { var m = this.m; return S('rect', { x: this.px(x0), y: m.t, width: this.px(x1) - this.px(x0), height: this.Hh - m.t - m.b, fill: fill }, layer || this.gb); };
  Plot.prototype.text = function (x, y, s, a, layer) { var t = S('text', { x: x, y: y, 'font-size': this.fs, 'text-anchor': (a && a.anchor) || 'middle', fill: (a && a.fill) || C.mu, 'font-weight': (a && a.w) || 500 }, layer || this.gt); t.textContent = s; return t; };
  Plot.prototype.axes = function (yt, xt, yfmt, xfmt) {
    var m = this.m, self = this;
    yt.forEach(function (v) { var y = self.py(v); S('line', { x1: m.l, x2: self.W - m.r, y1: y, y2: y, stroke: C.ln, 'stroke-width': 1 }, self.gg); self.text(m.l - 5, y + self.fs * .35, yfmt ? yfmt(v) : v, { anchor: 'end' }, self.gg); });
    xt.forEach(function (v) { self.text(self.px(v), self.Hh - m.b + self.fs * 1.45, xfmt ? xfmt(v) : v, null, self.gg); });
    S('line', { x1: m.l, x2: m.l, y1: m.t, y2: this.Hh - m.b, stroke: C.ax, 'stroke-width': 1 }, this.gg);
    S('line', { x1: m.l, x2: this.W - m.r, y1: this.Hh - m.b, y2: this.Hh - m.b, stroke: C.ax, 'stroke-width': 1 }, this.gg);
  };
  Plot.prototype.path = function (stroke, w, dash, layer) { return S('path', { fill: 'none', stroke: stroke, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'stroke-dasharray': dash || 'none' }, layer || this.gs); };
  Plot.prototype.set = function (el, ts, vs, n) { var d = '', i; for (i = 0; i <= n && i < ts.length; i++) d += (i ? 'L' : 'M') + this.px(ts[i]).toFixed(1) + ' ' + this.py(vs[i]).toFixed(1); el.setAttribute('d', d); };
  Plot.prototype.tip = function (host, fn) {
    var self = this, tip = H('div', 'lw-tip', host), cross = S('line', { y1: this.m.t, y2: this.Hh - this.m.b, stroke: '#111', 'stroke-width': 1, 'stroke-dasharray': '3 3', opacity: 0 }, this.gt);
    function out() { tip.style.opacity = 0; cross.setAttribute('opacity', 0); }
    this.svg.addEventListener('pointermove', function (e) {
      var r = self.svg.getBoundingClientRect(), vx = (e.clientX - r.left) / r.width * self.W, m = self.m;
      var t = self.x[0] + (vx - m.l) / (self.W - m.l - m.r) * (self.x[1] - self.x[0]);
      if (t < self.x[0] || t > self.x[1]) return out();
      var html = fn(t); if (!html) return out();
      tip.innerHTML = html; tip.style.opacity = 1;
      var hr = host.getBoundingClientRect(), left = clamp(e.clientX - hr.left, 60, hr.width - 60);
      tip.style.left = left + 'px'; tip.style.top = ((self.py(self.y[1]) / self.Hh) * r.height + 8) + 'px';
      cross.setAttribute('x1', self.px(t)); cross.setAttribute('x2', self.px(t)); cross.setAttribute('opacity', .5);
    });
    this.svg.addEventListener('pointerleave', out);
  };

  /* ---------- shell ---------- */
  function shell(host, title, big, extra) {
    host.innerHTML = '';
    host.classList.add(big ? 'lw-big' : 'lw-sm');
    var hd = H('div', 'lw-hd', host, '<i class="lw-led"></i><span class="lw-t">' + title + '</span><span class="lw-s">Sample data</span>');
    var body = H('div', 'lw-body', host);
    var ft = H('div', 'lw-ft', host);
    return { hd: hd, body: body, ft: ft };
  }
  function chip(cls, html) {
    var m = /^(.*?)<b>(.*?)<\/b>(.*)$/.exec(html);
    if (m) return '<span class="lw-k ' + cls + '"><small>' + m[1].trim() + '</small><b>' + m[2] + '</b></span>';
    return '<span class="lw-st ' + cls + '">' + html + '</span>';
  }
  function steps(host, sel) { var root = host.closest('.pd, .pc, .ra'); return root ? [].slice.call(root.querySelectorAll(sel + ' li')) : []; }
  function setStep(list, n) { list.forEach(function (li, i) { li.classList.toggle('lw-on', i === n); }); }

  /* ---------- temperature widgets ---------- */
  function tempWidget(host, mode, big) {
    var T = { cycle: 'Cycle trace', golden: 'Golden-sample check', channels: 'Mold channels', capture: 'Golden sample recorder', curve: 'PiatIQ cycle chart' }[mode];
    var sh = shell(host, T, big);
    var nar = host.clientWidth > 0 && host.clientWidth < 520; // phones: a narrower drawing so the text stays readable
    var P = new Plot(sh.body, big ? (nar ? { w: 380, h: 270, m: { l: 36, t: 20, r: 8, b: 50 }, fs: 11, x: [0, TT], y: [60, 480], label: T } : { w: 780, h: 236, m: { l: 40, t: 20, r: 12, b: 46 }, fs: 10.5, x: [0, TT], y: [60, 480], label: T }) : { w: 320, h: 170, m: { l: 28, t: 10, r: 6, b: 34 }, fs: 8, x: [0, TT], y: [60, 480], label: T });
    P.band(0, TP, 'rgba(255,154,61,.07)'); P.band(TP, TT, 'rgba(0,0,0,.035)');
    P.axes([100, 200, 300, 400], [0, 10, 20, 30, 40], function (v) { return v; }, function (v) { return v; });
    var st1 = P.text(P.px(TP / 2), P.Hh - P.m.b + P.fs * 2.9, 'HEATING', { fill: '#c25e00', w: 700 }), st2 = P.text(P.px((TP + TT) / 2), P.Hh - P.m.b + P.fs * 2.9, 'COOLING', { fill: '#6b6b6b', w: 700 }); st1.setAttribute('letter-spacing', '.12em'); st2.setAttribute('letter-spacing', '.12em');
    if (big) { P.text(P.m.l, P.m.t - 8, 'Internal air temperature (°F)', { anchor: 'start', fill: C.tx, w: 600 }); P.text(P.W - P.m.r, P.Hh - 2, 'Cycle time (min)', { anchor: 'end' }); }
    var useGold = mode === 'golden' || mode === 'curve' || mode === 'capture';
    var gband, gline, gl, win = 9;
    if (useGold) {
      gband = S('path', { fill: 'rgba(247,134,30,.10)', stroke: 'none' }, P.gs);
      var d = '', i; for (i = 0; i < GS.ts.length; i++) d += (i ? 'L' : 'M') + P.px(GS.ts[i]).toFixed(1) + ' ' + P.py(GS.vs[i] + win).toFixed(1);
      for (i = GS.ts.length - 1; i >= 0; i--) d += 'L' + P.px(GS.ts[i]).toFixed(1) + ' ' + P.py(GS.vs[i] - win).toFixed(1);
      gband.setAttribute('d', d + 'Z');
      gline = P.path(C.gr, big ? 1.5 : 1.2, '5 4'); P.set(gline, GS.ts, GS.vs, GS.ts.length);
      gl = P.text(P.px(31), P.py(GS.vs[Math.round(31 / .25)] + win) - 10, 'Golden sample', { anchor: 'start', fill: C.gr, w: 600 });
    }
    if (mode === 'curve') { // approved peak window
      var pk = peakOf(GS, GS.ts.length - 1).v;
      S('rect', { x: P.m.l, y: P.py(pk + 12), width: P.W - P.m.l - P.m.r, height: P.py(pk - 12) - P.py(pk + 12), fill: 'rgba(247,134,30,.08)', stroke: C.gr, 'stroke-dasharray': '3 3', 'stroke-width': .8 }, P.gb);
      P.text(P.W - P.m.r - 12, P.py(pk + 12) + P.fs * 1.25, 'Approved peak window', { anchor: 'end', fill: C.gr, w: 600 }, P.gb);
    }
    var chans = [{ n: 'CH 1', col: C.or, d: { peak: 0, tp: 0 } }, { n: 'CH 2', col: C.bl, d: { peak: -3, tp: .1 } }, { n: 'CH 3', col: C.pu, d: { peak: 4, tp: .3 } }, { n: 'CH 4', col: C.rd, d: { peak: -38, tp: 2.4 } }];
    var lines = [], runs = [];
    if (mode === 'channels') chans.forEach(function (c) { lines.push(P.path(c.col, big ? 1.8 : 1.4)); });
    else { lines.push(P.path(C.or, big ? 2.1 : 1.6)); lines[0].setAttribute('class', 'lw-glow'); }
    var head = S('circle', { r: big ? 3.6 : 2.8, fill: '#fff', stroke: C.or, 'stroke-width': 1.8 }, P.gt);
    var pkC = S('circle', { r: big ? 5.5 : 4, fill: 'rgba(255,154,61,.25)', stroke: C.or, 'stroke-width': 1.4, opacity: 0 }, P.gt), pkT = S('g', { opacity: 0 }, P.gt);
    var pkR = S('rect', { rx: big ? 9 : 7, height: big ? 18 : 13, width: big ? 112 : 62, fill: C.or }, pkT), pkX = P.text(0, 0, '', { fill: '#ffffff', w: 800 }, pkT); pkX.setAttribute('font-size', big ? P.fs - .5 : P.fs - .6);
    var rec = host.querySelector('.lw-rec');
    var stepsL = mode === 'capture' ? steps(host, '.pd-steps') : mode === 'curve' ? steps(host, '.pc-steps') : [];
    var cyc = -1, cur = null, period = mode === 'capture' ? 23 : 13, drawT = mode === 'capture' ? 10 : 9, phase = 'a', gdone = false;

    function build(c) {
      if (mode === 'channels') { runs = chans.map(function (ch, k) { var r = rng(c * 13 + k), p = { peak: GOLD.peak + ch.d.peak + (r() - .5) * 4, tp: GOLD.tp + ch.d.tp, th: GOLD.th + (k === 3 ? 2 : 0), tc: GOLD.tc }; return gen(p, c * 5 + k); }); cur = runs[0]; }
      else if (mode === 'capture') { cur = gen(GOLD, 31 + c, 2.4); }
      else cur = gen(cycleParams(c, mode === 'cycle' || (c % 4) !== 3), c * 11 + 3);
    }
    function frame(lt) {
      var c = Math.floor(lt / period), t = lt - c * period;
      if (c !== cyc) { cyc = c; build(c); gdone = false; }
      var isB = mode === 'capture' && t >= 12; // compare phase
      if (mode === 'capture') { if (t < 12) { phase = 'a'; } else if (phase === 'a') { phase = 'b'; cur = gen(cycleParams(c + 1, (c % 2) === 0), 91 + c); } }
      var tt = mode === 'capture' ? (isB ? t - 12 : t) : t, dur = mode === 'capture' ? (isB ? 9 : drawT) : drawT;
      var prog = clamp(tt / dur, 0, 1), n = Math.round(prog * (cur.ts.length - 1));
      if (reduce) { prog = 1; n = cur.ts.length - 1; }
      var hv = cur.vs[n];
      // series
      if (mode === 'channels') runs.forEach(function (s, k) { P.set(lines[k], s.ts, s.vs, n); }); else P.set(lines[0], cur.ts, cur.vs, n);
      if (mode === 'capture') { lines[0].setAttribute('stroke', isB ? C.or : '#111'); var gv = isB ? 1 : 0; gband.setAttribute('opacity', gv); gline.setAttribute('opacity', gv); gl.setAttribute('opacity', gv); }
      head.setAttribute('cx', P.px(cur.ts[n])); head.setAttribute('cy', P.py(hv)); head.setAttribute('opacity', prog >= 1 && !reduce ? .0 : 1);
      // PIAT peak, found from the data
      var pk = peakOf(cur, n), conf = (pk.v - hv) > 6 || prog >= 1;
      var show = (mode !== 'channels') && conf && (mode !== 'capture' || isB || t > 3);
      pkC.setAttribute('opacity', show ? 1 : 0); pkT.setAttribute('opacity', show ? 1 : 0);
      if (show) {
        pkC.setAttribute('cx', P.px(pk.t)); pkC.setAttribute('cy', P.py(pk.v));
        var lab = (big ? 'PIAT PEAK · ' : 'PIAT ') + f0(pk.v) + ' °F', w = big ? (nar ? 108 : 112) : 62, x0 = clamp(P.px(pk.t) - w / 2, P.m.l, P.W - P.m.r - w), y0 = Math.max(P.m.t + 2, P.py(pk.v) - (big ? 30 : 22));
        pkR.setAttribute('x', x0); pkR.setAttribute('y', y0); pkR.setAttribute('width', w); pkX.setAttribute('x', x0 + w / 2); pkX.setAttribute('y', y0 + (big ? 12.4 : 9.2)); pkX.textContent = lab;
      }
      // footer / status
      var html = '', ok = true, dev = 0;
      if (useGold) { for (var i = 0; i <= n; i++) dev = Math.max(dev, Math.abs(cur.vs[i] - GS.vs[i])); ok = dev <= win + 2; }
      if (mode === 'cycle') {
        var ct = null; for (var j = pk.i; j <= n; j++) if (cur.vs[j] <= 200) { ct = cur.ts[j] - pk.t; break; }
        html = chip('', 'PIAT peak <b>' + (conf ? f0(pk.v) : '…') + ' °F</b>') + chip('', 'Heat <b>' + (conf ? f1(pk.t) : f1(cur.ts[n])) + ' min</b>') + chip('', 'Cool to 200 °F <b>' + (ct != null ? f1(ct) + ' min' : '…') + '</b>');
      } else if (mode === 'golden') {
        html = chip(prog < .08 ? '' : ok ? 'ok' : 'bad', prog < .08 ? 'Comparing…' : ok ? '✓ Within golden window' : '✗ Outside golden window') + chip('', 'Cycle <b>#' + (1240 + cyc) + '</b>') + chip('', 'Δ <b>' + (hv - GS.vs[n] >= 0 ? '+' : '') + f0(hv - GS.vs[n]) + ' °F</b>');
      } else if (mode === 'channels') {
        html = chans.map(function (ch, k) { return '<span class="lw-k" style="--c:' + ch.col + '"><small><i></i>' + ch.n + '</small><b>' + f0(runs[k].vs[n]) + ' °F</b></span>'; }).join('');
        var gap = runs[0].vs[n] - runs[3].vs[n];
        if (gap > 22 && n > 40) html += chip('bad', '⚠ CH 4 runs cold · −' + f0(gap) + ' °F');
      } else if (mode === 'capture') {
        if (rec) rec.innerHTML = isB ? '<i class="ok"></i>Production cycle vs golden' : '<i></i>REC · Golden sample, approved part';
        html = isB ? chip(prog < .08 ? '' : ok ? 'ok' : 'bad', prog < .08 ? 'Comparing…' : ok ? '✓ Within golden window' : '✗ Outside golden window') + chip('', 'Golden peak <b>' + f0(peakOf(GS, GS.ts.length - 1).v) + ' °F</b>')
          : chip('rec', '● Recording') + chip('', 'Heat <b>' + f1(Math.min(cur.ts[n], pk.t || 0)) + ' min</b>') + chip('', 'Peak <b>' + f0(pk.v) + ' °F</b>');
        setStep(stepsL, isB ? 3 : (prog < .55 ? 1 : 2) - (prog < .08 ? 1 : 0));
      } else if (mode === 'curve') {
        html = chip(prog < .08 ? '' : ok ? 'ok' : 'bad', prog < .08 ? 'Comparing…' : ok ? '✓ Peak inside the approved window' : '✗ Peak outside the approved window') + chip('', 'Cycle <b>#' + (1240 + cyc) + '</b>') + chip('', 'PIAT <b>' + (conf ? f0(pk.v) : '…') + ' °F</b>');
        setStep(stepsL, prog < .6 ? 0 : (prog < .78 ? 1 : 2));
      }
      if (sh.ft.__h !== html) { sh.ft.innerHTML = html; sh.ft.__h = html; }
    }
    P.tip(sh.body, function (t) {
      if (!cur) return null; var i = clamp(Math.round(t / .25), 0, cur.ts.length - 1), s = '<b>' + f1(cur.ts[i]) + ' min</b>';
      if (mode === 'channels') return s + chans.map(function (c, k) { return '<br><span style="color:' + c.col + '">●</span> ' + c.n + ' ' + f0(runs[k].vs[i]) + ' °F'; }).join('');
      s += '<br>Cycle ' + f0(cur.vs[i]) + ' °F'; if (useGold) s += '<br>Golden ' + f0(GS.vs[i]) + ' °F · Δ ' + f0(cur.vs[i] - GS.vs[i]); return s;
    });
    if (mode === 'capture' && big) { var r = H('div', 'lw-rec', sh.hd); r.innerHTML = '<i></i>REC · Golden sample, approved part'; sh.hd.insertBefore(r, sh.hd.children[1]); rec = r; }
    return { period: period, frame: frame, still: 17 };
  }

  /* ---------- Cure is a guess ---------- */
  function guessWidget(host, big) {
    var sh = shell(host, 'Air inside the mold', big);
    sh.body.innerHTML = '<div class="lw-tabs"><button type="button" data-s="0" class="on">Without PiatIQ</button><button type="button" data-s="1">With PiatIQ</button></div>' +
      '<div class="lw-gs"><div class="lw-tile"><small>Oven timer</small><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="none" stroke="#ececec" stroke-width="7"/><circle class="gr-ring" cx="50" cy="50" r="40" fill="none" stroke="' + C.or + '" stroke-width="7" stroke-linecap="round" pathLength="1" stroke-dasharray="1" transform="rotate(-90 50 50)"/></svg><b class="gr-time">42:00</b><em>Fixed time</em></div>' +
      '<div class="lw-tile gr-air"><small>Air temp inside the mold</small><div class="gr-q">?</div><svg class="gr-spark" viewBox="0 0 160 60"><path class="gr-p" fill="none" stroke="' + C.or + '" stroke-width="2" stroke-linecap="round"/></svg><b class="gr-val">—</b><em class="gr-note">Never measured</em></div></div>';
    var tabs = sh.body.querySelectorAll('.lw-tabs button'), ring = sh.body.querySelector('.gr-ring'), tm = sh.body.querySelector('.gr-time'), air = sh.body.querySelector('.gr-air'), val = sh.body.querySelector('.gr-val'), note = sh.body.querySelector('.gr-note'), sp = sh.body.querySelector('.gr-p');
    var state = 0, hold = 0, last = -1;
    function setState(s) { state = s; [].forEach.call(tabs, function (b, i) { b.classList.toggle('on', i === s); }); air.classList.toggle('meas', s === 1); note.textContent = s ? 'Probe reads it every cycle' : 'Never measured'; sh.ft.innerHTML = s ? chip('ok', '✓ Measured part by part') : chip('bad', 'Cure is a guess'); }
    [].forEach.call(tabs, function (b, i) { b.addEventListener('click', function () { setState(i); hold = performance.now() + 14000; }); });
    var G = gen(GOLD, 5, 1.2);
    function frame(lt) {
      var now = performance.now(); var s = hold > now ? state : (Math.floor(lt / 7) % 2); if (s !== state || last < 0) setState(s); last = lt;
      var secs = (lt % 7); var sim = secs / 7 * TT, n = clamp(Math.round(sim / .25), 0, G.ts.length - 1);
      ring.setAttribute('stroke-dashoffset', (1 - ((lt * 0.09) % 1)).toFixed(3)); // the timer just runs
      var left = Math.max(0, 42 * 60 - Math.floor((lt % 7) * 100)); tm.textContent = ('0' + Math.floor(left / 60)).slice(-2) + ':' + ('0' + (left % 60)).slice(-2);
      if (state === 1) { var d = '', i; for (i = 0; i <= n; i++) d += (i ? 'L' : 'M') + (i / (G.ts.length - 1) * 156 + 2).toFixed(1) + ' ' + (56 - (G.vs[i] - 60) / 400 * 50).toFixed(1); sp.setAttribute('d', d); val.textContent = f0(G.vs[n]) + ' °F'; } else { sp.setAttribute('d', ''); val.textContent = '—'; }
    }
    return { period: 14, frame: frame, still: 9 };
  }

  /* ---------- RotoSight: arms, stages, cost ---------- */
  function barWidget(host, kind) {
    var isArms = kind === 'arms', title = isArms ? 'Arm loading (lb)' : 'Cost per part by mold (USD)';
    var sh = shell(host, title, false);
    var nar = host.clientWidth > 0 && host.clientWidth < 420, W = nar ? 330 : 520, Hh = nar ? 190 : 176, m = nar ? { l: 30, t: 18, r: 44, b: 22 } : { l: 34, t: 20, r: 52, b: 24 };
    var P = new Plot(sh.body, { w: W, h: Hh, m: m, fs: nar ? 10 : 9.5, x: [0, 1], y: isArms ? [0, 140] : [0, 8], label: title });
    P.axes(isArms ? [0, 40, 80, 120] : [0, 2, 4, 6, 8], [], function (v) { return isArms ? v : '$' + v; });
    var vl = [];
    var n = isArms ? 4 : 6, bw = (W - m.l - m.r) / n, bars = [], labs = [], cur = [], tgt = [];
    for (var i = 0; i < n; i++) {
      bars.push(S('rect', { rx: 3, width: Math.min(bw * .42, 46), x: m.l + i * bw + bw / 2 - Math.min(bw * .42, 46) / 2 }, P.gs)); labs.push(P.text(m.l + i * bw + bw / 2, Hh - m.b + 13, (isArms ? 'A' : 'M-0') + (i + 1), null, P.gg)); vl.push(P.text(m.l + i * bw + bw / 2, 0, '', { fill: C.tx, w: 700 }, P.gs)); cur.push(isArms ? 70 : 4.6); tgt.push(isArms ? 70 : 4.6);
    }
    var avg = S('line', { x1: m.l, x2: W - m.r, stroke: C.tx, 'stroke-width': 1, 'stroke-dasharray': '4 3', opacity: .8 }, P.gs), avgT = P.text(W - m.r + 5, 0, '', { anchor: 'start', fill: C.tx, w: 600 }, P.gs);
    var sets = isArms ? [[118, 62, 38, 60], [72, 70, 74, 70]] : null, ci = -1, r = rng(11);
    function frame(lt) {
      var period = isArms ? 11 : 4, k = Math.floor(lt / period);
      if (k !== ci) { ci = k; if (isArms) tgt = sets[k % 2].slice(); else tgt = tgt.map(function () { return 3.1 + r() * 3.2; }); }
      for (var i = 0; i < n; i++) { cur[i] += (tgt[i] - cur[i]) * (reduce ? 1 : .09); }
      var mean = cur.reduce(function (a, b) { return a + b; }, 0) / n, price = isArms ? mean : 4.6, bad = [];
      for (i = 0; i < n; i++) {
        var v = cur[i], y = P.py(v), over = isArms ? (v - mean) / mean > .18 : v > price + .6, under = !isArms && v < price - .6;
        bars[i].setAttribute('y', y); bars[i].setAttribute('height', Math.max(1, P.py(0) - y)); vl[i].setAttribute('y', y - 4); vl[i].textContent = isArms ? f0(v) : money(v).replace('.00', ''); bars[i].setAttribute('fill', over ? C.rd : (isArms ? C.or : (under ? C.bl : C.or)));
        if (over) bad.push(i);
      }
      avg.setAttribute('y1', P.py(price)); avg.setAttribute('y2', P.py(price)); avgT.setAttribute('y', P.py(price) + 3); avgT.textContent = isArms ? 'avg ' + f0(mean) + ' lb' : 'priced ' + money(price);
      var lo = Math.min.apply(null, cur), hi = Math.max.apply(null, cur), html;
      if (isArms) { var imb = (hi - lo) / mean * 100; html = imb > 25 ? chip('bad', 'Unbalanced · A' + (cur.indexOf(hi) + 1) + ' +' + f0((hi - mean) / mean * 100) + '% over average') : chip('ok', '✓ Balanced · within ' + f0(Math.max(imb / 2, 3)) + '%'); if (imb > 25) html += chip('', 'Move <b>' + f0(hi - mean) + ' lb</b> to A' + (cur.indexOf(lo) + 1)); }
      else html = chip('bad', 'Real cost <b>' + money(lo) + ' – ' + money(hi) + '</b>') + chip('', 'Spread <b>' + money(hi - lo) + '</b> per part');
      if (sh.ft.__h !== html) { sh.ft.innerHTML = html; sh.ft.__h = html; }
    }
    P.tip(sh.body, function (t) { var i = clamp(Math.floor(t * n), 0, n - 1); return isArms ? '<b>Arm ' + (i + 1) + '</b><br>' + f0(cur[i]) + ' lb' : '<b>Mold M-0' + (i + 1) + '</b><br>' + money(cur[i]) + ' per part<br>' + (cur[i] > 4.6 ? '+' : '−') + money(Math.abs(cur[i] - 4.6)) + ' vs priced'; });
    return { period: 1000, frame: frame, still: 2 };
  }

  function stagesWidget(host) {
    var sh = shell(host, 'Part journey', false);
    var names = ['Load', 'Heat', 'Cool', 'Unload', 'Customer'];
    sh.body.innerHTML = '<div class="lw-pipe">' + names.map(function (n, i) { return '<div class="lw-node" data-i="' + i + '"><i></i><b>' + n + '</b><small>no record</small></div>'; }).join('') + '<span class="lw-tok"></span></div><div class="lw-log"></div>';
    var nodes = sh.body.querySelectorAll('.lw-node'), tok = sh.body.querySelector('.lw-tok'), log = sh.body.querySelector('.lw-log');
    function frame(lt) {
      var t = lt % 12, pos = clamp(t / 7, 0, 1) * 4, late = t > 7.4;
      tok.style.left = (10 + pos * 20) + '%'; tok.classList.toggle('bad', late);
      [].forEach.call(nodes, function (n, i) { n.classList.toggle('done', pos >= i - .01); n.classList.toggle('bad', late && i === 4); });
      var day = late ? 9 : Math.floor(pos * 2.2);
      var html = late ? chip('bad', 'Defect found at the customer · day ' + day) + chip('', 'Cycle data: <b>none</b>') : chip('', 'Day <b>' + day + '</b>') + chip('', 'Readings kept: <b>0</b>');
      if (sh.ft.__h !== html) { sh.ft.innerHTML = html; sh.ft.__h = html; }
      log.innerHTML = late ? '<span class="bad">Warped part returned. Which arm? Which cycle? Nobody can say.</span>' : '<span>Nothing is recorded as the part moves through the stages.</span>';
    }
    return { period: 12, frame: frame, still: 9 };
  }

  /* ---------- RotoSight Autopilot cut-off ---------- */
  function cutoffWidget(host) {
    var sh = shell(host, 'RotoSight Autopilot · arm temperature', true), CUT = 400, nar = host.clientWidth > 0 && host.clientWidth < 520;
    var P = new Plot(sh.body, nar ? { w: 380, h: 300, m: { l: 36, t: 22, r: 8, b: 74 }, fs: 11, x: [0, TT], y: [60, 480], label: 'RotoSight Autopilot arm temperature, oven cut-off and fan PWM' } : { w: 780, h: 250, m: { l: 40, t: 22, r: 12, b: 72 }, fs: 10.5, x: [0, TT], y: [60, 480], label: 'RotoSight Autopilot arm temperature, oven cut-off and fan PWM' });
    P.band(0, TP, 'rgba(255,154,61,.07)'); P.band(TP, TT, 'rgba(0,0,0,.035)'); P.axes([100, 200, 300, 400], [0, 10, 20, 30, 40]);
    P.text(P.m.l, P.m.t - 8, 'Arm temperature (°F)', { anchor: 'start', fill: C.tx, w: 600 }); P.text(P.W - P.m.r, P.m.t - 8, 'Cycle time (min)', { anchor: 'end' });
    S('line', { x1: P.m.l, x2: P.W - P.m.r, y1: P.py(CUT), y2: P.py(CUT), stroke: C.mu, 'stroke-width': 1, 'stroke-dasharray': '4 3' }, P.gs); P.text(P.W - P.m.r - 4, P.py(CUT) + P.fs * 1.4, 'Cut-off target ' + CUT + ' °F', { anchor: 'end', fill: C.tx, w: 600 }, P.gs);
    var line = P.path(C.or, 2.1); line.setAttribute('class', 'lw-glow'); var head = S('circle', { r: 3.6, fill: '#fff', stroke: C.or, 'stroke-width': 1.8 }, P.gt), cv = S('line', { y1: P.m.t, y2: P.Hh - P.m.b, stroke: C.gr, 'stroke-width': 1.2, 'stroke-dasharray': '3 3', opacity: 0 }, P.gs);
    var pill = S('g', { opacity: 0 }, P.gt), pr = S('rect', { rx: 9, width: 100, height: 18, fill: C.gr }, pill), pt = P.text(0, 0, 'OVEN CUT-OFF', { fill: '#ffffff', w: 800 }, pill); pt.setAttribute('font-size', P.fs - .5);
    var pwmB = P.Hh - 6, pwmH = 20; P.text(P.m.l, pwmB - pwmH - 6, 'Fan PWM', { anchor: 'start', fill: C.tx, w: 600 });
    var pw = [], N = 64; for (var i = 0; i < N; i++) pw.push(S('rect', { x: P.px(i / N * TT) + 1, width: (P.W - P.m.l - P.m.r) / N - 2, y: pwmB, height: 0, rx: 1.5, fill: C.bl }, P.gs));
    var s = gen({ peak: 426, tp: 20, th: 8, tc: 10 }, 17, 1.6), ts = steps(host, '.ra-steps'), cutI = null;
    for (i = 0; i < s.vs.length; i++) if (s.vs[i] >= CUT && cutI == null) cutI = i;
    var tcut = s.ts[cutI];
    function frame(lt) {
      var t = lt % 14, prog = clamp(t / 10.5, 0, 1), n = Math.round(prog * (s.ts.length - 1)); if (reduce) { n = s.ts.length - 1; prog = 1; }
      P.set(line, s.ts, s.vs, n); head.setAttribute('cx', P.px(s.ts[n])); head.setAttribute('cy', P.py(s.vs[n]));
      var off = n >= cutI, v = s.vs[n];
      cv.setAttribute('opacity', off ? 1 : 0); cv.setAttribute('x1', P.px(tcut)); cv.setAttribute('x2', P.px(tcut));
      pill.setAttribute('opacity', off ? 1 : 0); var x0 = clamp(P.px(tcut) - 50, P.m.l, P.W - P.m.r - 100); pr.setAttribute('x', x0); var py0 = Math.max(P.m.t + 2, P.py(CUT) - 40); pr.setAttribute('y', py0); pt.setAttribute('x', x0 + 50); pt.setAttribute('y', py0 + 12.4);
      for (var i = 0; i < N; i++) { var ti = i / N * TT, idx = Math.round(ti / .25), act = off && idx <= n && ti > tcut - .1; var duty = act ? clamp((s.vs[idx] - 150) / (CUT + 20 - 150), .12, 1) : 0; pw[i].setAttribute('height', f0(duty * pwmH)); pw[i].setAttribute('y', pwmB - f0(duty * pwmH)); }
      var duty2 = off ? clamp((v - 150) / (CUT + 20 - 150), .12, 1) : 0;
      var html = chip('', 'Arm temp <b>' + f0(v) + ' °F</b>') + chip(off ? 'ok' : 'rec', off ? 'Oven <b>OFF</b>' : 'Oven <b>ON</b>') + chip('', 'Fan PWM <b>' + f0(duty2 * 100) + '%</b>');
      if (sh.ft.__h !== html) { sh.ft.innerHTML = html; sh.ft.__h = html; }
      setStep(ts, !off ? 0 : (v > 250 ? 1 : 2));
    }
    P.tip(sh.body, function (t) { var i = clamp(Math.round(t / .25), 0, s.ts.length - 1); return '<b>' + f1(s.ts[i]) + ' min</b><br>Arm ' + f0(s.vs[i]) + ' °F<br>Oven ' + (s.ts[i] >= tcut ? 'OFF' : 'ON'); });
    return { period: 14, frame: frame, still: 12 };
  }

  /* ---------- the golden sample feeds every arm, mold and cycle ---------- */
  function mapWidget(host) {
    host.innerHTML = '';
    host.classList.add('lw-map');
    var a = H('div', 'lw-mapg', host);
    a.innerHTML = '<div class="lw-gcard"><small>Golden sample</small><svg viewBox="0 0 160 90"><path class="gm-p" fill="none" stroke="' + C.gr + '" stroke-width="2" stroke-linecap="round"/><circle class="gm-pk" r="4" fill="rgba(255,154,61,.3)" stroke="' + C.or + '" stroke-width="1.6"/></svg><b>Peak <span class="gm-v"></span> °F</b><em>Sample data</em></div>' +
      '<div class="lw-cards"><div class="lw-card"><h3>Every arm</h3><ul class="gm-arms"></ul></div><div class="lw-card"><h3>Every mold</h3><ul class="gm-molds"></ul></div><div class="lw-card"><h3>Every cycle</h3><div class="gm-cyc"></div><p class="gm-rate"></p></div></div>';
    var path = a.querySelector('.gm-p'), pk = a.querySelector('.gm-pk'), pv = a.querySelector('.gm-v'), arms = a.querySelector('.gm-arms'), molds = a.querySelector('.gm-molds'), cy = a.querySelector('.gm-cyc'), rate = a.querySelector('.gm-rate');
    var d = '', i; for (i = 0; i < GS.ts.length; i++) d += (i ? 'L' : 'M') + (4 + GS.ts[i] / TT * 152).toFixed(1) + ' ' + (82 - (GS.vs[i] - 60) / 420 * 70).toFixed(1); path.setAttribute('d', d);
    var P0 = peakOf(GS, GS.ts.length - 1); pk.setAttribute('cx', 4 + P0.t / TT * 152); pk.setAttribute('cy', 82 - (P0.v - 60) / 420 * 70); pv.textContent = f0(P0.v);
    var hist = [], last = -1; for (var hj = 0; hj < 9; hj++) hist.push(hj % 5 !== 3); // start with a full strip of cycles
    function frame(lt) {
      var k = Math.floor(lt / 2.4); if (k === last && arms.children.length) return; last = k;
      var r = rng(k * 31 + 2), bad = (k % 5) === 3;
      var armH = ''; for (i = 0; i < 4; i++) { var pkv = GOLD.peak + (r() - .5) * 10 - (bad && i === 2 ? 28 : 0), ok = Math.abs(pkv - P0.v) <= 11; armH += '<li><span>Arm ' + (i + 1) + '</span><b>' + f0(pkv) + ' °F</b>' + chip(ok ? 'ok' : 'bad', ok ? '✓' : '✗') + '</li>'; }
      arms.innerHTML = armH;
      var mH = ''; for (i = 0; i < 3; i++) mH += '<li><span>Mold M-0' + (i + 1) + '</span><b>Reference ' + f0(P0.v + (i - 1) * 3) + ' °F</b>' + chip('ok', 'Own golden') + '</li>'; molds.innerHTML = mH;
      hist.push(!bad); if (hist.length > 10) hist.shift();
      cy.innerHTML = hist.map(function (ok) { return '<i class="' + (ok ? 'ok' : 'bad') + '"></i>'; }).join('');
      var okN = hist.filter(Boolean).length; rate.innerHTML = 'Last ' + hist.length + ' cycles: <b>' + okN + ' within the golden window</b>';
    }
    return { period: 1000, frame: frame, still: 30 };
  }

  /* ---------- runner ---------- */
  var widgets = [];
  function add(host, w) { w.host = host; w.on = false; w.t0 = performance.now(); w.acc = 0; widgets.push(w); if (reduce) w.frame(w.still); else w.frame(0); }
  var raf = 0, lastTs = 0;
  function loop(ts) {
    var any = false;
    widgets.forEach(function (w) { if (!w.on) return; any = true; w.acc += Math.min(0.1, (ts - (w.last || ts)) / 1000); w.last = ts; w.frame(w.acc); });
    raf = any ? requestAnimationFrame(loop) : 0;
  }
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { var w = e.target.__w; if (!w) return; w.on = e.isIntersecting && !reduce; w.last = 0; });
    if (!raf && widgets.some(function (w) { return w.on; })) raf = requestAnimationFrame(loop);
  }, { threshold: 0.12 }) : null;

  [].forEach.call(document.querySelectorAll('[data-lw]'), function (host) {
    var k = host.getAttribute('data-lw'), w;
    try {
      if (k === 'cycle') w = tempWidget(host, 'cycle', false);
      else if (k === 'golden') w = tempWidget(host, 'golden', false);
      else if (k === 'channels') w = tempWidget(host, 'channels', false);
      else if (k === 'capture') w = tempWidget(host, 'capture', true);
      else if (k === 'curve') w = tempWidget(host, 'curve', true);
      else if (k === 'guess') w = guessWidget(host, true);
      else if (k === 'guess-s') w = guessWidget(host, false);
      else if (k === 'arms') w = barWidget(host, 'arms');
      else if (k === 'cost') w = barWidget(host, 'cost');
      else if (k === 'stages') w = stagesWidget(host);
      else if (k === 'cutoff') w = cutoffWidget(host);
      else if (k === 'map') w = mapWidget(host);
    } catch (err) { if (window.console) console.error('live widget', k, err); return; }
    if (!w) return;
    host.__w = w; add(host, w);
    if (io) io.observe(host); else { w.on = !reduce; }
  });
  if (!io && !reduce && widgets.length) raf = requestAnimationFrame(loop);
})();
