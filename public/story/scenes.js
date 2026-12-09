/* Yantra24x7 story system: reusable inline-SVG scene functions.
   Each function returns an SVG (or HTML) string. Scenes are decorative (aria-hidden); every fact they show is
   also written as real text in the page, so stories stay crawlable and screen-reader friendly.
   Usage in HTML:  <div data-scene="machine" data-type="vmc"></div>  then  SGScenes.render(root)
   Usage in JS:    el.innerHTML = SGScenes.machine('vmc')                                                   */
(function (w) {
  'use strict';
  var uid = 0;
  function id(p) { uid += 1; return p + uid; }
  function svg(vb, inner, cls) {
    return '<svg class="sg-svg ' + (cls || '') + '" viewBox="' + vb + '" aria-hidden="true" focusable="false">' + inner + '</svg>';
  }
  /* stack light on top of every machine: .sg-lamp takes its colour from the nearest [data-status] */
  function lamp(x, y) {
    return '<rect x="' + (x + 4) + '" y="' + (y + 9) + '" width="2" height="12" fill="#3a4552"/>' +
      '<rect class="sg-lamp" x="' + x + '" y="' + y + '" width="10" height="10" rx="2.5"/>';
  }
  var BODY = 'fill="#28313b" stroke="#3d4955" stroke-width="1.2"';
  var DARK = 'fill="#0b1118" stroke="#46525f" stroke-width="1"';

  /* ---------- machine(type): vmc | imm | laser | press ---------- */
  function machine(type) {
    var g = '<ellipse cx="80" cy="113" rx="64" ry="4.5" fill="#000" opacity=".35"/>';
    if (type === 'imm') {
      g += '<rect x="6" y="96" width="148" height="12" rx="2" fill="#20272f"/>' +
        '<rect x="8" y="50" width="70" height="46" rx="5" ' + BODY + '/>' +
        '<rect x="16" y="58" width="40" height="30" rx="3" ' + DARK + '/>' +
        '<path d="M20 66h32M20 73h32M20 80h32" stroke="#56636f" stroke-width="2"/>' +
        '<rect x="78" y="62" width="74" height="34" rx="4" ' + BODY + '/>' +
        '<path d="M112 62l-6-22h26l-6 22z" fill="#323c47" stroke="#46525f"/>' +
        '<rect x="60" y="40" width="14" height="10" rx="2" fill="#1a2028"/><rect class="sg-scr" x="62" y="42" width="10" height="6" rx="1"/>' +
        lamp(136, 30);
    } else if (type === 'laser') {
      g += '<rect x="10" y="96" width="140" height="12" rx="2" fill="#20272f"/>' +
        '<rect x="12" y="40" width="120" height="56" rx="6" ' + BODY + '/>' +
        '<rect x="20" y="48" width="86" height="36" rx="3" ' + DARK + '/>' +
        '<rect x="24" y="56" width="78" height="4" fill="#3a4552"/><rect class="sg-head" x="56" y="58" width="8" height="10" rx="1" fill="#8b97a3"/>' +
        '<rect x="24" y="76" width="78" height="5" fill="#2c3540"/>' +
        '<rect x="112" y="48" width="16" height="36" rx="3" fill="#1a2028"/><rect class="sg-scr" x="114.5" y="52" width="11" height="8" rx="1"/>' +
        lamp(134, 24);
    } else if (type === 'press') {
      g += '<rect x="30" y="98" width="100" height="10" rx="2" fill="#20272f"/>' +
        '<path d="M36 16h88v82h-20V64H56v34H36z" ' + BODY + '/>' +
        '<rect class="sg-ram" x="58" y="34" width="44" height="14" rx="2" fill="#3a4552"/>' +
        '<path d="M70 48l10 8 10-8" fill="#8b97a3"/><rect x="60" y="60" width="40" height="5" fill="#56636f"/>' +
        '<rect x="104" y="24" width="14" height="22" rx="2" fill="#1a2028"/><rect class="sg-scr" x="106" y="27" width="10" height="7" rx="1"/>' +
        lamp(126, 4);
    } else { /* vmc */
      g += '<rect x="22" y="96" width="116" height="12" rx="2" fill="#20272f"/>' +
        '<rect x="26" y="26" width="108" height="70" rx="6" ' + BODY + '/>' +
        '<rect x="26" y="26" width="108" height="6" rx="3" fill="#323c47"/>' +
        '<rect x="35" y="38" width="64" height="48" rx="4" ' + DARK + '/>' +
        '<rect x="60" y="38" width="14" height="18" fill="#3a4552"/><rect class="sg-tool" x="65" y="56" width="4" height="11" fill="#9aa6b2"/>' +
        '<rect x="42" y="74" width="50" height="5" rx="1" fill="#3a4552"/>' +
        '<rect x="104" y="38" width="22" height="48" rx="3" fill="#1a2028"/><rect class="sg-scr" x="107" y="42" width="16" height="11" rx="1.5"/>' +
        '<circle cx="111" cy="62" r="2" fill="#56636f"/><circle cx="118" cy="62" r="2" fill="#56636f"/><circle cx="111" cy="69" r="2" fill="#56636f"/><circle cx="118" cy="69" r="2" fill="#e5484d" opacity=".7"/>' +
        lamp(116, 2);
    }
    return svg('0 0 160 120', g, 'sg-machine sg-m-' + (type || 'vmc'));
  }

  /* ---------- Yantra mark (gear + wifi), the brand's own logo shape ---------- */
  function mark(x, y, s, col) {
    var c = col || '#F5821F';
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M5 13a7 7 0 0 0 14 0h-3a4 4 0 0 1-8 0z" fill="' + c + '"/>' +
      '<circle cx="12" cy="13" r="2.2" fill="' + c + '"/><g fill="none" stroke="' + c + '" stroke-width="1.8" stroke-linecap="round">' +
      '<path d="M8.48 10.04a4.6 4.6 0 0 1 7.04 0"/><path d="M6.48 8.37a7.2 7.2 0 0 1 11.04 0"/></g></g>';
  }

  /* ---------- gateway(): the Yantra box on the machine ---------- */
  function gateway() {
    return svg('0 0 80 80',
      '<ellipse cx="40" cy="72" rx="26" ry="3" fill="#000" opacity=".35"/>' +
      '<path d="M54 22V8" stroke="#56636f" stroke-width="2.4" stroke-linecap="round"/><circle cx="54" cy="7" r="2.6" fill="#56636f"/>' +
      '<rect x="12" y="22" width="56" height="46" rx="9" fill="#232b34" stroke="#4a5664" stroke-width="1.3"/>' +
      '<rect x="12" y="22" width="56" height="9" rx="4.5" fill="#2e3843"/>' + mark(20, 30, 1.15) +
      '<circle class="sg-led sg-led1" cx="54" cy="44" r="2.6"/><circle class="sg-led sg-led2" cx="54" cy="52" r="2.6"/><circle class="sg-led sg-led3" cx="54" cy="60" r="2.6"/>',
      'sg-gateway');
  }

  /* ---------- part(serial): a turned part with its DPM code ---------- */
  function part(serial) {
    var gid = id('sgp'), s = String(serial || 'A7-20931'), h = 0, cells = '';
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    for (var r = 0; r < 6; r++) for (var c = 0; c < 6; c++) {
      h = (h * 1103515245 + 12345) >>> 0;
      if (r === 0 || c === 0 || (h >> 16) & 1) cells += '<rect x="' + (68 + c * 3) + '" y="' + (31 + r * 3) + '" width="3" height="3"/>';
    }
    return svg('0 0 140 80',
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9d1d9"/><stop offset=".45" stop-color="#8d98a4"/><stop offset="1" stop-color="#4b5560"/></linearGradient></defs>' +
      '<ellipse cx="70" cy="70" rx="56" ry="4" fill="#000" opacity=".3"/>' +
      '<rect x="18" y="22" width="104" height="40" rx="3" fill="url(#' + gid + ')"/>' +
      '<rect x="8" y="30" width="12" height="24" rx="2" fill="url(#' + gid + ')"/><rect x="120" y="28" width="12" height="28" rx="2" fill="url(#' + gid + ')"/>' +
      '<path d="M40 22v40M100 22v40" stroke="#5d6873" stroke-width="1"/>' +
      '<g fill="#1b232c">' + cells + '</g>', 'sg-part');
  }

  /* ---------- person(role): a role icon avatar (never a generated face) ---------- */
  var ROLE = {
    operator: '<path d="M4 18h16M6 18v-2a6 6 0 0 1 12 0v2M10 10V7a2 2 0 0 1 4 0v3"/>',
    supervisor: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
    maintenance: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4 2.6-2.6Z"/>',
    quality: '<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    production: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    plant: '<path d="M3 21V9l6 4V9l6 4V5h4v16H3Z"/>',
    management: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>'
  };
  function person(role) {
    return svg('0 0 24 24', '<g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + (ROLE[role] || ROLE.operator) + '</g>', 'sg-person');
  }

  /* ---------- clock(): analog face; hands are turned by setting --h and --m (degrees) ---------- */
  function clock() {
    var t = '';
    for (var i = 0; i < 12; i++) t += '<line x1="50" y1="8" x2="50" y2="' + (i % 3 ? 13 : 17) + '" transform="rotate(' + i * 30 + ' 50 50)"/>';
    return svg('0 0 100 100',
      '<circle cx="50" cy="50" r="46" class="sg-cf"/><g class="sg-ct">' + t + '</g>' +
      '<line class="sg-hh" x1="50" y1="50" x2="50" y2="27"/><line class="sg-mh" x1="50" y1="50" x2="50" y2="15"/>' +
      '<circle cx="50" cy="50" r="3.5" class="sg-cc"/>', 'sg-clockface');
  }

  /* ---------- chart(values, labels): bars, heights in % ---------- */
  function chart(values, labels) {
    var n = values.length, bw = 300 / n, g = '<line x1="0" y1="160" x2="300" y2="160" class="sg-axis"/>';
    values.forEach(function (v, i) {
      var x = i * bw + bw * 0.2, wd = bw * 0.6, hgt = v * 1.5;
      g += '<rect class="sg-bar" data-v="' + v + '" x="' + x + '" y="' + (160 - hgt) + '" width="' + wd + '" height="' + hgt + '" rx="3"/>' +
        '<text class="sg-bar-v" x="' + (x + wd / 2) + '" y="' + (152 - hgt) + '" text-anchor="middle">' + v + '%</text>' +
        '<text class="sg-bar-l" x="' + (x + wd / 2) + '" y="176" text-anchor="middle">' + (labels ? labels[i] : '') + '</text>';
    });
    return svg('0 0 300 182', g, 'sg-chart');
  }

  /* ---------- tempCurve(): rotomolding in-mold air temperature (PIAT) ---------- */
  function tempCurve() {
    return svg('0 0 300 140',
      '<line x1="0" y1="130" x2="300" y2="130" class="sg-axis"/>' +
      '<path class="sg-curve" d="M0 126 C40 124 60 110 90 84 S140 30 170 24 S205 26 215 34 C240 60 260 96 300 110"/>' +
      '<line class="sg-peak" x1="170" y1="14" x2="170" y2="130"/><circle class="sg-peak-dot" cx="170" cy="24" r="4.5"/>', 'sg-temp');
  }

  /* ---------- phone(inner): HTML phone frame around any content ---------- */
  function phone(inner) {
    return '<div class="sg-phone"><span class="sg-phone-notch" aria-hidden="true"></span><div class="sg-phone-scr">' + (inner || '') + '</div></div>';
  }

  /* ---------- signalPath(d): a dashed path that draws on (--draw 0..1) and carries moving packets ---------- */
  function signalPath(d, vb) {
    var mid = id('sgm');
    return svg(vb || '0 0 600 200',
      '<defs><mask id="' + mid + '" maskUnits="userSpaceOnUse"><path d="' + d + '" pathLength="1" class="sg-sp-mask"/></mask></defs>' +
      '<path d="' + d + '" class="sg-sp-base"/>' +
      '<path d="' + d + '" class="sg-sp-live" mask="url(#' + mid + ')"/>', 'sg-signal');
  }

  var API = { machine: machine, gateway: gateway, part: part, person: person, clock: clock, chart: chart, tempCurve: tempCurve, phone: phone, signalPath: signalPath, mark: mark };

  /* fill every [data-scene] inside root */
  API.render = function (root) {
    [].forEach.call((root || document).querySelectorAll('[data-scene]'), function (el) {
      if (el.getAttribute('data-done')) return;
      var k = el.getAttribute('data-scene'), a = el.dataset;
      var out = k === 'machine' ? machine(a.type)
        : k === 'part' ? part(a.serial)
        : k === 'person' ? person(a.role)
        : k === 'chart' ? chart(JSON.parse(a.values || '[]'), JSON.parse(a.labels || '[]'))
        : k === 'signal' ? signalPath(a.d, a.vb)
        : API[k] ? API[k]() : '';
      if (k === 'chart' || k === 'signal') el.insertAdjacentHTML('afterbegin', out); else el.innerHTML = out;
      el.setAttribute('data-done', '1');
    });
  };
  w.SGScenes = API;
})(window);
