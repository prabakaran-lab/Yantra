/* Products hero, cinematic stage: a full-width shop floor with five real machines.
   For each of the eight products the camera glides to the machine that product watches, a live card opens,
   one reading is flagged and the decision lands underneath. A tab row under the stage shows progress and lets
   visitors jump to any product. Sample data. Runs only while on screen; still frame for reduced motion. */
(function () {
  'use strict';
  var host = document.querySelector('.hs3d'); if (!host) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 1200, H = 418, FY = 352, CX = 400, CY = 270, Z = 1.42, LEN = 6.4;
  /* machines on the floor: [image, label, ratio, centre x] */
  var M = [['cnc', 'CNC 02', 1.3, 150], ['injection-molding', 'IMM 05', 2.308, 385], ['cnc', 'VMC 01', 1.3, 615], ['press-brake', 'Press 04', 1.327, 830], ['die-casting', 'Die cast 07', 2.036, 1045]];
  /* product, machine index, see-line, readings [label, value, flagged value], flag row, flag text, decision, result */
  var L = [
    ['Production Monitoring', 1, 'Status, cycles and part count, live', [['OEE today', '82%'], ['Parts', '1,284 / 1,500'], ['Spindle', 'Running', 'Idle 12 min']], 2, 'IMM 05 idle for 12 minutes', 'Supervisor alerted on the floor', 'Back running in minutes'],
    ['Traceability', 2, 'Every part scanned and followed', [['Part', 'YAN-2567'], ['DPM scan', 'Matched'], ['Inspect step', 'Pending', 'Skipped']], 2, 'YAN-2567 skipped the Inspect step', 'VMC 01 locked until the check is done', 'Zero escapes to the customer'],
    ['Health Monitoring', 4, 'Load, temperature and batteries', [['Hydraulic load', '64%'], ['Battery', 'OK'], ['Servo temp', '41 °C', '58 °C ↑']], 2, 'Servo running 17 °C hotter than usual', 'Maintenance booked for Friday', 'No breakdown, no lost shift'],
    ['Tool Life', 0, 'Every cut counted on every tool', [['Tool T101', '62% used', '85% used'], ['Tool T07', '42% used'], ['Cuts today', '1,284']], 0, 'Tool T101 is at 85% of its life', 'Change T101 at shift end', 'No surprise stop mid-batch'],
    ['Energy Management', 3, 'Power metered for every part', [['Power now', '3.1 kW'], ['Per part', '0.42 kWh'], ['Idle draw', '0.2 kW', '0.6 kW']], 2, '0.6 kW wasted between batches', 'Auto-standby between batches', 'Lower energy cost per part'],
    ['Digital Shop Floor', 1, 'Instructions on the operator’s screen', [['Control plan', 'v3 · open'], ['Operator', 'Signed in'], ['Checklist', '8 / 8', '6 / 8 done']], 2, '2 checks still open before release', 'Release held until both are signed', 'No paper, every check on record'],
    ['ERP Connect', 2, 'Live counts straight into your ERP', [['Order', 'SO-4471'], ['Sent to ERP', '1,284 pcs'], ['Material', 'Batch B-221', '40 min left']], 2, 'Material runs out in 40 minutes', 'Stores told to issue the next batch', 'No manual entry, no waiting'],
    ['Part Program', 0, 'Every program on the machine, versioned', [['Program', 'O1024 rev B'], ['Backup', 'Saved 09:41'], ['Vs master', 'Same', '2 lines changed']], 2, '2 lines differ from the approved master', 'Change sent for approval first', 'Right program, every time']
  ];
  function img(n, cx, by, maxW, maxH, r) { var w = maxW, h = w / r; if (h > maxH) { h = maxH; w = h * r; } return { s: '<image href="/img/scene/' + n + '.webp" x="' + (cx - w / 2).toFixed(1) + '" y="' + (by - h).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" class="st-img"/>', top: by - h }; }
  var tops = [], wid = [];
  var s = '<svg class="st-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="A shop floor with five machines; for each Yantra24x7 product the view moves to one machine, flags a reading and shows the decision">' +
    '<defs><linearGradient id="st-fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f1ea"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
    '<radialGradient id="st-sp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe7cc" stop-opacity=".9"/><stop offset="1" stop-color="#ffe7cc" stop-opacity="0"/></radialGradient>' +
    '<clipPath id="st-clip"><rect width="' + W + '" height="' + H + '" rx="30"/></clipPath></defs>' +
    '<rect width="' + W + '" height="' + H + '" rx="30" class="st-panel"/><g clip-path="url(#st-clip)"><g class="st-cam">' +
    '<rect x="-400" y="' + FY + '" width="' + (W + 800) + '" height="200" fill="url(#st-fl)"/><line x1="-400" x2="' + (W + 400) + '" y1="' + FY + '" y2="' + FY + '" class="st-floor"/>' +
    '<ellipse class="st-spot" cx="0" cy="' + (FY - 60) + '" rx="170" ry="120" fill="url(#st-sp)"/>' +
    '<path d="M60 70 H1140" class="st-rail"/>';
  M.forEach(function (m, i) {
    var im = img(m[0], m[3], FY, 196, 150, m[2]); tops.push(im.top); wid.push(Math.min(196, 150 * m[2]));
    s += '<path id="st-w' + i + '" d="M' + m[3] + ' ' + (im.top - 6) + ' V 70" class="st-wire"/>' +
      '<g class="st-pk"><circle r="3"/><animateMotion dur="1.6s" begin="-' + (i * .3) + 's" repeatCount="indefinite"><mpath href="#st-w' + i + '"/></animateMotion></g>' +
      '<g class="st-m" data-i="' + i + '"><ellipse cx="' + m[3] + '" cy="' + (FY + 1) + '" rx="92" ry="6" class="st-sh"/>' + im.s +
      '<text x="' + (m[3] - 30) + '" y="' + (FY + 24) + '" class="st-l">' + m[1] + '</text>' +
      '<g class="st-chip" transform="translate(' + (m[3] + 44) + ' ' + (FY + 20) + ')"><rect x="-34" y="-9" width="68" height="18" rx="9"/><circle cx="-23" r="3.2"/><text x="-15" y="3.5">Running</text></g></g>';
  });
  s += '</g>' +
    /* screen-space layer: live badge, card, leader, decision */
    '<g class="st-badge" transform="translate(28 28)"><rect width="216" height="34" rx="17"/><image href="/img/scene/gateway.webp?v=5" x="8" y="4" width="30" height="26"/><text x="46" y="21.5">Yantra · 5 machines live</text><circle cx="200" cy="17" r="4"/></g>' +
    '<text x="' + (W - 30) + '" y="49" class="st-n">01 / 08</text>' +
    '<path class="st-lead" pathLength="1" d=""/><circle cx="0" cy="0" r="5" class="st-ldot"/>' +
    '<g class="st-card"><rect width="460" height="268" rx="22" class="st-cb"/>' +
    '<text x="26" y="36" class="st-ck"></text><text x="26" y="64" class="st-ct"></text>' +
    [0, 1, 2].map(function (r) { var y = 92 + r * 34; return '<g class="st-row r' + r + '"><line x1="26" x2="434" y1="' + (y - 12) + '" y2="' + (y - 12) + '" class="st-rl"/><text x="26" y="' + (y + 9) + '" class="st-rk"></text><text x="434" y="' + (y + 9) + '" class="st-rv"></text></g>'; }).join('') +
    '<g class="st-dec" transform="translate(10 192)"><rect width="440" height="66" rx="16" class="st-db"/><g transform="translate(32 33)"><circle r="16" class="st-di"/><path d="M-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0" class="st-ie"/><path d="M0 -6 v7 M0 5.5 v.5" class="st-if"/><path d="M-6 0 h12 M2 -5 l5 5 l-5 5" class="st-ia"/></g>' +
    '<text x="60" y="27" class="st-dk"></text><text x="60" y="47" class="st-d1"></text><g class="st-ok" transform="translate(410 33)"><circle r="13"/><path d="M-5 0 l3.5 3.8 l6.8 -7.2"/></g></g></g>' +
    '</g></svg>' +
    '<div class="st-tabs" role="tablist">' + L.map(function (l, i) { return '<button type="button" role="tab" data-k="' + i + '"><i></i><span>' + l[0] + '</span></button>'; }).join('') + '</div>';
  host.innerHTML = s; host.classList.add('st');
  host.closest('.pr-hero') && host.closest('.pr-hero').classList.add('pr-stage');
  var $ = function (q) { return host.querySelector(q); }, $$ = function (q) { return host.querySelectorAll(q); };
  var lead = $('.st-lead'), ldot = $('.st-ldot'), cam = $('.st-cam'), spot = $('.st-spot'), ms = $$('.st-m'), chips = $$('.st-chip text'), tabs = $$('.st-tabs button'), bars = $$('.st-tabs i'), n = $('.st-n');
  var ck = $('.st-ck'), ct = $('.st-ct'), rows = $$('.st-row'), dk = $('.st-dk'), d1 = $('.st-d1');
  var cur = -1, beat = -1, zoomed = null;
  function setCam(mx, z) {
    var key = mx + ':' + z; if (zoomed === key) return; zoomed = key;
    var cx = z === 1 ? 600 : CX; cam.style.transform = 'translate(' + (cx - mx * z) + 'px,' + (CY - CY * z) + 'px) scale(' + z + ')';
  }
  function frame(t) {
    var k = Math.floor(t / LEN) % L.length, tt = t % LEN, l = L[k], mi = l[1], m = M[mi];
    if (k !== cur) {
      cur = k; beat = -1;
      n.textContent = ('0' + (k + 1)).slice(-2) + ' / 08';
      ck.textContent = ('0' + (k + 1)).slice(-2) + ' · ' + l[0].toUpperCase(); ct.textContent = l[2];
      [].forEach.call(rows, function (r, i) { r.querySelector('.st-rk').textContent = l[3][i][0]; r.querySelector('.st-rv').textContent = l[3][i][1]; r.classList.toggle('flag', i === l[4]); });
      spot.setAttribute('cx', m[3]);
      var lx = CX + wid[mi] * Z * .22, ly = CY + (tops[mi] + 26 - CY) * Z;
      lead.setAttribute('d', 'M' + lx.toFixed(0) + ' ' + ly.toFixed(0) + ' C ' + (lx + 90).toFixed(0) + ' ' + ly.toFixed(0) + ' ' + 600 + ' 120 ' + 690 + ' 120');
      ldot.setAttribute('cx', lx.toFixed(0)); ldot.setAttribute('cy', ly.toFixed(0));
      [].forEach.call(tabs, function (b, i) { b.classList.toggle('on', i === k); b.classList.toggle('past', i < k); b.setAttribute('aria-selected', i === k ? 'true' : 'false'); });
    }
    [].forEach.call(bars, function (b, i) { b.style.transform = 'scaleX(' + (i < k ? 1 : i > k ? 0 : Math.min(1, tt / LEN)).toFixed(3) + ')'; });
    var inZ = tt > .7 && tt < LEN - .8;
    setCam(inZ ? m[3] : 600, inZ ? Z : 1, inZ);
    var b = tt < 1.5 ? 0 : tt < 2.9 ? 1 : tt < 4.3 ? 2 : 3;
    if (tt > LEN - .8) b = 4;
    if (b !== beat) {
      beat = b;
      host.classList.toggle('s-card', b >= 1 && b <= 3); host.classList.toggle('s-flag', b >= 2 && b <= 3); host.classList.toggle('s-act', b === 3);
      [].forEach.call(ms, function (g, i) { g.classList.toggle('dim', b >= 0 && b <= 3 && inZ && i !== mi); g.classList.toggle('foc', i === mi && b <= 3); g.classList.toggle('bad', i === mi && b === 2); });
      [].forEach.call(chips, function (c, i) { c.textContent = i === mi && b === 2 ? 'Flagged' : i === mi && b === 3 ? 'Handled' : 'Running'; });
      var fr = rows[l[4]].querySelector('.st-rv'); fr.textContent = b >= 2 && b <= 3 && l[3][l[4]][2] ? l[3][l[4]][2] : l[3][l[4]][1];
      if (b <= 1) { dk.textContent = 'WATCHING · ' + m[1].toUpperCase(); d1.textContent = '3 signals read live from the controller'; }
      if (b === 2) { dk.textContent = 'FLAGGED · ' + l[0].toUpperCase(); d1.textContent = l[5]; }
      if (b === 3) { dk.textContent = 'DECISION · ' + l[7].toUpperCase(); d1.textContent = l[6]; }
    }
    host.classList.toggle('s-done', b === 3 && tt > 5);
  }
  var acc = 0, last = 0, raf = 0, on = false;
  [].forEach.call(tabs, function (b) { b.addEventListener('click', function () { acc = (+b.getAttribute('data-k')) * LEN + .75; cur = -1; frame(acc); }); });
  host.__frame = function (t) { acc = t; cur = -1; frame(t); };
  if (reduce) { frame(3 * LEN + 4.6); return; }
  function loop(ts) { acc += last ? Math.min(.1, (ts - last) / 1000) : 0; last = ts; frame(acc); raf = on ? requestAnimationFrame(loop) : 0; }
  frame(0);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { on = es[0].isIntersecting; host.classList.toggle('play', on); last = 0; if (on && !raf) raf = requestAnimationFrame(loop); }, { threshold: .15 }).observe(host);
  else { on = true; host.classList.add('play'); raf = requestAnimationFrame(loop); }
})();
