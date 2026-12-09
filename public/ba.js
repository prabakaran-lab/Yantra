/* Home · "Yantra tells you" — the SaaS platform at work, not the machines.
   Left: the Yantra24x7 web app (sidebar, KPIs, six machine tiles, an insight card). Right: the operator's phone.
   Three short stories loop: a machine goes idle / a tool wears out / an inspection is skipped. Each runs
   SEE (the tile turns) -> UNDERSTAND (insight card with the cause) -> ALERT (phone) -> ACT (reply) -> RESULT.
   A step rail under the stage follows along. Sample data. Runs only while on screen; still frame for reduced motion. */
(function () {
  'use strict';
  var host = document.querySelector('[data-ba]'); if (!host) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 1200, H = 560, LEN = 8;
  var AX = 24, AY = 16, AW = 840, AH = 476, MX0 = 210, MW = 630;
  var PX = 896, PY = 16, PW = 276, PH = 476;
  var TILES = [['CNC 01', 'cnc'], ['CNC 02', 'cnc'], ['VMC 03', 'cnc'], ['VMC 04', 'cnc'], ['IMM 05', 'imm'], ['Press 06', 'press']];
  var MENU = ['Overview', 'Machines', 'Alerts', 'Tool life', 'Traceability', 'Reports'];
  var S = [
    { m: 1, t: 0, mod: 'Production Monitoring', st: 'Idle 6 min', cause: 'CNC 02 idle for 6 min', why: 'Cause: no material at the machine', who: 'Operator · Line 2', msg: 'CNC 02 is waiting for material', ack: '✓ Refilled', res: '18 min recovered', resv: '+36 parts' },
    { m: 3, t: 3, mod: 'Tool Life', st: 'T101 · 92%', cause: 'Tool T101 at 92% on VMC 04', why: 'Will break mid-batch in about 40 min', who: 'Maintenance team', msg: 'Change T101 on VMC 04 now', ack: '✓ Tool changed', res: 'Breakdown avoided', resv: '0 stops' },
    { m: 4, t: 4, mod: 'Traceability', st: 'Locked', cause: 'Inspect step skipped on YAN-2567', why: 'IMM 05 locked until the part is checked', who: 'Quality team', msg: 'YAN-2567 needs inspection', ack: '✓ Inspected', res: 'Bad part stopped', resv: '0 escapes' }
  ];
  var IC = {
    cnc: '<rect x="-11" y="-9" width="22" height="18" rx="3"/><path d="M-5 -9v-4h10v4M-2 0h4"/>',
    laser: '<rect x="-12" y="-3" width="24" height="10" rx="2"/><path d="M-4 -3v-8h8v8M0 -11v-3"/>',
    imm: '<rect x="-12" y="-6" width="24" height="12" rx="2"/><path d="M-4 -6v-5h8v5M-12 0h-2"/>',
    press: '<rect x="-10" y="-11" width="20" height="8" rx="2"/><path d="M-6 -3v8l6 4 6-4v-8"/>'
  };
  var s = '<svg class="yb-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="The Yantra24x7 platform spots a machine problem, explains the cause, alerts the right person on their phone and shows the result">' +
    '<defs><clipPath id="yb-app"><rect x="' + AX + '" y="' + AY + '" width="' + AW + '" height="' + AH + '" rx="20"/></clipPath></defs>' +
    '<rect x="' + AX + '" y="' + AY + '" width="' + AW + '" height="' + AH + '" rx="20" class="yb-win"/><g clip-path="url(#yb-app)">' +
    '<rect x="' + AX + '" y="' + AY + '" width="' + AW + '" height="44" class="yb-bar"/>' +
    '<circle cx="' + (AX + 22) + '" cy="' + (AY + 22) + '" r="5" class="yb-dt"/><circle cx="' + (AX + 38) + '" cy="' + (AY + 22) + '" r="5" class="yb-dt"/><circle cx="' + (AX + 54) + '" cy="' + (AY + 22) + '" r="5" class="yb-dt"/>' +
    '<image href="/img/logo.png" x="' + (AX + 76) + '" y="' + (AY + 11) + '" width="96" height="23"/>' +
    '<rect x="' + (AX + 310) + '" y="' + (AY + 10) + '" width="240" height="24" rx="12" class="yb-url"/><text x="' + (AX + 430) + '" y="' + (AY + 26) + '" class="yb-urlt">app.yantra24x7.com / plant-1</text>' +
    '<g transform="translate(' + (AX + AW - 86) + ' ' + (AY + 10) + ')"><rect width="70" height="24" rx="12" class="yb-live"/><circle cx="16" cy="12" r="3.5" class="yb-ld"/><text x="26" y="16.5" class="yb-lt">LIVE</text></g>' +
    '<rect x="' + AX + '" y="' + (AY + 44) + '" width="170" height="' + (AH - 44) + '" class="yb-side"/>' +
    MENU.map(function (m, i) { var y = AY + 74 + i * 40; return '<g class="yb-mi"><rect x="' + (AX + 12) + '" y="' + (y - 15) + '" width="146" height="30" rx="9"/><circle cx="' + (AX + 30) + '" cy="' + y + '" r="4"/><text x="' + (AX + 44) + '" y="' + (y + 4.5) + '">' + m + '</text></g>'; }).join('') +
    '<g transform="translate(' + (AX + 14) + ' ' + (AY + AH - 60) + ')"><rect width="142" height="46" rx="12" class="yb-modb"/><text x="12" y="18" class="yb-modk">ACTIVE MODULE</text><text x="12" y="36" class="yb-modv"></text></g>';
  var KW = (MW - 36) / 4, KY = AY + 62;
  ['OEE today', 'Running', 'Open alerts', 'Parts today'].forEach(function (k, i) {
    var x = MX0 + i * (KW + 12);
    s += '<g class="yb-kpi" data-i="' + i + '"><rect x="' + x + '" y="' + KY + '" width="' + KW + '" height="72" rx="14"/><text x="' + (x + 14) + '" y="' + (KY + 24) + '" class="yb-kk">' + k + '</text><text x="' + (x + 14) + '" y="' + (KY + 56) + '" class="yb-kv"></text></g>';
  });
  var TW = (MW - 24) / 3, TH = 92, TY = KY + 88;
  TILES.forEach(function (t, i) {
    var x = MX0 + (i % 3) * (TW + 12), y = TY + Math.floor(i / 3) * (TH + 12), seg = '';
    for (var k = 0; k < 10; k++) seg += '<rect x="' + (x + 14 + k * (TW - 28) / 10 + 1).toFixed(1) + '" y="' + (y + 64) + '" width="' + ((TW - 28) / 10 - 2).toFixed(1) + '" height="10" rx="2" class="yb-tseg' + ((k * 3 + i) % 7 === 0 ? ' i' : '') + '"/>';
    s += '<g class="yb-tile"><rect x="' + x + '" y="' + y + '" width="' + TW + '" height="' + TH + '" rx="14" class="yb-tb"/>' +
      '<g transform="translate(' + (x + 30) + ' ' + (y + 32) + ')" class="yb-ti">' + IC[t[1]] + '</g>' +
      '<text x="' + (x + 54) + '" y="' + (y + 28) + '" class="yb-tn">' + t[0] + '</text><text x="' + (x + 54) + '" y="' + (y + 45) + '" class="yb-ts">Running</text>' +
      '<rect x="' + (x + 14) + '" y="' + (y + 62) + '" width="' + (TW - 28) + '" height="14" rx="4" class="yb-tl"/>' + seg +
      '<circle cx="' + (x + TW - 18) + '" cy="' + (y + 22) + '" r="5" class="yb-tdot"/><circle cx="' + (x + TW - 18) + '" cy="' + (y + 22) + '" r="5" class="yb-tring"/></g>';
  });
  var IY = TY + 2 * (TH + 12) + 4, IH = AY + AH - IY - 16;
  s += '<g class="yb-ins"><rect x="' + MX0 + '" y="' + IY + '" width="' + MW + '" height="' + IH + '" rx="16" class="yb-ib"/>' +
    '<g transform="translate(' + (MX0 + 36) + ' ' + (IY + IH / 2) + ')"><circle r="18" class="yb-ii"/><path d="M-4 -4a4.5 4.5 0 1 1 6.4 4.1V3h-4.8V.1A4.5 4.5 0 0 1-4-4ZM-2 7h4" class="yb-iis"/></g>' +
    '<text x="' + (MX0 + 68) + '" y="' + (IY + IH / 2 - 14) + '" class="yb-ik">YANTRA INSIGHT</text><text x="' + (MX0 + 68) + '" y="' + (IY + IH / 2 + 6) + '" class="yb-i1"></text><text x="' + (MX0 + 68) + '" y="' + (IY + IH / 2 + 24) + '" class="yb-i2"></text>' +
    '<g class="yb-ibtn" transform="translate(' + (MX0 + MW - 132) + ' ' + (IY + IH / 2 - 15) + ')"><rect width="116" height="30" rx="15"/><text x="58" y="19.5">Alert sent ✓</text></g></g></g>';
  s += '<g class="yb-ph"><rect x="' + (PX - 3) + '" y="' + (PY + 90) + '" width="3" height="40" rx="1.5" class="yb-key"/><rect x="' + (PX + PW) + '" y="' + (PY + 110) + '" width="3" height="56" rx="1.5" class="yb-key"/>' +
    '<rect x="' + PX + '" y="' + PY + '" width="' + PW + '" height="' + PH + '" rx="38" class="yb-pf"/><rect x="' + (PX + 9) + '" y="' + (PY + 9) + '" width="' + (PW - 18) + '" height="' + (PH - 18) + '" rx="30" class="yb-ps"/>' +
    '<rect x="' + (PX + PW / 2 - 40) + '" y="' + (PY + 18) + '" width="80" height="22" rx="11" class="yb-isl"/><text x="' + (PX + 32) + '" y="' + (PY + 34) + '" class="yb-pt">9:41</text>' +
    '<image href="/favicon-512.png" x="' + (PX + 24) + '" y="' + (PY + 58) + '" width="26" height="26"/><text x="' + (PX + 58) + '" y="' + (PY + 70) + '" class="yb-pa">Smart Buddy</text><text x="' + (PX + 58) + '" y="' + (PY + 85) + '" class="yb-pas">the right alert, the right person</text>' +
    '<line x1="' + (PX + 24) + '" x2="' + (PX + PW - 24) + '" y1="' + (PY + 102) + '" y2="' + (PY + 102) + '" class="yb-pl"/>' +
    '<g class="yb-n"><rect x="' + (PX + 20) + '" y="' + (PY + 118) + '" width="' + (PW - 40) + '" height="92" rx="18" class="yb-nb"/><text x="' + (PX + 36) + '" y="' + (PY + 142) + '" class="yb-nk"></text><text x="' + (PX + PW - 36) + '" y="' + (PY + 142) + '" class="yb-nt">now</text>' +
    '<text x="' + (PX + 36) + '" y="' + (PY + 168) + '" class="yb-n1"></text><text x="' + (PX + 36) + '" y="' + (PY + 188) + '" class="yb-n2">Tap to open the machine</text></g>' +
    '<g class="yb-a"><rect x="' + (PX + 70) + '" y="' + (PY + 224) + '" width="' + (PW - 90) + '" height="42" rx="21" class="yb-ab"/><text x="' + (PX + PW - 38) + '" y="' + (PY + 250) + '" class="yb-at"></text></g>' +
    '<g class="yb-r"><rect x="' + (PX + 20) + '" y="' + (PY + 292) + '" width="' + (PW - 40) + '" height="120" rx="20" class="yb-rb"/><text x="' + (PX + PW / 2) + '" y="' + (PY + 324) + '" class="yb-rk">RESULT · EXAMPLE</text>' +
    '<text x="' + (PX + PW / 2) + '" y="' + (PY + 364) + '" class="yb-rv"></text><text x="' + (PX + PW / 2) + '" y="' + (PY + 392) + '" class="yb-rl"></text></g>' +
    '<rect x="' + (PX + PW / 2 - 50) + '" y="' + (PY + PH - 24) + '" width="100" height="5" rx="2.5" class="yb-home"/></g>' +
    '<path id="yb-link" d="M' + (AX + AW) + ' ' + (IY + IH / 2) + ' C ' + (AX + AW + 20) + ' ' + (IY + IH / 2) + ' ' + (PX - 20) + ' ' + (PY + 164) + ' ' + PX + ' ' + (PY + 164) + '" class="yb-lk"/>' +
    '<circle r="4" class="yb-lp"><animateMotion dur=".9s" repeatCount="indefinite"><mpath href="#yb-link"/></animateMotion></circle>' +
    '<g class="yb-rail" transform="translate(0 ' + (H - 34) + ')"><line x1="200" x2="1000" y1="0" y2="0" class="yb-rl0"/><line x1="200" x2="200" y1="0" y2="0" class="yb-rl1"/>' +
    ['Connect', 'See', 'Understand', 'Alert', 'Act', 'Improve'].map(function (n, i) { var x = 200 + i * 160; return '<g class="yb-step"><circle cx="' + x + '" cy="0" r="9"/><text x="' + x + '" y="26">' + n + '</text></g>'; }).join('') + '</g>' +
    '</svg>';
  host.innerHTML = s; host.classList.add('yb');
  var $ = function (q) { return host.querySelector(q); }, $$ = function (q) { return host.querySelectorAll(q); };
  var tiles = $$('.yb-tile'), menu = $$('.yb-mi'), kv = $$('.yb-kv'), steps = $$('.yb-step'), rl1 = $('.yb-rl1');
  var cur = -1, beat = -1;
  function frame(T) {
    var k = Math.floor(T / LEN) % S.length, tt = T % LEN, sc = S[k];
    var b = tt < 1 ? 1 : tt < 2.2 ? 2 : tt < 3.4 ? 3 : tt < 4.8 ? 4 : tt < 5.8 ? 5 : 6;
    if (k !== cur) {
      cur = k; beat = -1;
      $('.yb-modv').textContent = sc.mod; $('.yb-i1').textContent = sc.cause; $('.yb-i2').textContent = sc.why;
      $('.yb-nk').textContent = sc.who; $('.yb-n1').textContent = sc.msg; $('.yb-at').textContent = sc.ack; $('.yb-rv').textContent = sc.resv; $('.yb-rl').textContent = sc.res;
      [].forEach.call(menu, function (g, i) { g.classList.toggle('on', i === sc.t); });
    }
    if (b !== beat) {
      beat = b;
      [].forEach.call(tiles, function (g, i) {
        var bad = i === sc.m && b >= 2 && b <= 4, ok = i === sc.m && b >= 5;
        g.classList.toggle('bad', bad); g.classList.toggle('ok', ok); g.classList.toggle('focus', i === sc.m && b >= 2);
        g.querySelector('.yb-ts').textContent = bad ? sc.st : ok ? 'Back running' : 'Running';
      });
      host.setAttribute('data-b', b);
      var lit = b - 1;
      [].forEach.call(steps, function (g, i) { g.classList.toggle('on', i <= lit); g.classList.toggle('now', i === lit); });
      rl1.setAttribute('x2', 200 + lit * 160);
    }
    kv[0].textContent = (78 + (b >= 2 && b <= 4 ? -2 : b >= 6 ? 1 : 0)) + '%';
    kv[1].textContent = (b >= 2 && b <= 4 && sc.m !== 3 ? 5 : 6) + ' / 6';
    kv[2].textContent = b >= 2 && b <= 4 ? '1' : '0';
    kv[3].textContent = (1200 + Math.floor((T % (LEN * 3)) * 9)).toLocaleString('en-US');
  }
  host.__frame = function (t) { cur = -1; frame(t); };
  if (reduce) { frame(LEN - 1); return; }
  var acc = 0, last = 0, raf = 0, on = false;
  function loop(ts) { acc += last ? Math.min(.1, (ts - last) / 1000) : 0; last = ts; frame(acc); raf = on ? requestAnimationFrame(loop) : 0; }
  frame(0);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { var was = on; on = es[0].isIntersecting; host.classList.toggle('play', on); last = 0; if (on && !was) acc = 0; if (on && !raf) raf = requestAnimationFrame(loop); }, { threshold: .3 }).observe(host);
  else { on = true; host.classList.add('play'); raf = requestAnimationFrame(loop); }
})();
