/* ROI calculator: reads the form, computes the gain and animates every number to its new value.
   Formulas (checked against the original calculator):
   capacity  = machines x shifts x hours x days x (utilization with Yantra - utilization today)  (hours), valued at the machine-hour rate, x12
               utilization with Yantra = utilization today x (1 + more-output%), but never above CEIL (85%): changeovers, breaks and
               maintenance never reach zero, so no plant runs 100%. At or above CEIL there is no hidden capacity left to sell.
   scrap     = parts/month x rejection% x fewer-rejects%  (parts), valued at the part value, x12
   operators = operators x monthly cost x time-saved%, x12 (hours: operators x days x hours-per-shift x time-saved%)
   equivalent machines = machines x (utilization with Yantra / utilization today - 1) */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };
  var CEIL = 0.85; // the most utilization a plant can realistically reach
  var cur = 'usd'; // US default; INR stays available through the toggle
  /* typical shop rates per market (not a straight conversion): US job shop vs Indian CNC shop */
  var DEF = { usd: { mv: 45, pv: 5, oc: 3500, sym: '$' }, inr: { mv: 1000, pv: 150, oc: 25000, sym: '₹' } };
  var ids = ['m', 'sh', 'hr', 'dy', 'ut', 'mv', 'pp', 'rj', 'pv', 'op', 'oc', 'ao', 'af', 'at'];
  var el = {};
  ids.forEach(function (i) { el[i] = $(i); });

  (function () { try { var q = new URLSearchParams(location.search), mm = parseFloat(q.get('m')), ss = parseInt(q.get('sh'), 10); if (mm > 0 && mm <= 10000) el.m.value = mm; if (ss >= 1 && ss <= 4) el.sh.value = ss; } catch (e) {} })();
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
  function calc() {
    var m = val('m'), sh = val('sh'), hr = val('hr'), dy = val('dy'), ut = val('ut') / 100;
    var ao = val('ao') / 100, af = val('af') / 100, at = val('at') / 100;
    var after = ut > 0 ? Math.min(ut * (1 + ao), Math.max(ut, CEIL)) : 0; // never past the ceiling, never below today
    var aoEff = ut > 0 ? after / ut - 1 : 0;
    var avail = m * sh * hr * dy, prod = avail * ut, capH = avail * (after - ut);
    var capV = capH * val('mv') * 12;
    var rejects = val('pp') * val('rj') / 100, scrN = rejects * af, scrV = scrN * val('pv') * 12;
    var opH = val('op') * dy * hr * at, opV = val('op') * val('oc') * at * 12;
    return { m: m, sh: sh, hr: hr, dy: dy, ut: ut, ao: ao, aoEff: aoEff, after: after, af: af, at: at, avail: avail, prod: prod, idleH: avail - prod, capH: capH, capV: capV,
             rejects: rejects, scrN: scrN, scrV: scrV, opH: opH, opV: opV, eq: m * aoEff, total: capV + scrV + opV };
  }

  var lastIcons = '';
  function render() {
    var c = calc();

    // idle donut (hero)
    var C = 2 * Math.PI * 92;
    var run = Math.max(0, Math.min(1, c.ut));
    $('idleRun').style.strokeDasharray = (C * run) + ' ' + C;
    $('idleIdle').style.strokeDasharray = (C * (1 - run)) + ' ' + C;
    $('idleIdle').style.strokeDashoffset = -(C * run);
    setNum($('idleP'), Math.round((1 - run) * 100), function (v) { return Math.round(v); });
    setNum($('idleH'), c.idleH, function (v) { return group(v); });

    // slider
    $('utv').textContent = Math.round(c.ut * 100);
    var after = c.after;
    el.ut.style.setProperty('--p', ((c.ut * 100 - 10) / 85 * 100) + '%');
    $('utFill').style.width = ((c.ut * 100 - 10) / 85 * 100) + '%';
    $('utAfter').style.width = ((after * 100 - 10) / 85 * 100) + '%';
    $('utAfterV').textContent = Math.round(after * 100);
    var capEl = $('utCap'), wanted = c.ut * (1 + c.ao);
    if (capEl) {
      if (c.ut >= CEIL) { capEl.textContent = 'Already at or above ' + Math.round(CEIL * 100) + '%: little hidden capacity is left on these machines. The savings here come mainly from fewer rejects and operator time.'; capEl.hidden = false; }
      else if (wanted > CEIL) { capEl.textContent = 'Capped at ' + Math.round(CEIL * 100) + '%. Changeovers, breaks and maintenance never reach zero, so no plant runs at 100%.'; capEl.hidden = false; }
      else capEl.hidden = true;
    }

    // result
    setNum($('rsTotal'), c.total, money);
    setNum($('barTotal'), c.total, money);
    setNum($('eqN'), c.eq, function (v) { return v >= 10 ? Math.round(v) : (Math.round(v * 10) / 10).toString().replace(/\.0$/, ''); });
    var eqR = Math.round(c.eq * 10) / 10;
    $('eqW').textContent = (eqR % 1 === 0 ? eqR : eqR.toFixed(1)) + (eqR === 1 ? ' machine' : ' machines');
    setNum(document.querySelector('[data-amt="cap"]'), c.capV, money);
    setNum(document.querySelector('[data-amt="scr"]'), c.scrV, money);
    setNum(document.querySelector('[data-amt="opr"]'), c.opV, money);
    setNum(document.querySelector('[data-v="capH"]'), c.capH, group);
    setNum(document.querySelector('[data-v="scrN"]'), c.scrN, group);
    setNum(document.querySelector('[data-v="opH"]'), c.opH, group);
    var tot = c.total || 1;
    document.querySelector('[data-bar="cap"]').style.transform = 'scaleX(' + (c.capV / tot).toFixed(3) + ')';
    document.querySelector('[data-bar="scr"]').style.transform = 'scaleX(' + (c.scrV / tot).toFixed(3) + ')';
    document.querySelector('[data-bar="opr"]').style.transform = 'scaleX(' + (c.opV / tot).toFixed(3) + ')';

    // machine icons: today's machines, then the "equivalent" ones lighting up
    var base = Math.min(Math.round(c.m), 12), extra = Math.min(Math.round(c.eq), 6);
    var key = base + ':' + extra;
    if (key !== lastIcons) {
      lastIcons = key;
      var h = '', mk = '<svg viewBox="0 0 32 32"><rect x="3" y="7" width="26" height="18" rx="4"/><circle cx="16" cy="16" r="4.5"/><path d="M8 25v3M24 25v3"/></svg>';
      for (var i = 0; i < base; i++) h += '<span class="mi" style="--i:' + i + '">' + mk + '</span>';
      for (var j = 0; j < extra; j++) h += '<span class="mi plus" style="--i:' + (base + j) + '">' + mk + '</span>';
      $('rsIcons').innerHTML = h + (Math.round(c.m) > 12 ? '<span class="mi-more">+' + (Math.round(c.m) - 12) + '</span>' : '');
    }

    // live formulas
    var S = DEF[cur].sym, n = function (x) { return group(x); };
    $('fx1').innerHTML = n(c.m) + ' machines × ' + n(c.sh) + ' shifts × ' + n(c.hr) + ' h × ' + n(c.dy) + ' days × <em>' + (Math.round(c.after * 1000) / 10) + '% − ' + (Math.round(c.ut * 1000) / 10) + '%</em> utilization gain (today → with Yantra' + (c.ut * (1 + c.ao) > CEIL ? ', capped at ' + Math.round(CEIL * 100) + '%' : '') + ') = <b>' + n(c.capH) + ' h / month</b>, at ' + moneyPlain(val('mv')) + ' per hour = <b>' + money(c.capV) + ' / year</b>';
    $('fx2').innerHTML = n(val('pp')) + ' parts × <em>' + val('rj') + '%</em> rejected × <em>' + Math.round(c.af * 100) + '%</em> fewer = <b>' + n(c.scrN) + ' parts / month</b>, at ' + moneyPlain(val('pv')) + ' each = <b>' + money(c.scrV) + ' / year</b>';
    $('fx3').innerHTML = n(val('op')) + ' operators × ' + moneyPlain(val('oc')) + ' / month × <em>' + Math.round(c.at * 100) + '%</em> time saved = <b>' + n(c.opH) + ' operator-hours / month</b> = <b>' + money(c.opV) + ' / year</b>';
    $('fx4').innerHTML = n(c.m) + ' machines × <em>' + (Math.round(c.aoEff * 1000) / 10) + '%</em> more output (utilization ' + Math.round(c.ut * 100) + '% → ' + Math.round(c.after * 100) + '%) = <b>' + (Math.round(c.eq * 10) / 10) + (Math.round(c.eq * 10) / 10 === 1 ? ' machine' : ' machines') + '</b> of extra capacity';

    // mail
    var body = 'ROI estimate (' + cur.toUpperCase() + ')\n\nMachines: ' + c.m + ', shifts: ' + c.sh + ', hours/shift: ' + c.hr + ', days/month: ' + c.dy + ', utilization: ' + Math.round(c.ut * 100) + '%\n' +
      'Hidden capacity: ' + money(c.capV) + ' / year\nScrap saved: ' + money(c.scrV) + ' / year\nOperator time: ' + money(c.opV) + ' / year\nTotal: ' + money(c.total) + ' / year\n\nPlease get in touch.';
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
      ['mv', 'pv', 'oc'].forEach(function (k) { var v = parseFloat(el[k].value); el[k].value = (!isFinite(v) || v === DEF[cur][k]) ? DEF[c][k] : v; });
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
    $('barTotal').textContent = money(first.total);
    tw.forEach(function (st) { st.v = 0; });
  } else {
    render();
  }
  // idle donut and slider do not need to wait
  (function () {
    var c = calc(), C = 2 * Math.PI * 92, run = Math.max(0, Math.min(1, c.ut));
    $('idleRun').style.strokeDasharray = (C * run) + ' ' + C;
    $('idleIdle').style.strokeDasharray = (C * (1 - run)) + ' ' + C;
    $('idleIdle').style.strokeDashoffset = -(C * run);
    $('idleP').textContent = Math.round((1 - run) * 100);
    $('idleH').textContent = group(c.idleH);
    $('utFill').style.width = ((c.ut * 100 - 10) / 85 * 100) + '%';
    var after = c.after;
    $('utAfter').style.width = ((after * 100 - 10) / 85 * 100) + '%';
  })();
})();
