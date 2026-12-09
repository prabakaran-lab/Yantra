/* "Will Yantra24x7 work on my machine?" Three questions -> an honest answer, how it connects, what you will see,
   and a "book a Pilot PoV" link that carries the machines to the contact form (?machines=...).
   Every answer uses only claims the site already makes (FANUC Integrator; MTConnect / OPC-UA / Modbus;
   on/off signals or a clip-on current sensor for old machines; no machine program changed; live in about a week). */
(function () {
  'use strict';
  var form = document.getElementById('mcForm'), out = document.getElementById('mcRes');
  if (!form || !out) return;
  var TYPE = { cnc: 'CNC / VMC', imm: 'Injection molding', roto: 'Rotomolding', press: 'Press brake', die: 'Die casting', weld: 'Welding / robot', other: 'Other machine' };
  var CTRL = { fanuc: 'FANUC control', brand: 'another brand of control', plc: 'a PLC', none: 'no controller', unsure: 'a control we will check' };
  var list = [];
  function val(n) { var c = form.querySelector('input[name="' + n + '"]:checked'); return c ? c.value : ''; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function answer(t, c, p) {
    if (t === 'roto') return {
      v: 'yes', h: 'Yes. Rotomolding has its own products.',
      p: 'RotoSight shows what every arm is doing, every cycle. PiatIQ is a wireless logger inside the mold that records the air temperature through every heating and cooling cycle.',
      how: 'RotoSight on the machine, PiatIQ inside the mold',
      see: ['What each arm is doing right now', 'Every cycle, logged', 'Mold air temperature through heating and cooling'],
      more: '<a class="btn btn-line" href="/rotosight">See RotoSight</a>'
    };
    if (c === 'fanuc') return {
      v: 'yes', h: 'Yes. We read FANUC controls directly.',
      p: 'Yantra24x7 is a FANUC Integrator and reads data from FANUC controls through FANUC’s own data link. Nothing on the machine is replaced and no machine program is changed.',
      how: 'FANUC’s own data link',
      see: ['Running, idle or stopped, live', 'Output and every stop with its time', 'Part and tool records', 'Alerts to the right person']
    };
    if (c === 'none' || p === 'no') return {
      v: 'yes', h: 'Yes. Old machines work too.',
      p: 'If a machine has no network connection, a small box reads simple signals from it, such as on/off signals or a clip-on sensor that senses electric current. Old machines then appear on the same screen as new ones.',
      how: 'On/off signals or a clip-on current sensor',
      see: ['Running, idle or stopped, live', 'Cycle count', 'Every stop and how long it lasted', 'Same screen as your newer machines']
    };
    if ((c === 'brand' || c === 'plc') && p === 'yes') return {
      v: 'likely', h: 'Very likely, through a common standard.',
      p: 'Most modern controls share data through a common standard such as MTConnect, OPC-UA or Modbus. If yours does, we read it directly. If it does not, the simple-signal method still works. We confirm which one during the Pilot PoV.',
      how: 'MTConnect, OPC-UA or Modbus (or simple signals)',
      see: ['Running, idle or stopped, live', 'Output and every stop', 'More detail where the control shares it', 'Alerts to the right person']
    };
    return {
      v: 'yes', h: 'Yes, one way or the other.',
      p: 'If the machine can share data over a network, we read it through a common standard such as MTConnect, OPC-UA or Modbus. If it cannot, a small box reads simple on/off signals or a clip-on current sensor. Either way it shows up live. We confirm the method during the Pilot PoV.',
      how: 'A network standard, or simple signals',
      see: ['Running, idle or stopped, live', 'Every stop and how long it lasted', 'Cycle count', 'No machine program changed']
    };
  }

  function label(t, c) { return TYPE[t] + (t === 'roto' ? '' : ' · ' + (c === 'fanuc' ? 'FANUC' : c === 'brand' ? 'other control' : c === 'plc' ? 'PLC' : c === 'none' ? 'no network port' : 'control not sure')); }
  function link() {
    var items = list.length ? list : [];
    var t = val('type'), c = val('ctrl');
    if (t && (c || t === 'roto') && items.indexOf(label(t, c)) < 0) items = items.concat(label(t, c));
    return '/contact?machines=' + encodeURIComponent(items.join('; '));
  }
  function chips() {
    return list.length ? '<ul class="mc-list" aria-label="Machines added">' + list.map(function (m, i) { return '<li>' + esc(m) + ' <button type="button" data-rm="' + i + '" aria-label="Remove ' + esc(m) + '">×</button></li>'; }).join('') + '</ul>' : '';
  }

  function render() {
    var t = val('type'), c = val('ctrl'), p = val('port');
    var stepC = document.getElementById('mcStepCtrl'), stepP = document.getElementById('mcStepPort');
    stepC.hidden = t === 'roto'; stepP.hidden = t === 'roto' || c === 'fanuc' || c === 'none';
    var ready = t && (t === 'roto' || c === 'fanuc' || c === 'none' || (c && p));
    if (!ready) {
      out.innerHTML = '<div class="mc-wait"><div><b>Your answer appears here</b>Pick your machine type and its control.' + chips() + '</div></div>';
      return;
    }
    var a = answer(t, c, p);
    out.innerHTML = '<div class="mc-in">' +
      '<span class="mc-verdict ' + a.v + '">' + (a.v === 'yes' ? 'Works' : 'Very likely works') + '</span>' +
      '<h2>' + a.h + '</h2><p>' + a.p + '</p>' +
      '<div class="mc-path" aria-hidden="true"><span><i>🏭</i>' + esc(TYPE[t]) + '</span><em></em><span><i>📡</i>Yantra gateway</span><em></em><span><i>📱</i>Your phone</span></div>' +
      '<p class="mc-how">How it connects</p><p style="margin-bottom:16px">' + a.how + '</p>' +
      '<p class="mc-how">What you will see</p><ul class="mc-see">' + a.see.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul>' +
      '<div class="mc-cta"><a class="btn btn-primary" href="' + link() + '">Book a Pilot PoV for this machine</a>' + (a.more || '<a class="btn btn-line" href="/roi-calculator">See your idle time in money</a>') + '</div>' +
      '<p style="margin-top:14px;font-size:13.5px;color:#9fb1c4">A 30-minute call, then an on-site check of one machine. Live dashboards usually run within a week.</p>' +
      '<div class="mc-add"><button type="button" id="mcAdd">+ Add this machine and check another</button>' + chips() + '</div>' +
      '</div>';
  }

  form.addEventListener('change', render);
  out.addEventListener('click', function (e) {
    if (e.target.id === 'mcAdd') {
      var t = val('type'), c = val('ctrl'), l = label(t, c);
      if (list.indexOf(l) < 0) list.push(l);
      form.reset(); render();
      var first = form.querySelector('input[name="type"]'); if (first) first.focus();
    } else if (e.target.hasAttribute('data-rm')) { list.splice(+e.target.getAttribute('data-rm'), 1); render(); }
  });
  render();
})();
