/* Home, "Three ways we make your shop floor smarter": three illustrated motion scenes (replaces the dashboards from ways.js).
   01 Pulse      - idle machines on the floor come back to running, OEE climbs.
   02 TraceGuard - a part is scanned, machined and checked on an AOI inspection screen (OK / NOT OK), packed, and issued a birth certificate;
                   every second cycle the AOI shows NOT OK, the part is blocked, fixed and passes the second check.
   03 Buddy      - a machine stops, the right people get the alert on their phone, it runs again.
   One 12 s story per card, sample data. Runs only while on screen; a still frame for reduced motion. */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(k) { return k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
  function head(title, n) { return '<div class="wsc-hd"><i class="wsc-led"></i><b>' + title + '</b><span class="wsc-n">' + n + '</span></div>'; }
  function tog(el, c, on) { if (el.classList.contains(c) !== on) el.classList.toggle(c, on); }
  function txt(el, s) { if (el.textContent !== s) el.textContent = s; }

  /* ---------------- 01 Pulse ---------------- */
  var PULSE = head('Shop floor, live', '01') +
    '<svg class="wsc-svg" viewBox="0 0 400 222" role="img" aria-label="Three machines report to Yantra; idle machines come back to running and OEE rises">' +
    '<ellipse cx="200" cy="201" rx="186" ry="9" class="z-sh"/><line x1="16" y1="196" x2="384" y2="196" class="z-floor"/>' +
    '<path id="wsp-w1" class="z-wire" d="M72 104 C72 84 130 72 170 66"/><path id="wsp-w2" class="z-wire" d="M200 122 L200 78"/><path id="wsp-w3" class="z-wire" d="M330 106 C330 84 272 72 232 66"/>' +
    '<g class="z-pk z-k1"><circle r="3.2"/><animateMotion dur="1.5s" repeatCount="indefinite"><mpath href="#wsp-w1"/></animateMotion></g>' +
    '<g class="z-pk z-k2"><circle r="3.2"/><animateMotion dur="1.2s" repeatCount="indefinite" begin=".4s"><mpath href="#wsp-w2"/></animateMotion></g>' +
    '<g class="z-pk z-k3"><circle r="3.2"/><animateMotion dur="1.5s" repeatCount="indefinite" begin=".8s"><mpath href="#wsp-w3"/></animateMotion></g>' +
    '<g class="z-hub"><ellipse cx="198" cy="76" rx="36" ry="4" class="z-hsh"/><circle class="z-rip" cx="210" cy="6" r="6"/><circle class="z-rip z-d2" cx="210" cy="6" r="6"/><image href="/img/scene/gateway.webp?v=5" x="158" y="2" width="84" height="71"/></g>' +
    '<g class="z-m z-m1"><ellipse cx="72" cy="197" rx="50" ry="5" fill="transparent" class="z-glow"/><image href="/img/scene/cnc.webp" x="22" y="119" width="100" height="77" class="z-img"/><g class="z-beacon"><line x1="72" y1="104" x2="72" y2="111" class="z-pole"/><circle class="z-lamp" cx="72" cy="99" r="5"/></g><text x="72" y="214" class="z-ml">CNC</text></g>' +
    '<g class="z-m z-m2"><ellipse cx="200" cy="197" rx="67" ry="5" fill="transparent" class="z-glow"/><image href="/img/scene/injection-molding.webp" x="133" y="138" width="134" height="58" class="z-img"/><g class="z-beacon"><line x1="200" y1="122" x2="200" y2="129" class="z-pole"/><circle class="z-lamp" cx="200" cy="117" r="5"/></g><text x="200" y="214" class="z-ml">Injection molding</text><g class="z-tag"><rect x="176" y="94" width="48" height="18" rx="9"/><text x="200" y="106">IDLE</text></g><g class="z-chip"><rect x="174" y="90" width="52" height="18" rx="9"/><text x="200" y="102">+11 min</text></g></g>' +
    '<g class="z-m z-m3"><ellipse cx="330" cy="197" rx="54" ry="5" fill="transparent" class="z-glow"/><image href="/img/scene/press-brake.webp" x="276" y="122" width="108" height="74" class="z-img"/><g class="z-beacon"><line x1="330" y1="106" x2="330" y2="113" class="z-pole"/><circle class="z-lamp" cx="330" cy="101" r="5"/></g><text x="330" y="214" class="z-ml">Press</text><g class="z-tag"><rect x="306" y="78" width="48" height="18" rx="9"/><text x="330" y="90">IDLE</text></g><g class="z-chip"><rect x="304" y="74" width="52" height="18" rx="9"/><text x="330" y="86">+9 min</text></g></g>' +
    '</svg>' +
    '<div class="wsc-ft"><div class="wsc-bar"><i></i><em></em></div><p><b class="z-v">62%</b> OEE <span class="z-g">+0 pts hidden capacity</span></p></div>';
  function pulse(host) {
    host.innerHTML = PULSE;
    var m1 = host.querySelector('.z-m1'), m2 = host.querySelector('.z-m2'), m3 = host.querySelector('.z-m3'),
      bar = host.querySelector('.wsc-bar i'), v = host.querySelector('.z-v'), g = host.querySelector('.z-g');
    m1.classList.add('z-on');
    return { still: 10, frame: function (t) {
      t = t % 12; var live = t < 11.4, a = live && t >= 3, b = live && t >= 6.2;
      tog(m2, 'z-on', a); tog(m3, 'z-on', b); tog(host, 'z-a2', a); tog(host, 'z-a3', b);
      var oee = live ? 62 + 9 * ease(clamp((t - 3) / 1.4, 0, 1)) + 7 * ease(clamp((t - 6.2) / 1.4, 0, 1)) : 62;
      bar.style.transform = 'scaleX(' + (oee / 100).toFixed(3) + ')';
      txt(v, Math.round(oee) + '%'); txt(g, '+' + Math.round(oee - 62) + ' pts hidden capacity');
    } };
  }

  /* ---------------- 02 TraceGuard: AOI scan, OK / NOT OK ---------------- */
  /* One 12 s story, repeated. No machine, no monitor: just what the inspection sees. A scan line sweeps the part and it fills green with an OK tag.
     Even cycles: the part passes, the record fills in and the digital certificate is issued.
     Odd cycles: the scan ends RED, NOT OK (a bore is out of tolerance), the part is locked, it is fixed and scanned again, then it passes. Sample data. */
  var ROWS = ['Scanned', 'Bores', 'AOI result', 'Packed'];
  var PARTP = 'M52 52 H112 V96 H122 V128 H112 V160 H52 Z';
  var TRACE = head('Part passport', '02') +
    '<svg class="wsc-svg" viewBox="0 0 400 196" role="img" aria-label="A part is scanned. It turns green with an OK tag. On some runs the scan turns it red with NOT OK, the part is locked until it is fixed, then it is scanned again and passes. The part record fills in and ends in a digital birth certificate.">' +
    '<defs><clipPath id="a-clip"><rect class="a-clr" x="0" y="0" width="150" height="0"/></clipPath></defs>' +
    '<rect x="12" y="34" width="232" height="146" rx="14" fill="#f4f6f9" stroke="#e3e8ee" stroke-width="1.5"/>' +
    '<g class="a-note"><rect class="a-nb" x="20" y="40" width="216" height="19" rx="9.5" fill="#fff" stroke="#e3e8ee"/><circle class="a-nd" cx="33" cy="49.5" r="3.4" fill="#f7861e"/><text class="a-nt" x="42" y="53" font-size="9.5" font-weight="800" fill="#12212f">Scanning the part</text></g>' +
    '<g class="a-live"><circle class="a-ld" cx="196" cy="168" r="3" fill="#ef4444"/><text x="203" y="171.2" font-size="8.5" font-weight="800" letter-spacing=".08em" fill="#9aa6b4">LIVE</text></g>' +
    '<g transform="translate(-2.8 23.2) scale(.9)"><g class="a-v"><path class="a-base" d="' + PARTP + '" fill="#d6dde6" stroke="#bcc6d2" stroke-width="1.2"/>' +
    '<g clip-path="url(#a-clip)"><path class="a-over" d="' + PARTP + '" fill="#5bd16a"/></g>' +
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
    ROWS.map(function (r, i) { var y = 98 + i * 20; return '<g class="a-r a-r' + i + '"><circle class="a-rc" cx="268" cy="' + y + '" r="6" fill="#eef1f5" stroke="#d8dfe7"/><path class="a-rk" d="M265 ' + y + ' l2.2 2.4 l4 -4.4" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0"/><text class="a-rl" x="280" y="' + (y + 3.6) + '" font-size="10.5" font-weight="700" fill="#8a97a6">' + r + '</text><text class="a-rt" x="380" y="' + (y + 3.4) + '" text-anchor="end" font-size="9" font-weight="700" fill="#9aa6b4" font-family="ui-monospace,Menlo,monospace"></text></g>'; }).join('') +
    '<g class="a-cert" opacity="0"><circle cx="366" cy="62" r="13" fill="#22c55e"/><path d="M359.5 62 l4.6 4.8 l8.6 -9.4" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>' +
    '</svg>' +
    '<div class="wsc-ft"><p><b class="z-id">YAN-2566</b> <span class="z-sx">scanning the part</span></p><p class="z-r"><span>Escapes</span> <b class="z-okc">0</b></p></div>';
  function trace(host) {
    host.innerHTML = TRACE;
    var q = function (s) { return host.querySelector(s); }, qa = function (s) { return [].slice.call(host.querySelectorAll(s)); };
    var rows = qa('.a-r'), clr = q('.a-clr'), scan = q('.a-scan'), badge = q('.a-badge'), bo = q('.a-bo'), bi = q('.a-bi'), bt = q('.a-bt'), ic = q('.a-ic'), okp = q('.a-ok'), nop = q('.a-no'),
      flag = q('.a-flag'), nd = q('.a-nd'), nt = q('.a-nt'), nb = q('.a-nb'), pn = q('.a-pn'), ph = q('.a-ph'), pid = q('.a-pid'), cert = q('.a-cert'), ld = q('.a-ld'), id = q('.z-id'), sx = q('.z-sx'),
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
        txt(rl, blocked ? 'Bore NOT OK' : ROWS[i]); txt(rt, on ? clock([s1, okT, okT, packT][i] + cyc * 12) : '');
      });
      cert.setAttribute('opacity', certOn ? 1 : 0);
      pn.setAttribute('stroke', certOn ? '#22c55e' : failed ? '#fca5a5' : '#e3e8ee');
      txt(ph, certOn ? 'CERTIFIED' : 'PART RECORD'); ph.setAttribute('fill', certOn ? '#15803d' : '#8a97a6');
      var pidT = 'YAN-' + (2566 + cyc); txt(pid, pidT); txt(id, pidT);
      txt(sx, failed ? 'locked: NOT OK' : certOn ? 'certificate issued' : rescan ? 'scanning again' : 'scanning the part');
      tog(sx, 'z-bad', failed); tog(sx, 'z-ok', certOn);
    }
    return { still: 11, frame: frame };
  }

  /* ---------------- 03 Smart Buddy ---------------- */
  var NOTE = [['Operator', '#111111', 'Check material', '✓ Refilled'], ['Supervisor', '#5f5f5f', 'Go to Machine 4', '✓ On the way'], ['Maintenance', '#9a9a9a', 'Spindle temp high', '✓ Checked']];
  var BUDDY = head('Alerts', '03') +
    '<svg class="wsc-svg" viewBox="0 0 400 222" role="img" aria-label="A machine stops; the operator, supervisor and maintenance get the alert on their phone and reply; the machine runs again">' +
    '<ellipse cx="200" cy="203" rx="186" ry="8" class="z-sh"/><line x1="16" y1="196" x2="214" y2="196" class="z-floor"/>' +
    /* the machine: real product photo, beacon on top */
    '<g class="z-mc"><ellipse cx="82" cy="197" rx="60" ry="5" fill="transparent" class="z-glow"/><image href="/img/scene/cnc.webp" x="22" y="104" width="120" height="92" class="z-img"/>' +
    '<g class="z-ring"><circle cx="82" cy="90" r="7"/><circle cx="82" cy="90" r="7" class="z-d2"/></g><line x1="82" y1="96" x2="82" y2="104" class="z-pole"/><circle class="z-lamp" cx="82" cy="90" r="6"/>' +
    '<text x="82" y="214" class="z-ml">Machine 4</text>' +
    '<g class="z-bub"><rect x="28" y="50" width="108" height="24" rx="12"/><text x="82" y="66">Stopped · 0:42</text></g><g class="z-bub z-ok"><rect x="28" y="50" width="108" height="24" rx="12"/><text x="82" y="66">Running again</text></g></g>' +
    '<path id="wsb-w" class="z-wire" d="M146 140 C 186 140 200 110 236 110"/><circle cx="146" cy="140" r="3" class="z-end"/>' +
    '<g class="z-sig"><g class="z-pk"><circle r="3.4"/><animateMotion dur="1s" repeatCount="indefinite"><mpath href="#wsb-w"/></animateMotion></g><g class="z-pk"><circle r="3.4"/><animateMotion dur="1s" begin=".5s" repeatCount="indefinite"><mpath href="#wsb-w"/></animateMotion></g></g>' +
    /* the phone: frame, side keys, dynamic island, status bar, app header, notifications, home bar */
    '<g class="z-ph">' +
    '<rect x="235" y="40" width="3" height="16" rx="1.5" class="z-key"/><rect x="235" y="62" width="3" height="26" rx="1.5" class="z-key"/><rect x="372" y="54" width="3" height="32" rx="1.5" class="z-key"/>' +
    '<rect x="238" y="4" width="134" height="214" rx="24" class="z-pf"/><rect x="242" y="8" width="126" height="206" rx="20" class="z-ps"/>' +
    '<rect x="287" y="13" width="36" height="10" rx="5" class="z-island"/>' +
    '<text x="254" y="21" class="z-sb">9:41</text>' +
    '<g class="z-sbi"><rect x="331" y="15" width="2" height="5" rx=".6"/><rect x="334" y="13.5" width="2" height="6.5" rx=".6"/><rect x="337" y="12" width="2" height="8" rx=".6"/>' +
    '<rect x="342" y="13" width="14" height="7" rx="2" class="z-bat"/><rect x="343.5" y="14.5" width="9" height="4" rx="1"/><rect x="356.5" y="15" width="1.4" height="3" rx=".5"/></g>' +
    '<image href="/favicon-512.png" x="250" y="30" width="14" height="14"/><text x="268" y="40.5" class="z-pt">Smart Buddy</text><circle cx="356" cy="37" r="3" class="z-pled"/>' +
    NOTE.map(function (n, i) {
      var y = 52 + i * 42;
      return '<g class="z-nt z-n' + i + '"><rect x="248" y="' + y + '" width="114" height="36" rx="9" class="z-nb"/>' +
        '<image href="/favicon-512.png" x="254" y="' + (y + 6) + '" width="10" height="10"/><text x="268" y="' + (y + 14) + '" class="z-nr">' + n[0] + '</text><text x="356" y="' + (y + 14) + '" class="z-now">now</text>' +
        '<text x="254" y="' + (y + 28) + '" class="z-nm">' + n[2] + '</text><text x="254" y="' + (y + 28) + '" class="z-na">' + n[3] + '</text>' +
        '<g class="z-ack"><circle cx="352" cy="' + (y + 25) + '" r="5.5"/><path d="M349.4 ' + (y + 25) + ' l1.8 2 l3.6 -4"/></g></g>';
    }).join('') +
    '<g class="z-ban"><rect x="248" y="182" width="114" height="18" rx="9"/><text x="305" y="194">Back running in 4 min</text></g>' +
    '<rect x="283" y="206" width="44" height="3" rx="1.5" class="z-home"/></g>' +
    '</svg>' +
    '<div class="wsc-ft"><p><b class="z-told">0 of 3</b> <span>right people told</span></p><p class="z-r"><span>in</span> <b>4 s</b></p></div>';
  function buddy(host) {
    host.innerHTML = BUDDY;
    var mc = host.querySelector('.z-mc'), sig = host.querySelector('.z-sig'), nts = host.querySelectorAll('.z-nt'), ban = host.querySelector('.z-ban'), told = host.querySelector('.z-told');
    return { still: 9.6, frame: function (t) {
      t = t % 12; var live = t < 11.4, stop = live && t >= .8 && t < 9, n = 0;
      tog(mc, 'z-stop', stop); tog(mc, 'z-run', live && t >= 9); tog(sig, 'z-on', stop && t < 6);
      [].forEach.call(nts, function (e, i) { var on = live && t >= 1.8 + i * 1.1, ack = live && t >= 5.4 + i * 1.1; tog(e, 'z-on', on); tog(e, 'z-acked', ack); if (on) n++; });
      tog(ban, 'z-on', live && t >= 9.2);
      txt(told, n + ' of 3');
    } };
  }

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
  [].forEach.call(document.querySelectorAll('[data-ws]'), function (host) {
    var k = host.getAttribute('data-ws'); host.classList.add('wsc', 'wsc-' + k);
    var w = k === 'pulse' ? pulse(host) : k === 'trace' ? trace(host) : k === 'buddy' ? buddy(host) : null;
    if (!w) return; w.acc = 0; w.on = false; host.__w = w; ws.push(w); w.frame(reduce ? w.still : 0);
    if (io) io.observe(host); else { w.on = !reduce; host.classList.add('play'); }
  });
  if (!io && !reduce && ws.length) raf = requestAnimationFrame(loop);

})();
