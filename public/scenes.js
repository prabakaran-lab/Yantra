/* Story scenes for product sections (same look as the Home "Three ways" cards: ways-motion.css + scenes.css).
   A host <div data-scene="name"> becomes a light card with a header, an animated SVG scene and a one-line footer.
   Every scene is a 12 s story (problem -> Yantra acts -> result), sample data, real product photos.
   Runs only while on screen; a still frame for prefers-reduced-motion. Classes inside scenes are prefixed z-. */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(k) { k = clamp(k, 0, 1); return k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
  function lerp(a, b, k) { return a + (b - a) * ease(k); }
  function tog(el, c, on) { if (el && el.classList.contains(c) !== on) el.classList.toggle(c, on); }
  function txt(el, s) { if (el && el.textContent !== s) el.textContent = s; }
  function head(title, n) { return '<div class="wsc-hd"><i class="wsc-led"></i><b>' + title + '</b><span class="wsc-n">' + n + '</span></div>'; }
  function svg(label, body, W) { return '<svg class="wsc-svg" viewBox="0 0 ' + (W || 400) + ' 222" role="img" aria-label="' + label + '">' + body + '</svg>'; }
  /* machine photo that fits a box, standing on y = bottom, centred on cx */
  var IMG = { cnc: 1.3, 'injection-molding': 2.308, laser: 1.463, 'press-brake': 1.327, 'die-casting': 2.036, rotomolding: 1.327, gateway: 1.176 };
  function photo(name, cx, bottom, maxW, maxH, cls) {
    var r = IMG[name], w = maxW, h = w / r; if (h > maxH) { h = maxH; w = h * r; }
    return '<image href="/img/scene/' + name + '.webp" x="' + (cx - w / 2).toFixed(1) + '" y="' + (bottom - h).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" class="' + (cls || 'z-img') + '"/>';
  }
  function shadow(cx, y, rx) { return '<ellipse cx="' + cx + '" cy="' + y + '" rx="' + rx + '" ry="4" fill="transparent" class="z-glow"/>'; }
  var STEEL = '<linearGradient id="%-st" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfbfb"/><stop offset=".55" stop-color="#d6d6d6"/><stop offset="1" stop-color="#efefef"/></linearGradient>' +
    '<linearGradient id="%-sh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c9c9c9"/><stop offset=".45" stop-color="#f7f7f7"/><stop offset="1" stop-color="#b9b9b9"/></linearGradient>' +
    '<radialGradient id="%-ro" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#c8c8c8"/><stop offset="1" stop-color="#9c9c9c"/></radialGradient>' +
    '<linearGradient id="%-pa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ececec"/><stop offset="1" stop-color="#b3b3b3"/></linearGradient>';
  function steel(id) { return '<defs>' + STEEL.replace(/%/g, id) + '</defs>'; }
  function part(id, extra) { // a machined block, drawn with its bottom at y = 0, centred on x = 0
    return '<g class="z-pbody"' + (extra || '') + '><polygon points="-15,-19 -10,-24 20,-24 15,-19" fill="#f6f6f6" stroke="#8f8f8f" stroke-width=".8"/><polygon points="15,-19 20,-24 20,-5 15,0" fill="#a7a7a7" stroke="#8f8f8f" stroke-width=".8"/>' +
      '<rect x="-15" y="-19" width="30" height="19" rx="1.5" fill="url(#' + id + '-pa)" stroke="#8f8f8f" stroke-width=".8"/><circle cx="3" cy="-9.5" r="4.6" fill="#8a8a8a"/><circle cx="3" cy="-9.5" r="2.6" fill="#c9c9c9"/>' +
      '<rect x="-12.5" y="-16" width="7" height="6" rx="1" fill="#f7861e"/></g>';
  }
  function conveyor(id, y, x0, x1) { // rollers peeking over a steel rail; parts sit on y
    var r = '', x; for (x = x0 + 10; x <= x1 - 8; x += 18) r += '<g transform="translate(' + x + ' ' + (y + 6) + ')"><circle r="5.5" fill="url(#' + id + '-ro)" stroke="#9c9c9c" stroke-width=".6"/><line x1="-3" x2="3" class="z-spoke"/></g>';
    return r + '<rect x="' + x0 + '" y="' + (y + 5) + '" width="' + (x1 - x0) + '" height="12" rx="2" fill="url(#' + id + '-st)" stroke="#a8a8a8" stroke-width=".7"/>' +
      '<rect x="' + (x0 + 12) + '" y="' + (y + 17) + '" width="5" height="' + (190 - y - 17) + '" fill="url(#' + id + '-sh)"/><rect x="' + (x1 - 17) + '" y="' + (y + 17) + '" width="5" height="' + (190 - y - 17) + '" fill="url(#' + id + '-sh)"/>';
  }

  /* =========================== Solution · 01 Discover your hidden machines =========================== */
  var FIND = [['cnc', 'CNC 01', 70, 94, 0], ['press-brake', 'Press 06', 200, 94, 1], ['injection-molding', 'IMM 03', 330, 94, 0],
    ['cnc', 'VMC 04', 70, 186, 1], ['die-casting', 'Die cast 08', 200, 186, 0], ['rotomolding', 'Roto 11', 330, 186, 1]];
  function sFind(host) {
    host.innerHTML = head('Floor scan', '01') + svg('A scan moves across the shop floor and finds machines that were never monitored',
      '<defs><linearGradient id="zf-tr" x1="0" x2="1"><stop offset="0" stop-color="#f7861e" stop-opacity="0"/><stop offset="1" stop-color="#f7861e" stop-opacity=".16"/></linearGradient></defs>' +
      '<line x1="14" y1="96" x2="386" y2="96" class="z-floor"/><line x1="14" y1="188" x2="386" y2="188" class="z-floor"/>' +
      FIND.map(function (m, i) {
        return '<g class="z-fm' + (m[4] ? ' z-hidden' : ' z-seen') + '">' + shadow(m[2], m[3] + 1, 40) + photo(m[0], m[2], m[3], 92, 54) +
          (m[4] ? '<rect x="' + (m[2] - 46) + '" y="' + (m[3] - 58) + '" width="92" height="60" rx="8" class="z-dash"/><text x="' + m[2] + '" y="' + (m[3] - 20) + '" class="z-q">?</text>' +
            '<g class="z-found"><rect x="' + (m[2] + 6) + '" y="' + (m[3] - 66) + '" width="44" height="16" rx="8"/><text x="' + (m[2] + 28) + '" y="' + (m[3] - 55) + '">Found</text></g>' : '') +
          '<text x="' + m[2] + '" y="' + (m[3] + 12) + '" class="z-ml">' + m[1] + '</text></g>';
      }).join('') +
      '<g class="z-sweep"><rect x="-70" y="0" width="70" height="200" class="z-trail"/><rect x="-1.5" y="0" width="3" height="200" rx="1.5" class="z-beamv"/></g>') +
      '<div class="wsc-ft"><p><b class="z-hf">0</b> <span>hidden machines found</span></p><p class="z-r"><span>on the floor</span> <b class="z-of">3</b></p></div>';
    var sw = host.querySelector('.z-sweep'), ms = host.querySelectorAll('.z-fm'), hf = host.querySelector('.z-hf'), of = host.querySelector('.z-of');
    return { still: 10, frame: function (t) {
      t = t % 12; var live = t < 11.4, x = live ? lerp(0, 410, (t - .8) / 7) : -10, found = 0;
      sw.setAttribute('transform', 'translate(' + x.toFixed(1) + ' 0)'); tog(sw, 'z-on', live && t > .8 && t < 7.9);
      [].forEach.call(ms, function (g, i) { if (!FIND[i][4]) return; var f = live && x > FIND[i][2]; tog(g, 'z-on', f); if (f) found++; });
      txt(hf, String(found)); txt(of, String(3 + found));
    } };
  }

  /* =========================== Solution · 02 Leave no machine behind =========================== */
  var CON = [['cnc', 'CNC', 'FANUC FOCAS', 60, 66, 'M96 52 C140 52 150 96 170 104'], ['injection-molding', 'Injection molding', 'OPC-UA', 62, 196, 'M112 176 C150 176 152 132 170 128'],
    ['die-casting', 'Die casting', 'MTConnect', 342, 66, 'M304 52 C262 52 250 96 230 104'], ['press-brake', 'Legacy press', 'Retrofit I/O', 342, 196, 'M304 176 C262 176 250 132 230 128']];
  function sConnect(host) {
    host.innerHTML = head('Machine connections', '02') + svg('Old and new machines are connected to one Yantra gateway, one by one, without replacing any',
      '<line x1="14" y1="196" x2="386" y2="196" class="z-floor"/>' +
      CON.map(function (c, i) {
        return '<path id="zc-w' + i + '" d="' + c[5] + '" class="z-cable"/><path d="' + c[5] + '" class="z-cable-on" pathLength="1"/>' +
          '<g class="z-pk"><circle r="3"/><animateMotion dur="1.2s" begin="' + (i * .3) + 's" repeatCount="indefinite"><mpath href="#zc-w' + i + '"/></animateMotion></g>';
      }).join('') +
      CON.map(function (c) {
        return '<g class="z-cm">' + shadow(c[3], c[4] + 1, 38) + photo(c[0], c[3], c[4], 96, 52) + '<text x="' + c[3] + '" y="' + (c[4] + 12) + '" class="z-ml">' + c[1] + '</text>' +
          (function () { var py = c[4] < 120 ? c[4] + 18 : c[4] - 72; return '<g class="z-proto"><rect x="' + (c[3] - 34) + '" y="' + py + '" width="68" height="15" rx="7.5"/><text x="' + c[3] + '" y="' + (py + 10.5) + '">' + c[2] + '</text></g></g>'; })();
      }).join('') +
      '<g class="z-gw"><ellipse cx="200" cy="146" rx="34" ry="4" class="z-hsh"/><circle class="z-rip" cx="211" cy="80" r="6"/><circle class="z-rip z-d2" cx="211" cy="80" r="6"/>' + photo('gateway', 200, 146, 76, 66, 'z-gimg') + '<text x="200" y="162" class="z-ml">Yantra gateway</text></g>') +
      '<div class="wsc-ft"><p><b class="z-cn">0 / 4</b> <span>machines connected</span></p><p class="z-r"><span>replaced</span> <b>0</b></p></div>';
    var cms = host.querySelectorAll('.z-cm'), ons = host.querySelectorAll('.z-cable-on'), pks = host.querySelectorAll('.z-pk'), cn = host.querySelector('.z-cn');
    return { still: 9, frame: function (t) {
      t = t % 12; var live = t < 11.4, n = 0;
      CON.forEach(function (c, i) {
        var t0 = 1 + i * 1.7, k = live ? clamp((t - t0) / .9, 0, 1) : 0, on = k >= 1;
        ons[i].style.strokeDashoffset = (1 - ease(k)).toFixed(3); tog(cms[i], 'z-on', on); tog(pks[i], 'z-on', on); if (on) n++;
      });
      txt(cn, n + ' / 4');
    } };
  }

  /* =========================== Solution · 03 Mistake-proof manufacturing: scan, then OK / NOT OK =========================== */
  /* One 12 s story, repeated. No machine, no monitor: just what the inspection sees. A scan line sweeps the part and it fills green with an OK tag.
     Even cycles: the part passes, the record fills in and the digital certificate is issued.
     Odd cycles: the scan ends RED, NOT OK (a bore is out of tolerance), the part is locked, it is fixed and scanned again, then it passes. Sample data. */
  var GROWS = ['Scanned', 'Bores', 'AOI result', 'Packed'];
  var GPARTP = 'M52 52 H112 V96 H122 V128 H112 V160 H52 Z';
  var GATE = head('Gate check \u00b7 bore \u00d8', '03') +
    '<svg class="wsc-svg" viewBox="0 0 400 222" role="img" aria-label="A part is scanned. It turns green with an OK tag. On some runs the scan turns it red with NOT OK, the part is locked until it is fixed, then it is scanned again and passes. The part record fills in and ends in a digital birth certificate.">' +
    '<defs><clipPath id="a-clip"><rect class="a-clr" x="0" y="0" width="150" height="0"/></clipPath></defs>' +
    '<g transform="translate(0 13)"><rect x="12" y="34" width="232" height="146" rx="14" fill="#f4f6f9" stroke="#e3e8ee" stroke-width="1.5"/>' +
    '<g class="a-note"><rect class="a-nb" x="20" y="40" width="216" height="19" rx="9.5" fill="#fff" stroke="#e3e8ee"/><circle class="a-nd" cx="33" cy="49.5" r="3.4" fill="#f7861e"/><text class="a-nt" x="42" y="53" font-size="9.5" font-weight="800" fill="#12212f">Scanning the part</text></g>' +
    '<g class="a-live"><circle class="a-ld" cx="196" cy="168" r="3" fill="#ef4444"/><text x="203" y="171.2" font-size="8.5" font-weight="800" letter-spacing=".08em" fill="#9aa6b4">LIVE</text></g>' +
    '<g transform="translate(-2.8 23.2) scale(.9)"><g class="a-v"><path class="a-base" d="' + GPARTP + '" fill="#d6dde6" stroke="#bcc6d2" stroke-width="1.2"/>' +
    '<g clip-path="url(#a-clip)"><path class="a-over" d="' + GPARTP + '" fill="#5bd16a"/></g>' +
    '<circle cx="76" cy="122" r="15" fill="#fff" stroke="#9aa6b4" stroke-width="1.3"/><circle cx="76" cy="122" r="9.5" fill="#eef1f5" stroke="#9aa6b4"/><circle cx="76" cy="122" r="5" fill="#2d3541"/>' +
    '<circle cx="76" cy="84" r="6" fill="#fff" stroke="#9aa6b4" stroke-width="1.3"/><circle cx="76" cy="84" r="3" fill="#2d3541"/>' +
    [[100, 72], [106, 84], [100, 138], [106, 150], [100, 108]].map(function (c) { return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="3.2" fill="#fff" stroke="#9aa6b4" stroke-width="1.1"/>'; }).join('') +
    '</g>' +
    '<g class="a-flag" opacity="0"><circle cx="76" cy="122" r="20" fill="none" stroke="#b42318" stroke-width="2.2" stroke-dasharray="4 3"/></g>' +
    '<g class="a-scan" opacity="0"><rect x="44" y="0" width="86" height="3" rx="1.5" fill="#f7861e"/><rect x="44" y="-14" width="86" height="14" fill="#f7861e" opacity=".16"/></g></g>' +
    '<g transform="translate(-23 10)"><g class="a-badge" opacity="0"><rect class="a-bo" x="146" y="96" width="62" height="24" rx="3" fill="#fff" stroke="#22c55e" stroke-width="1.6"/><rect class="a-bi" x="149" y="99" width="56" height="18" fill="#22c55e"/><text class="a-bt" x="177" y="113" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">OK</text>' +
    '<circle class="a-ic" cx="224" cy="108" r="10" fill="#22c55e"/><path class="a-ok" d="M219 108 l3.4 3.6 l6.4 -7" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path class="a-no" d="M219.5 103.5 l9 9 M228.5 103.5 l-9 9" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity="0"/></g></g>' +
    /* the part record */
    '<rect class="a-pn" x="252" y="38" width="138" height="142" rx="12" fill="#fff" stroke="#e3e8ee" stroke-width="1.5"/>' +
    '<text class="a-ph" x="264" y="58" font-size="10" font-weight="800" letter-spacing=".06em" fill="#8a97a6">PART RECORD</text><text class="a-pid" x="264" y="75" font-size="13" font-weight="800" fill="#12212f">YAN-2566</text>' +
    GROWS.map(function (r, i) { var y = 98 + i * 20; return '<g class="a-r a-r' + i + '"><circle class="a-rc" cx="268" cy="' + y + '" r="6" fill="#eef1f5" stroke="#d8dfe7"/><path class="a-rk" d="M265 ' + y + ' l2.2 2.4 l4 -4.4" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0"/><text class="a-rl" x="280" y="' + (y + 3.6) + '" font-size="10.5" font-weight="700" fill="#8a97a6">' + r + '</text><text class="a-rt" x="380" y="' + (y + 3.4) + '" text-anchor="end" font-size="9" font-weight="700" fill="#9aa6b4" font-family="ui-monospace,Menlo,monospace"></text></g>'; }).join('') +
    '<g class="a-cert" opacity="0"><circle cx="366" cy="62" r="13" fill="#22c55e"/><path d="M359.5 62 l4.6 4.8 l8.6 -9.4" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>' +
    '</g></svg>' +
    '<div class="wsc-ft"><p><b class="z-ck">0</b> <span>checked \u00b7</span> <b class="z-bk">0</b> <span>blocked</span></p><p class="z-r"><span>escapes</span> <b>0</b></p></div>';
  function sGate(host) {
    host.innerHTML = GATE;
    var q = function (s) { return host.querySelector(s); }, qa = function (s) { return [].slice.call(host.querySelectorAll(s)); };
    var rows = qa('.a-r'), clr = q('.a-clr'), scan = q('.a-scan'), badge = q('.a-badge'), bo = q('.a-bo'), bi = q('.a-bi'), bt = q('.a-bt'), ic = q('.a-ic'), okp = q('.a-ok'), nop = q('.a-no'),
      flag = q('.a-flag'), nd = q('.a-nd'), nt = q('.a-nt'), nb = q('.a-nb'), pn = q('.a-pn'), ph = q('.a-ph'), pid = q('.a-pid'), cert = q('.a-cert'), ld = q('.a-ld'), ck = q('.z-ck'), bk = q('.z-bk'),
      base = q('.a-base'), over = q('.a-over'), part = q('.a-v');
    var G = '#5bd16a', R = '#f26b6b', NEUTRAL = '#d6dde6';
    function clock(s) { var m = 15 + Math.floor(s / 60), ss = Math.floor(s) % 60; return '10:' + (m < 10 ? '0' : '') + m + ':' + (ss < 10 ? '0' : '') + ss; }
    function frame(t) {
      var cyc = Math.floor(t / 12), tt = t % 12, bad = cyc % 2 === 1, live = tt < 11.4;
      var s0 = .8, SW = 2.0, s1 = s0 + SW;                                   /* first scan */
      var fail = bad ? s1 + .1 : -1, r0 = bad ? 7.0 : -1, r1 = r0 + SW;      /* odd runs: red, locked, then a rescan */
      var okT = bad ? r1 + .1 : s1 + .1, packT = okT + 1.0, certT = packT + .6;
      var failed = bad && tt >= fail && tt < r0, passed = tt >= okT, certOn = live && tt >= certT;
      var rescan = bad && tt >= r0 && tt < r1, scanning = (tt >= s0 && tt < s1) || rescan;
      var sp = rescan ? clamp((tt - r0) / SW, 0, 1) : clamp((tt - s0) / SW, 0, 1);
      var sweepY = 52 + sp * 108;
      part.setAttribute('opacity', live && tt >= s0 - .3 ? 1 : 0);
      /* first pass: the beam reveals green (red on a bad run); on the rescan green sweeps over the red */
      base.setAttribute('fill', bad && tt >= r0 && tt < okT ? R : NEUTRAL);
      over.setAttribute('fill', bad && tt < r0 ? R : G);
      var h = 0;
      if (scanning) h = sweepY; else if (tt >= s1) h = 200;
      clr.setAttribute('height', h);
      scan.setAttribute('opacity', scanning && live ? 1 : 0); scan.setAttribute('transform', 'translate(0 ' + sweepY.toFixed(1) + ')');
      flag.setAttribute('opacity', failed && live ? 1 : 0);
      badge.setAttribute('opacity', live && (failed || passed) ? 1 : 0);
      var pop = clamp((tt - (failed ? fail : okT)) / .3, 0, 1), sc = .6 + .4 * ease(pop) + .1 * Math.sin(pop * Math.PI);
      badge.setAttribute('transform', 'translate(177 108) scale(' + sc.toFixed(3) + ') translate(-177 -108)');
      var col = failed ? '#ef4444' : '#22c55e'; bo.setAttribute('stroke', col); bi.setAttribute('fill', col); ic.setAttribute('fill', col);
      txt(bt, failed ? 'NOT OK' : 'OK'); bt.setAttribute('font-size', failed ? 11.5 : 13); okp.setAttribute('opacity', failed ? 0 : 1); nop.setAttribute('opacity', failed ? 1 : 0);
      ld.setAttribute('opacity', (.55 + .45 * Math.sin(t * 5)).toFixed(2));
      /* the story line */
      var msg, mc = '#f7861e';
      if (certOn || !live) { msg = 'Part OK. Certificate issued'; mc = '#22c55e'; }
      else if (failed) { msg = 'Bore out of tolerance. Part locked'; mc = '#ef4444'; }
      else if (passed) { msg = 'Scan complete: OK'; mc = '#22c55e'; }
      else if (rescan) msg = 'Fixed. Scanning the part again';
      else if (bad && tt >= r0 - .01) msg = 'Fixed. Scanning the part again';
      else if (tt < s0) msg = 'Part in position';
      else msg = 'Scanning the part';
      txt(nt, msg); nd.setAttribute('fill', mc); nb.setAttribute('stroke', failed ? '#fca5a5' : '#e3e8ee');
      /* the part record: on a bad run the bore row is blocked until the rescan passes */
      var done = [tt >= s1, bad ? passed : tt >= s1 + .2, passed, tt >= packT];
      rows.forEach(function (r, i) {
        var on = live && done[i], blocked = i === 1 && failed && live;
        var rc = r.querySelector('.a-rc'), rk = r.querySelector('.a-rk'), rl = r.querySelector('.a-rl'), rt = r.querySelector('.a-rt');
        rc.setAttribute('fill', blocked ? '#ef4444' : on ? '#22c55e' : '#eef1f5'); rc.setAttribute('stroke', blocked ? '#ef4444' : on ? '#22c55e' : '#d8dfe7');
        rk.setAttribute('opacity', on ? 1 : 0); rl.setAttribute('fill', blocked ? '#b42318' : on ? '#12212f' : '#8a97a6');
        txt(rl, blocked ? 'Bore NOT OK' : GROWS[i]); txt(rt, on ? clock([s1, okT, okT, packT][i] + cyc * 12) : '');
      });
      cert.setAttribute('opacity', certOn ? 1 : 0);
      pn.setAttribute('stroke', certOn ? '#22c55e' : failed ? '#fca5a5' : '#e3e8ee');
      txt(ph, certOn ? 'CERTIFIED' : 'PART RECORD'); ph.setAttribute('fill', certOn ? '#15803d' : '#8a97a6');
      txt(pid, 'YAN-' + (2566 + cyc));
txt(ck, String(cyc + (tt >= s1 ? 1 : 0))); txt(bk, String(Math.floor(cyc / 2) + (bad && tt >= fail ? 1 : 0)));
    }
    return { still: 11, frame: frame };
  }


  /* a rotomolded tank (the product), bottom-centre at 0,0; kind: ok | warp | soft */
  function tank(kind) {
    var d = kind === 'warp' ? 'M-17 0 C-19 -10 -13 -16 -17 -26 C-18 -34 -10 -38 0 -38 C12 -38 19 -33 16 -24 C14 -14 20 -8 17 0 Z' : 'M-17 0 L-17 -28 C-17 -35 -9 -38 0 -38 C9 -38 17 -35 17 -28 L17 0 Z';
    return '<g class="z-tank z-' + kind + '"><path d="' + d + '"/><rect x="-6" y="-43" width="12" height="6" rx="2" class="z-cap"/><line x1="-17" y1="-13" x2="17" y2="-13" class="z-rib"/><line x1="-17" y1="-24" x2="17" y2="-24" class="z-rib"/></g>';
  }

  /* =========================== RotoSight · 01 Cure is a guess =========================== */
  function sCure(host) {
    var W = 640;
    host.innerHTML = head('Air inside the mold', '01') + svg('The oven runs on a fixed timer; nobody measures the air inside the mold, so some parts come out warped or under-cured',
      '<line x1="14" y1="196" x2="626" y2="196" class="z-floor"/>' +
      '<g class="z-oven">' + shadow(110, 197, 90) + photo('rotomolding', 110, 196, 190, 150) +
      [70, 105, 140].map(function (x, i) { return '<path d="M' + x + ' 52 q-6 -9 0 -18 q6 -9 0 -18" class="z-heat" style="animation-delay:' + (i * .35) + 's"/>'; }).join('') +
      '<text x="110" y="214" class="z-ml">Rotomolding oven</text></g>' +
      '<g transform="translate(300 96)"><circle r="46" class="z-dial"/><circle r="46" class="z-dial-on" pathLength="1" transform="rotate(-90)"/>' +
      '<rect x="-7" y="-58" width="14" height="7" rx="2" class="z-crown"/><text y="4" class="z-big">35:00</text><text y="20" class="z-small">fixed oven time</text></g>' +
      '<g transform="translate(408 30)"><rect x="-9" y="0" width="18" height="110" rx="9" class="z-thermo"/><rect x="-5" y="20" width="10" height="86" rx="5" class="z-merc"/><circle cy="118" r="15" class="z-bulb"/>' +
      '<g class="z-qm"><circle cx="36" cy="40" r="16"/><text x="36" y="47">?</text></g><text x="0" y="160" class="z-ml">Air inside the mold</text><text x="0" y="172" class="z-small2">never measured</text></g>' +
      '<g class="z-out">' + [['ok', 'OK'], ['warp', 'Warped'], ['soft', 'Under-cured']].map(function (k, i) {
        var x = 490 + i * 62; return '<g class="z-o' + i + '" transform="translate(' + x + ' 196) scale(1.2)">' + tank(k[0]) + '<text y="14" class="z-tl z-tl-' + k[0] + '">' + k[1] + '</text></g>';
      }).join('') + '</g>', W) +
      '<div class="wsc-ft"><p><span>Cure decided by the clock, not by temperature ·</span> <b class="z-off">0 of 3</b> <span>parts off-spec</span></p></div>';
    var dial = host.querySelector('.z-dial-on'), big = host.querySelector('.z-big'), outs = host.querySelectorAll('.z-out > g'), off = host.querySelector('.z-off'), merc = host.querySelector('.z-merc'), oven = host.querySelector('.z-oven');
    return { still: 10.5, frame: function (t) {
      t = t % 12; var live = t < 11.4, k = live ? clamp(t / 8, 0, 1) : 0, n = 0;
      dial.style.strokeDashoffset = (1 - k).toFixed(3);
      var sec = Math.round(35 * 60 * (1 - k)); txt(big, Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2));
      tog(oven, 'z-on', live && t < 8);
      merc.setAttribute('transform', 'translate(0 ' + (30 + 25 * Math.sin(t * 2.1) + 12 * Math.sin(t * 5.3)).toFixed(1) + ')');
      [].forEach.call(outs, function (g, i) { var on = live && t > 8.3 + i * .5; tog(g, 'z-on', on); if (on && i > 0) n++; });
      txt(off, n + ' of 3');
    } };
  }

  /* =========================== RotoSight · 02 Arms run unbalanced =========================== */
  var ARMS = [118, 62, 38, 60];
  function sArms(host) {
    var W = 640;
    host.innerHTML = head('Arm loading', '02') + svg('Molds are loaded by habit; arm 1 carries far more weight than the others and the carousel runs unbalanced',
      '<line x1="14" y1="196" x2="626" y2="196" class="z-floor"/>' +
      '<g transform="translate(170 104)"><ellipse cx="0" cy="90" rx="110" ry="6" class="z-hsh"/><g class="z-wob"><g class="z-car">' +
      ARMS.map(function (v, i) {
        var a = i * 90, sz = 14 + v / 6, hv = i === 0;
        return '<g transform="rotate(' + a + ')"><rect x="10" y="-4" width="74" height="8" rx="3" class="z-arm"/><g class="z-mold' + (hv ? ' z-heavy' : '') + '"><rect x="' + (90 - sz / 2) + '" y="' + (-sz / 2) + '" width="' + sz + '" height="' + sz + '" rx="4"/><g class="z-albl" data-a="' + a + '" transform="translate(90 0)"><text y="4" class="z-al">A' + (i + 1) + '</text></g></g></g>';
      }).join('') + '<circle r="20" class="z-hub2"/><circle r="7" class="z-hubc"/></g></g>' +
      '</g>' +
      '<g transform="translate(380 36)"><line x1="0" y1="0" x2="0" y2="140" class="z-axis"/><line x1="0" y1="140" x2="230" y2="140" class="z-axis"/>' +
      '<line x1="0" y1="70" x2="226" y2="70" class="z-avg"/><text x="230" y="73" class="z-avgt">avg 70 lb</text>' +
      ARMS.map(function (v, i) { var x = 22 + i * 54; return '<rect x="' + x + '" y="0" width="34" height="140" class="z-wbar' + (i === 0 ? ' z-heavy' : '') + '" style="transform-origin:' + (x + 17) + 'px 140px"/><text x="' + (x + 17) + '" y="' + (140 - v - 6) + '" class="z-wv">' + v + '</text><text x="' + (x + 17) + '" y="154" class="z-al2">A' + (i + 1) + '</text>'; }).join('') +
      '</g><g class="z-warn"><rect x="384" y="4" width="170" height="20" rx="10"/><text x="469" y="18">Unbalanced · A1 +70%</text></g>', W) +
      '<div class="wsc-ft"><p><b>A1</b> <span>carries 70% over average · oven capacity wasted on A3</span></p><p class="z-r"><span>move</span> <b>48 lb</b></p></div>';
    var molds = host.querySelectorAll('.z-mold'), bars = host.querySelectorAll('.z-wbar'), vals = host.querySelectorAll('.z-wv'), car = host.querySelector('.z-car'), wob = host.querySelector('.z-wob'), warn = host.querySelector('.z-warn'), lbls = host.querySelectorAll('.z-albl');
    return { still: 9, frame: function (t) {
      t = t % 12; var live = t < 11.4;
      ARMS.forEach(function (v, i) {
        var k = live ? clamp((t - .4 - i * 1.1) / .8, 0, 1) : 0;
        molds[i].style.opacity = k;
        bars[i].style.transform = 'scaleY(' + (ease(k) * v / 140).toFixed(3) + ')'; vals[i].style.opacity = k;
      });
      var spin = live && t > 5 ? (t - 5) : 0, ang = spin * 40 * Math.PI / 180;
      car.setAttribute('transform', 'rotate(' + (spin * 40).toFixed(1) + ')');
      [].forEach.call(lbls, function (l) { l.setAttribute('transform', 'translate(90 0) rotate(' + (-(+l.getAttribute('data-a')) - spin * 40).toFixed(1) + ')'); });
      wob.setAttribute('transform', 'translate(' + (spin ? 5 * Math.cos(ang) : 0).toFixed(2) + ' ' + (spin ? 5 * Math.sin(ang) : 0).toFixed(2) + ')');
      tog(warn, 'z-on', live && t > 5.4);
    } };
  }

  /* =========================== RotoSight · 03 Scrap found too late =========================== */
  var STG = ['Load', 'Heat', 'Cool', 'Unload', 'Customer'];
  var ICO = {
    Load: '<rect x="-14" y="-12" width="28" height="22" rx="3"/><path d="M-6 -12 v-6 h12 v6"/>',
    Heat: '<path d="M0 -18 C10 -6 10 4 0 10 C-10 4 -10 -6 0 -18 Z"/><path d="M0 -4 C4 1 4 5 0 8 C-4 5 -4 1 0 -4 Z" class="z-ico-o"/>',
    Cool: '<circle r="4"/><path d="M0 -4 C-4 -14 6 -16 4 -6 M4 2 C14 0 14 10 4 6 M-4 2 C-10 10 -16 2 -6 0"/><circle r="16" class="z-ring2"/>',
    Unload: '<path d="M-10 -2 h16 M2 -9 l7 7 l-7 7"/><rect x="-16" y="-16" width="32" height="28" rx="4" class="z-ring2"/>',
    Customer: '<path d="M-16 8 v-16 l16 -10 l16 10 v16 z"/><rect x="-5" y="-2" width="10" height="10"/>'
  };
  function sStages(host) {
    var W = 640, X = [80, 200, 320, 440, 560];
    host.innerHTML = head('Part journey', '03') + svg('A part moves through load, heat, cool and unload with no record kept; the defect is found only at the customer',
      '<line x1="14" y1="196" x2="626" y2="196" class="z-floor"/>' +
      '<line x1="80" y1="58" x2="560" y2="58" class="z-track"/><line x1="80" y1="58" x2="560" y2="58" class="z-prog" pathLength="1"/>' +
      X.map(function (x, i) {
        return '<g class="z-sg" transform="translate(' + x + ' 0)"><circle cy="58" r="25" class="z-badge"/><g transform="translate(0 60)" class="z-ico">' + ICO[STG[i]] + '</g><text y="102" class="z-ml">' + STG[i] + '</text>' +
          (i < 4 ? '<g class="z-log"><rect x="-30" y="112" width="60" height="22" rx="5"/><text y="126.5">no record</text></g>' : '') + '</g>';
      }).join('') +
      '<line x1="40" y1="190" x2="600" y2="190" class="z-belt2"/>' +
      '<g class="z-tk" transform="translate(80 189)">' + tank('ok') + '<path d="M4 -30 l-5 9 l6 4 l-6 10" class="z-crack"/></g>' +
      '<g class="z-rej"><rect x="478" y="110" width="150" height="31" rx="10"/><text x="553" y="123.5" class="z-rj1">Rejected at customer</text><text x="553" y="135" class="z-rj2">no data to find the cause</text></g>', W) +
      '<div class="wsc-ft"><p><span>Problem found</span> <b class="z-where">—</b></p><p class="z-r"><span>readings kept</span> <b>0</b></p></div>';
    var tk = host.querySelector('.z-tk'), sg = host.querySelectorAll('.z-sg'), rej = host.querySelector('.z-rej'), wh = host.querySelector('.z-where'), prog = host.querySelector('.z-prog');
    return { still: 10, frame: function (t) {
      t = t % 12; var live = t < 11.4, seg = clamp((t - .6) / 1.6, 0, 4), i = Math.floor(seg), f = seg - i, x;
      x = i >= 4 ? 560 : lerp(X[i], X[i + 1], clamp(f / .6, 0, 1));
      if (!live) x = 80;
      tk.setAttribute('transform', 'translate(' + x.toFixed(1) + ' 189)');
      prog.style.strokeDashoffset = (1 - (x - 80) / 480).toFixed(3);
      [].forEach.call(sg, function (g, j) { tog(g, 'z-on', live && x >= X[j] - 2); });
      var bad = live && t > 7.4; tog(tk, 'z-bad', bad); tog(rej, 'z-on', bad); txt(wh, bad ? 'at the customer' : '—');
    } };
  }

  /* =========================== RotoSight · 04 No real cost per part =========================== */
  var COST = [4.74, 4.80, 5.05, 4.99, 5.82, 4.82];
  function sCost(host) {
    var W = 640, base = 186, sc = 22;
    host.innerHTML = head('Cost per part by mold', '04') + svg('Gas and power go into every mold; the real cost of each part differs, but pricing uses one average',
      '<line x1="14" y1="196" x2="626" y2="196" class="z-floor"/>' +
      '<g transform="translate(60 64)"><path d="M0 -22 C14 -6 14 10 0 18 C-14 10 -14 -6 0 -22 Z" class="z-flame"/><path d="M0 -4 C6 3 6 9 0 13 C-6 9 -6 3 0 -4 Z" class="z-flame2"/><text y="38" class="z-ml">Gas</text></g>' +
      '<g transform="translate(60 144)"><rect x="-14" y="-16" width="28" height="30" rx="5" class="z-plug"/><path d="M-4 -22 v6 M4 -22 v6" class="z-plug2"/><path d="M2 -10 l-6 9 h6 l-4 8" class="z-bolt"/><text y="32" class="z-ml">Power</text></g>' +
      '<path id="zk-g" d="M80 64 C126 64 130 120 162 120" class="z-wire"/><path id="zk-p" d="M80 144 C120 144 130 120 162 120" class="z-wire"/>' +
      '<g class="z-pk z-on"><circle r="3"/><animateMotion dur="1.1s" repeatCount="indefinite"><mpath href="#zk-g"/></animateMotion></g><g class="z-pk z-on"><circle r="3"/><animateMotion dur="1.1s" begin=".5s" repeatCount="indefinite"><mpath href="#zk-p"/></animateMotion></g>' +
      '<line x1="168" y1="' + (base - 4.6 * sc) + '" x2="590" y2="' + (base - 4.6 * sc) + '" class="z-price"/><text x="594" y="' + (base - 4.6 * sc + 3) + '" class="z-pricet">priced $4.60</text>' +
      COST.map(function (c, i) {
        var x = 210 + i * 66, n = Math.round(c * sc / 11), coins = '';
        for (var j = 0; j < n; j++) coins += '<g class="z-coin"><rect x="' + (x - 17) + '" y="' + (base - 10 - j * 10) + '" width="34" height="10" rx="5"/><line x1="' + (x - 13) + '" x2="' + (x + 13) + '" y1="' + (base - 5 - j * 10) + '" y2="' + (base - 5 - j * 10) + '"/></g>';
        return '<g class="z-stack' + (c > 5.5 ? ' z-over' : '') + '">' + coins + '<text x="' + x + '" y="' + (base - n * 10 - 8) + '" class="z-cv">$' + c.toFixed(2) + '</text><text x="' + x + '" y="209" class="z-ml">M-0' + (i + 1) + '</text></g>';
      }).join(''), W) +
      '<div class="wsc-ft"><p><span>Real cost</span> <b>$4.74 – $5.82</b> <span>vs one average price</span></p><p class="z-r"><span>M-05 loses</span> <b>$1.22</b> <span>per part</span></p></div>';
    var stacks = host.querySelectorAll('.z-stack');
    return { still: 9, frame: function (t) {
      t = t % 12; var live = t < 11.4;
      [].forEach.call(stacks, function (g, i) {
        var coins = g.querySelectorAll('.z-coin'), n = coins.length, k = live ? clamp((t - .6 - i * .6) / 2.4, 0, 1) : 0, show = Math.round(n * k);
        [].forEach.call(coins, function (c, j) { tog(c, 'z-on', j < show); });
        tog(g, 'z-done', show === n && n > 0);
      });
    } };
  }

  var SCENES = { find: sFind, connect: sConnect, gate: sGate, cure: sCure, arms: sArms, stages: sStages, cost: sCost };

  /* ---------------- runner ---------------- */
  var ws = [], raf = 0;
  function loop(ts) {
    var any = false;
    ws.forEach(function (w) { if (!w.on) return; any = true; w.acc += Math.min(.1, (ts - (w.last || ts)) / 1000); w.last = ts; w.frame(w.acc); });
    raf = any ? requestAnimationFrame(loop) : 0;
  }
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { var w = e.target.__w; if (w) { w.on = e.isIntersecting && !reduce; w.last = 0; e.target.classList.toggle('play', w.on); } });
    if (!raf && ws.some(function (w) { return w.on; })) raf = requestAnimationFrame(loop);
  }, { threshold: .2 }) : null;
  [].forEach.call(document.querySelectorAll('[data-scene]'), function (host) {
    var k = host.getAttribute('data-scene'), f = SCENES[k]; if (!f) return;
    host.classList.add('wsc', 'wsc-' + k);
    var w; try { w = f(host); } catch (err) { if (window.console) console.error('scene', k, err); return; }
    w.acc = 0; w.on = false; host.__w = w; ws.push(w); w.frame(reduce ? w.still : 0);
    if (io) io.observe(host); else { w.on = !reduce; host.classList.add('play'); }
  });
  if (!io && !reduce && ws.length) raf = requestAnimationFrame(loop);
})();
