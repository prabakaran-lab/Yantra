/* Solution mega menu.
   Desktop: three tabs on the left (use case / team / industry), the items of that tab in the middle, and a live
   preview on the right that changes as you hover an item: the machine it applies to, a live result chip and a line
   on what it does. Phone/tablet: an accordion inside the full-screen menu. Injected into the header on every page. */
(function () {
  'use strict';
  var I = {
    mon: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M7 12l3-3 2 2 4-4"/>',
    idle: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>',
    oee: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    ai: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/><path d="m12 8 1 2.5 2.5 1-2.5 1L12 15l-1-2.5-2.5-1 2.5-1Z"/>',
    trace: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3M21 14v7h-7M17 21v-4"/>',
    health: '<path d="M3 12h4l2-5 4 10 2-5h6"/>',
    tool: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4 2.6-2.6Z"/>',
    energy: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>',
    paper: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="m9 12 2 2 4-4M9 7h6"/>',
    erp: '<path d="M4 8h12M12 4l4 4-4 4M20 16H8M12 12l-4 4 4 4"/>',
    prog: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13 5l-2 14"/>',
    roto: '<circle cx="12" cy="12" r="3"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
    ops: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    ci: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
    mnt: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4 2.6-2.6Z"/>',
    qa: '<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    fl: '<path d="M4 18h16M6 18v-2a6 6 0 0 1 12 0v2M10 10V7a2 2 0 0 1 4 0v3"/>',
    exe: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
    it: '<ellipse cx="12" cy="5.5" rx="8" ry="2.5"/><path d="M4 5.5v13c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5v-13M4 12c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5"/>',
    aero: '<path d="M10.5 13.5 3 11l1.5-1.5 7.5.5 4-4a2.1 2.1 0 0 1 3 3l-4 4 .5 7.5L14 22l-2.5-7.5Z"/>',
    auto: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
    cm: '<path d="M3 21V9l6 4V9l6 4V5h4v16H3Z"/>',
    job: '<path d="M3 21V10l5 3v-3l5 3V6h2l1 15H3Z"/><path d="M18 21V3h3v18"/>',
    med: '<path d="M20.8 8.6a5 5 0 0 0-8.8-3.2 5 5 0 0 0-8.8 3.2c0 5.7 8.8 11.4 8.8 11.4s8.8-5.7 8.8-11.4Z"/><path d="M3.5 11h4l1.5-3 3 6 1.5-3h7"/>',
    heavy: '<path d="M4 21h8M6 21V9l4-6 8 4-2 3"/><path d="M16 10v4a2 2 0 1 0 4 0"/>',
    piat: '<path d="M14 14.8V5a2 2 0 1 0-4 0v9.8a4 4 0 1 0 4 0Z"/><path d="M12 9v7"/>',
    prec: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="1.5"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>',
    def: '<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z"/><path d="m12 8.5 1.1 2.3 2.5.3-1.8 1.7.5 2.5L12 14l-2.3 1.3.5-2.5-1.8-1.7 2.5-.3Z"/>',
    pump: '<path d="M3 15h18M12 15V9M8 9h8M6 15v4M18 15v4"/>',
    rim: '<circle cx="12" cy="12" r="3"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>'
  };
  function ic(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + I[k] + '</svg>'; }
  var SOL = [
    ['By team', 'Who it helps', [
      ['fl', 'Operator', 'Guided steps, the right alert', '/resources/digital-work-instructions-for-operators', 'press-brake', 'Alert', 'In seconds', '/img/team/operator.webp', 1, '', 'face'],
      ['mnt', 'Maintenance', 'Fix it before it breaks', '/resources/maintenance-alerts-and-breakdown-tracking', 'die-casting', 'Breakdowns', 'Flagged early', '/img/team/maintenance.webp', 1, '', 'face'],
      ['ci', 'Supervisor', 'See every machine, every shift', '/resources/shift-production-monitoring-for-supervisors', 'die-casting', 'Shift view', 'Live', '/img/team/supervisor.webp', 1, '', 'face'],
      ['oee', 'Production Manager', 'Find the bottleneck with data', '/resources/bottleneck-analysis-for-production-managers', 'injection-molding', 'Top losses', 'Ranked', '/img/team/production.webp', 1, '', 'face'],
      ['qa', 'Quality Engineer', 'Catch the error at the gate', '/resources/quality-control-software-for-manufacturing', 'cnc', 'Escapes', '0', '/img/team/quality.webp', 1, '', 'face'],
      ['cm', 'Plant Head', 'The whole plant on one screen', '/resources/plant-performance-dashboard', 'cnc', 'All lines', 'One view', '/img/team/plant.webp', 1, '', 'face'],
      ['exe', 'Management', 'Capacity and ROI you can see', '/resources/manufacturing-management-dashboard', 'cnc', 'Hidden capacity', 'Measured', '/img/team/management.webp', 1, '', 'face']]],
    ['By industry', 'Where it runs', [
      ['aero', 'Aerospace', 'Traceable, audit-ready parts', '/resources/aerospace-manufacturing-traceability', 'cnc', 'Every part', 'Traced', '/img/industries/aerospace-sm.webp', 1.25, '', 'ph'],
      ['auto', 'Auto Components', 'High-volume runs, live OEE', '/resources/auto-component-manufacturing-software', 'cnc', 'Line OEE', 'Live', '/img/industries/auto-components-sm.webp', 1.25, '', 'ph'],
      ['prec', 'Precision Engineering', 'Tight tolerances, checked per part', '/resources/precision-engineering-production-software', 'cnc', 'Bore Ø', 'In tolerance'],
      ['def', 'Defense', 'Serial-level records kept inside your plant', '/resources/defense-manufacturing-traceability', 'cnc', 'Every serial', 'Logged', '/img/industries/defense-sm.webp', 1.25, '', 'ph'],
      ['med', 'Medical Devices', 'Batch records without paper', '/resources/medical-device-manufacturing-software', 'cnc', 'Batch record', 'Digital', '/img/industries/medical-devices-sm.webp', 1.25, '', 'ph'],
      ['pump', 'Pumps & Valves', 'Every machined part on record', '/resources/pump-valve-manufacturing-traceability', 'cnc', 'Escapes', '0', '/img/industries/pumps-valves-sm.webp', 1.25, '', 'ph'],
      ['energy', 'Energy & Power Equipment', 'Long-cycle heavy parts tracked step by step', '/resources/power-equipment-manufacturing-software', 'cnc', 'Every checkpoint', 'Recorded', '/img/industries/energy-sm.webp', 1.25, '', 'ph'],
      ['rim', 'Rotomolding', 'Every arm, cycle and lot on record', '/resources/rotomolding-production-software', 'rotomolding', 'Cycles', 'Live'], ['idle', 'Injection Molding', 'Every shot, mold and material lot linked', '/resources/injection-molding-mes', 'injection-molding', 'Shots', 'Live']]]
  ];
  /* the Products dropdown: one list, same order as the Products page */
  var PROD = [
    ['Products', 'Everything we offer', [
      ['ai', 'Yantra24x7 AI', 'Ask your machines in plain words', '/yantra24x7-ai', 'cnc', 'Answers', 'Plain words', '/video/heat-code.webp', 1.778, 'The assistant that watches your machines, explains why they stopped and answers questions in plain words.'],
      ['trace', 'Traceability', 'A birth certificate for every part', '/products/part-traceability', 'cnc', 'Escapes', '0'],
      ['idle', 'Production Monitoring', 'Live status, every stop and OEE', '/products/production-monitoring', 'cnc', 'OEE', 'Live'],
      ['health', 'Machine Health', 'Spindle, servo and battery health', '/products/machine-health', 'die-casting', 'Next check', 'Planned'],
      ['paper', 'Digital Shop Floor', 'Checklists on the operator’s tablet', '/products#p-paperless', 'injection-molding', 'Paper used', '0 sheets'],
      ['energy', 'Energy Management', 'Energy per part, idle draw found', '/products/energy-monitoring', 'press-brake', 'Energy', 'Per part'],
      ['tool', 'Tool Life', 'Every cut on every tool counted', '/products/tool-life', 'cnc', 'Tool T101', '85% used'],
      ['prog', 'Part Program', 'Versioned, compared, approved', '/products/yantra-vault', 'cnc', 'Wrong revision', '0 runs'],
      ['erp', 'ERP Connect', 'Counts straight into your ERP', '/products#p-erp', 'die-casting', 'Manual entry', 'None'],
      ['roto', 'RotoSight', 'Every arm, cycle and pound of gas', '/rotosight', 'rotomolding', 'Arms balanced', 'Live', '/img/rotosight-card.webp', 1.174, 'Shows what each arm is doing right now, so you can balance loads, stop heating at the right moment and know what each part costs.'],
      ['piat', 'PiatIQ', 'Mold air temperature, every cycle', '/piatiq', 'rotomolding', 'Mold air', 'Measured', '/img/piatiq-card.webp', 1.314, 'A wireless logger inside the mold. It records the air temperature through every heating and cooling cycle, including the peak (PIAT).']]]
  ];
  function mount(cfg) {
    var TABS = cfg.tabs;
    var link = document.querySelector('#yh-nav .yh-link[href="' + cfg.href + '"]'); if (!link) return;
    var li = link.closest('.yh-item'), header = link.closest('header');
  var R = { cnc: 1.3, 'injection-molding': 2.308, laser: 1.463, 'press-brake': 1.327, 'die-casting': 2.036, rotomolding: 1.327 };
  var html = '<div class="ymm" role="region" aria-label="' + cfg.label + '"><div class="ymm-in">' +
    '<div class="ymm-tabs" role="tablist" aria-label="Browse solutions">' + TABS.map(function (t, i) {
      return '<button type="button" role="tab" class="ymm-tab' + (i ? '' : ' on') + '" data-t="' + i + '" aria-selected="' + (i ? 'false' : 'true') + '"><b>' + t[0] + '</b><span>' + t[1] + '</span><em>' + t[2].length + '</em></button>';
    }).join('') +
    (cfg.ai ? '<a class="ymm-ai ymm-ai2" href="/yantra24x7-ai"><span class="ymm-orb" aria-hidden="true"><span class="yo-aura"></span><span class="ymm-face"><svg class="yo-logo ymm-logo" viewBox="2 6 136 130" aria-hidden="true"><g class="yo-arcs" fill="none" stroke="#f6921e" stroke-linecap="round" stroke-width="9"><path class="a1" d="M42.6 56A28 28 0 0 1 97.4 56"/><path class="a2" d="M28.7 47A44 44 0 0 1 111.3 47"/><path class="a3" d="M15.3 40A59 59 0 0 1 124.7 40"/></g><g transform="rotate(34 70 68)"><rect x="118" y="60" width="24" height="16" rx="3" fill="#58595b"/><rect x="122" y="61.5" width="20" height="6" rx="1.5" fill="#f6921e"/></g><g transform="rotate(74 70 68)"><rect x="118" y="60" width="24" height="16" rx="3" fill="#58595b"/><rect x="122" y="61.5" width="20" height="6" rx="1.5" fill="#f6921e"/></g><g transform="rotate(117 70 68)"><rect x="118" y="60" width="24" height="16" rx="3" fill="#58595b"/><rect x="122" y="61.5" width="20" height="6" rx="1.5" fill="#f6921e"/></g><g transform="rotate(157 70 68)"><rect x="118" y="60" width="24" height="16" rx="3" fill="#58595b"/><rect x="122" y="61.5" width="20" height="6" rx="1.5" fill="#f6921e"/></g><path fill="#58595b" fill-rule="evenodd" d="M8 68H132A62 62 0 0 1 8 68ZM31 68A39 39 0 0 0 109 68Z"/><path class="yo-screen" d="M31 68H109A39 39 0 0 1 31 68Z" fill="#12212f"/><g class="yo-eyes" fill="#7ff0ff"><ellipse class="e" cx="55" cy="80" rx="7" ry="8"/><ellipse class="e" cx="85" cy="80" rx="7" ry="8"/></g><path class="yo-smile" d="M60 93q10 7 20 0" fill="none" stroke="#7ff0ff" stroke-width="4" stroke-linecap="round"/></svg></span><span class="ymm-on"></span></span><span class="ymm-ai-t"><b><span class="ymm-shine">Yantra24x7</span> <i class="ymm-badge">AI</i></b><small class="ymm-q"><span><b>Ask:</b> Why did M4 stop?</span><span><b>Ask:</b> My OEE today?</span><span><b>Ask:</b> Which one is idle?</span></small></span></a>' : '') +
    '<a class="ymm-over" href="' + cfg.href + '">' + cfg.over + ' <i aria-hidden="true">→</i></a>' +
    '<a class="ymm-roi" href="/roi-calculator"><span class="ymm-sd"></span>See the idle time in your own numbers<i aria-hidden="true">→</i></a></div>' +
    '<div class="ymm-list">' + TABS.map(function (t, i) {
      return '<ul class="ymm-grid' + (i ? '' : ' on') + '" data-t="' + i + '">' + t[2].map(function (x, j) {
        return '<li><a href="' + x[3] + '" data-t="' + i + '" data-j="' + j + '"><span class="ymm-i">' + ic(x[0]) + '</span><span class="ymm-tx"><b>' + x[1] + '</b><small>' + x[2] + '</small></span></a></li>';
      }).join('') + '</ul>';
    }).join('') + '</div>' +
    '<a class="ymm-pv" href="' + cfg.href + '"><span class="ymm-pk"></span><b class="ymm-pt"></b><span class="ymm-ps"></span>' +
      '<span class="ymm-stage"><span class="ymm-floor"></span><img alt="" class="ymm-img"><span class="ymm-gw"><img src="/img/scene/gateway.webp?v=5" alt="" width="240" height="161"><i></i></span>' +
      '<span class="ymm-res"><i></i><small class="ymm-rl"></small><b class="ymm-rv"></b></span></span>' +
      '<span class="ymm-go">Explore <i aria-hidden="true">→</i></span></a>' +
    '</div></div>';
  li.classList.add('ymm-item'); li.insertAdjacentHTML('beforeend', html);
  link.setAttribute('aria-haspopup', 'true'); link.setAttribute('aria-expanded', 'false');
  if (!link.querySelector('.chev')) link.insertAdjacentHTML('beforeend', '<svg class="chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>');
  var panel = li.querySelector('.ymm'), q = function (s) { return panel.querySelector(s); };
  var tabs = panel.querySelectorAll('.ymm-tab'), grids = panel.querySelectorAll('.ymm-grid'), pv = q('.ymm-pv'), img = q('.ymm-img');
  var cur = '';
  function preview(t, j) {
    var key = t + ':' + j; if (key === cur) return; cur = key;
    var x = TABS[t][2][j];
    q('.ymm-pk').textContent = TABS[t][0]; q('.ymm-pt').textContent = x[1]; q('.ymm-ps').textContent = x[9] || x[2];
    q('.ymm-rl').textContent = x[5]; q('.ymm-rv').textContent = x[6]; pv.setAttribute('href', x[3]);
    pv.classList.toggle('prod', !!x[7] && !x[10]); pv.classList.toggle('ph', x[10] === 'ph'); pv.classList.toggle('face', x[10] === 'face');   /* RotoSight / PiatIQ show their own product photo and a short description */
    img.src = x[7] || ('/img/scene/' + x[4] + '.webp'); img.style.setProperty('--r', x[8] || R[x[4]] || 1.3);
    pv.classList.remove('swap'); void pv.offsetWidth; pv.classList.add('swap');
    [].forEach.call(panel.querySelectorAll('.ymm-grid a'), function (a) { a.classList.toggle('on', a.getAttribute('data-t') == t && a.getAttribute('data-j') == j); });
  }
  function tab(i) {
    [].forEach.call(tabs, function (b, k) { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', String(k === i)); });
    [].forEach.call(grids, function (g, k) { g.classList.toggle('on', k === i); });
    preview(i, 0);
  }
  [].forEach.call(tabs, function (b) { var i = +b.getAttribute('data-t'); b.addEventListener('pointerenter', function () { tab(i); }); b.addEventListener('focus', function () { tab(i); }); b.addEventListener('click', function () { tab(i); }); });
  [].forEach.call(panel.querySelectorAll('.ymm-grid a'), function (a) {
    var f = function () { preview(+a.getAttribute('data-t'), +a.getAttribute('data-j')); };
    a.addEventListener('pointerenter', f); a.addEventListener('focus', f);
  });
  preview(0, 0);
  var tm = 0;
  function place() { panel.style.top = Math.round(header.getBoundingClientRect().bottom) + 'px'; }
  function open() { clearTimeout(tm); place(); li.classList.add('open'); link.setAttribute('aria-expanded', 'true'); }
  function close() { tm = setTimeout(function () { li.classList.remove('open'); link.setAttribute('aria-expanded', 'false'); }, 160); }
  li.addEventListener('pointerenter', open); li.addEventListener('pointerleave', close);
  li.addEventListener('focusin', open); li.addEventListener('focusout', function (e) { if (!li.contains(e.relatedTarget)) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && li.classList.contains('open')) { li.classList.remove('open'); link.setAttribute('aria-expanded', 'false'); link.focus(); } });
  panel.addEventListener('click', function (e) { if (e.target.closest('a')) { li.classList.remove('open'); link.setAttribute('aria-expanded', 'false'); } });
  window.addEventListener('scroll', function () { if (li.classList.contains('open')) place(); }, { passive: true });

  /* phone / tablet: accordion inside the full-screen menu */
  var mrow = document.querySelector('#mobile-menu a.row[href="' + cfg.href + '"]');
  if (mrow) {
    var mli = mrow.closest('li');
    mrow.insertAdjacentHTML('afterend', '<button type="button" class="ymm-mt" aria-expanded="false" aria-controls="' + cfg.mid + '" aria-label="Show ' + cfg.label + ' menu"><i aria-hidden="true"></i></button>');
    mli.classList.add('ymm-mli');
    mli.insertAdjacentHTML('beforeend', '<div class="ymm-mp" id="' + cfg.mid + '" hidden><a class="ymm-mo" href="' + cfg.href + '">' + cfg.over + ' <i aria-hidden="true">→</i></a>' +
      (cfg.ai ? '<a class="ymm-mo ymm-mai" href="/yantra24x7-ai">Yantra24x7 AI <i aria-hidden="true">→</i></a>' : '') +
      TABS.map(function (t) { if (TABS.length === 1) return '<div class="ymm-mg"><ul>' + t[2].map(function (x) { return '<li><a href="' + x[3] + '"><span class="ymm-i">' + ic(x[0]) + '</span><span class="ymm-tx"><b>' + x[1] + '</b><small>' + x[2] + '</small></span></a></li>'; }).join('') + '</ul></div>'; return '<details class="ymm-mg"><summary>' + t[0] + '<i aria-hidden="true"></i></summary><ul>' + t[2].map(function (x) { return '<li><a href="' + x[3] + '"><span class="ymm-i">' + ic(x[0]) + '</span><span class="ymm-tx"><b>' + x[1] + '</b><small>' + x[2] + '</small></span></a></li>'; }).join('') + '</ul></details>'; }).join('') +
      '<a class="ymm-mstrip" href="/roi-calculator"><span class="ymm-sd"></span><b>See the idle time in your own numbers</b><i aria-hidden="true">→</i></a></div>');
    var mt = mli.querySelector('.ymm-mt'), mp = mli.querySelector('.ymm-mp');
    mt.addEventListener('click', function () { var o = mp.hidden; mp.hidden = !o; mt.setAttribute('aria-expanded', String(o)); });
  }
  }
  mount({ href: '/solution', label: 'Solutions', over: 'Solution overview', mid: 'ymm-mp', tabs: SOL, ai: true });
  mount({ href: '/products', label: 'Products', over: 'All products', mid: 'ymm-mp2', tabs: PROD });
})();
