/* Rotomolding ROI calculator (page /rotomolding-roi): same engine as roi.js, rotomolding inputs. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };
    var cur = 'usd'; // US default; INR stays available through the toggle
  /* typical rates per market (not a straight conversion): US rotomolder vs Indian rotomolder */
  var DEF = { usd: { mv: 60, gc: 6000, pv: 40, oc: 3000, sym: '$' }, inr: { mv: 1500, gc: 200000, pv: 1200, oc: 25000, sym: '₹' } };
  var ids = ['rm', 'sh', 'hr', 'dy', 'ct', 'ut', 'mv', 'gc', 'pp', 'rj', 'pv', 'op', 'oc', 'co', 'gs', 'af', 'at'];
  var el = {};
  ids.forEach(function (i) { el[i] = $(i); });

  var val = function (id) { var v = parseFloat(el[id].value); return isFinite(v) && v >= 0 ? v : 0; };

  /* ---------- formatting ---------- */
  function group(n) {
    var s = Math.round(n).toString();
    if (cur === 'usd') return s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    if (s.length <= 3) return s;
    return s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + s.slice(-3);
  }
  function money(v) {
    var sym = DEF[cur].sym;
    if (cur === 'inr') {
      if (v >= 1e7) return sym + (v / 1e7).toFixed(2) + ' Cr';
      if (v >= 1e5) return sym + String(+(v / 1e5).toFixed(2)) + ' L';
      return sym + group(v);
    }
    if (v >= 1e6) return sym + (v / 1e6).toFixed(2) + 'M';
    if (v >= 1e4) return sym + (v / 1e3).toFixed(1) + 'K';
    return sym + group(v);
  }
  function moneyPlain(v) { return DEF[cur].sym + group(v); }

  /* ---------- tweened numbers ---------- */
  var tw = new Map();
  function setNum(node, to, fmt) {
    if (!node) return;
    var st = tw.get(node) || { v: 0, raf: 0 };
    tw.set(node, st);
    cancelAnimationFrame(st.raf);
    if (reduce) { st.v = to; node.textContent = fmt(to); return; }
    var from = st.v, t0 = performance.now(), dur = 650;
    (function step(t) {
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      st.v = from + (to - from) * e;
      node.textContent = fmt(st.v);
      if (p < 1) st.raf = requestAnimationFrame(step); else st.v = to;
    })(t0);
  }

  /* ---------- calculation ---------- */
  /* Rotomolding ROI. Typical improvements (editable): cycle time trimmed by stopping heating at the right moment, gas saved, fewer warped / under-cured parts, less operator time.
     oven hours   = machines x shifts x hours x days x (oven in use %)           (hours / month heating molds)
     oven time    = oven hours x cycle time trimmed %, valued at the oven-hour value, x12
     extra cycles = oven minutes / (cycle x (1 - trimmed)) - oven minutes / cycle
     gas          = monthly gas cost x gas saved %, x12
     scrap        = parts/month x rejection% x fewer-rejects%, valued at the part value, x12
     operators    = operators x monthly cost x time-saved %, x12 */
  function calc() {
    var rm = val('rm'), sh = val('sh'), hr = val('hr'), dy = val('dy'), ct = Math.max(1, val('ct')), ut = Math.min(1, val('ut') / 100);
    var co = Math.min(0.9, val('co') / 100), gs = val('gs') / 100, af = val('af') / 100, at = val('at') / 100;
    var sched = rm * sh * hr * dy, oven = sched * ut, capH = oven * co, capV = capH * val('mv') * 12;
    var cyc = oven * 60 / ct, extra = oven * 60 / (ct * (1 - co)) - cyc;
    var gasM = val('gc') * gs, gasV = gasM * 12;
    var rejects = val('pp') * val('rj') / 100, scrN = rejects * af, scrV = scrN * val('pv') * 12;
    var opH = val('op') * dy * hr * at, opV = val('op') * val('oc') * at * 12;
    return { rm: rm, sh: sh, hr: hr, dy: dy, ct: ct, ut: ut, co: co, gs: gs, af: af, at: at, sched: sched, oven: oven, capH: capH, capV: capV, extra: extra, gasM: gasM, gasV: gasV, scrN: scrN, scrV: scrV, opH: opH, opV: opV, total: capV + gasV + scrV + opV };
  }

  function render() {
    var c = calc();

    // hero donut: oven time that is not needed
    var C = 2 * Math.PI * 92, run = 1 - c.co;
    $('idleRun').style.strokeDasharray = (C * run) + ' ' + C;
    $('idleIdle').style.strokeDasharray = (C * c.co) + ' ' + C;
    $('idleIdle').style.strokeDashoffset = -(C * run);
    setNum($('idleP'), Math.round(c.co * 100), function (v) { return Math.round(v); });
    setNum($('idleH'), c.capH, function (v) { return group(v); });

    // result
    setNum($('rsTotal'), c.total, money);
    if ($('obTotal')) $('obTotal').textContent = money(c.total);
    setNum($('barTotal'), c.total, money);
    setNum($('eqN'), c.extra, function (v) { return group(v); });
    $('ctA').textContent = Math.round(c.ct * 10) / 10;
    $('ctB').textContent = Math.round(c.ct * (1 - c.co) * 10) / 10;
    setNum(document.querySelector('[data-amt="cap"]'), c.capV, money);
    setNum(document.querySelector('[data-amt="gas"]'), c.gasV, money);
    setNum(document.querySelector('[data-amt="scr"]'), c.scrV, money);
    setNum(document.querySelector('[data-amt="opr"]'), c.opV, money);
    setNum(document.querySelector('[data-v="capH"]'), c.capH, group);
    setNum(document.querySelector('[data-v="gasM"]'), c.gasM, moneyPlain);
    setNum(document.querySelector('[data-v="scrN"]'), c.scrN, group);
    setNum(document.querySelector('[data-v="opH"]'), c.opH, group);
    var tot = c.total || 1;
    ['cap', 'gas', 'scr', 'opr'].forEach(function (k) {
      var v = { cap: c.capV, gas: c.gasV, scr: c.scrV, opr: c.opV }[k];
      document.querySelector('[data-bar="' + k + '"]').style.transform = 'scaleX(' + (v / tot).toFixed(3) + ')';
    });

    // live formulas
    var n = function (x) { return group(x); };
    $('fx1').innerHTML = n(c.rm) + ' machines × ' + n(c.sh) + ' shifts × ' + n(c.hr) + ' h × ' + n(c.dy) + ' days × <em>' + Math.round(c.ut * 100) + '%</em> in use = ' + n(c.oven) + ' oven-hours / month. Trimming <em>' + Math.round(c.co * 100) + '%</em> of the cycle frees <b>' + n(c.capH) + ' h / month</b>, at ' + moneyPlain(val('mv')) + ' per hour = <b>' + money(c.capV) + ' / year</b>';
    $('fx2').innerHTML = moneyPlain(val('gc')) + ' gas / month × <em>' + Math.round(c.gs * 100) + '%</em> saved = <b>' + moneyPlain(c.gasM) + ' / month</b> = <b>' + money(c.gasV) + ' / year</b>';
    $('fx3').innerHTML = n(val('pp')) + ' parts × <em>' + val('rj') + '%</em> rejected × <em>' + Math.round(c.af * 100) + '%</em> fewer = <b>' + n(c.scrN) + ' parts / month</b>, at ' + moneyPlain(val('pv')) + ' each = <b>' + money(c.scrV) + ' / year</b>';
    $('fx4').innerHTML = n(val('op')) + ' operators × ' + moneyPlain(val('oc')) + ' / month × <em>' + Math.round(c.at * 100) + '%</em> time saved = <b>' + n(c.opH) + ' operator-hours / month</b> = <b>' + money(c.opV) + ' / year</b>';

    // mail
    var body = 'Rotomolding ROI estimate (' + cur.toUpperCase() + ')\n\nMachines: ' + c.rm + ', shifts: ' + c.sh + ', hours/shift: ' + c.hr + ', days/month: ' + c.dy + ', cycle: ' + c.ct + ' min, oven in use: ' + Math.round(c.ut * 100) + '%\n' +
      'Oven time given back: ' + money(c.capV) + ' / year\nGas saved: ' + money(c.gasV) + ' / year\nScrap saved: ' + money(c.scrV) + ' / year\nOperator time: ' + money(c.opV) + ' / year\nTotal: ' + money(c.total) + ' / year\n\nPlease get in touch.';
    /* the button scrolls to the report form (roi-gate.js) */
  }

  ids.forEach(function (i) { el[i].addEventListener('input', render); });

  /* ---------- currency toggle ---------- */
  var tog = document.querySelector('.cur-toggle'), pill = $('curPill');
  function placePill() {
    var b = tog.querySelector('[aria-pressed="true"]');
    pill.style.width = b.offsetWidth + 'px';
    pill.style.transform = 'translateX(' + b.offsetLeft + 'px)';
  }
  function setCur(c) {
    if (c !== cur) {   /* each currency has its own typical rates (Indian shop rates are not a straight $ conversion); fields the visitor changed keep their number */
      ['mv', 'gc', 'pv', 'oc'].forEach(function (k) { var v = parseFloat(el[k].value); el[k].value = (!isFinite(v) || v === DEF[cur][k]) ? DEF[c][k] : v; });
    }
    cur = c;
    [].forEach.call(tog.querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.c === c)); });
    [].forEach.call(document.querySelectorAll('[data-cur]'), function (n) { n.textContent = DEF[c].sym; });
    placePill();
    tw.forEach(function (st) { st.v = 0; });
    render();
  }
  [].forEach.call(tog.querySelectorAll('button'), function (b) { b.addEventListener('click', function () { setCur(b.dataset.c); }); });
  window.addEventListener('resize', placePill);

  /* ---------- mobile sticky total ---------- */
  var res = $('roiRes'), bar = $('roiBar');
  if ('IntersectionObserver' in window && res) {
    var formEl = $('roiForm');
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { bar.classList.toggle('show', e.isIntersecting && window.innerWidth <= 900); });
    }, { threshold: 0.05 }).observe(formEl);
  }

  /* start: numbers count up from zero once the result panel is seen */
  placePill();
  if ('IntersectionObserver' in window) {
    var started = false;
    new IntersectionObserver(function (es, o) {
      if (es[0].isIntersecting && !started) { started = true; render(); o.disconnect(); }
    }, { threshold: 0.2 }).observe(res);
    // keep the first paint sane even before it is seen
    var first = calc();
    $('rsTotal').textContent = money(first.total);
    if ($('obTotal')) $('obTotal').textContent = money(first.total);
    $('barTotal').textContent = money(first.total);
    tw.forEach(function (st) { st.v = 0; });
  } else {
    render();
  }
  // idle donut and slider do not need to wait
  (function () {
    var c = calc(), C = 2 * Math.PI * 92, run = 1 - Math.max(0, Math.min(1, c.co));
    $('idleRun').style.strokeDasharray = (C * run) + ' ' + C;
    $('idleIdle').style.strokeDasharray = (C * (1 - run)) + ' ' + C;
    $('idleIdle').style.strokeDashoffset = -(C * run);
    $('idleP').textContent = Math.round(c.co * 100);
    $('idleH').textContent = group(c.capH);
  })();
})();
