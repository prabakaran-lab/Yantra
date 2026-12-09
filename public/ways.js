/* Home, "Three ways we make your shop floor smarter": three live panels instead of illustrations.
   Pulse = a shift timeline where idle time turns into running time. TraceGuard = a part passport with an interlock that locks the machine.
   Smart Buddy = the right message to the right person. Sample data. Runs only while on screen. */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function h(tag, cls, p, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (p) p.appendChild(e); return e; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function shell(host, title, n) {
    host.innerHTML = ''; host.classList.add('lw', 'pm');
    h('div', 'lw-hd', host, '<i class="lw-led"></i><span class="lw-t">' + title + '</span><span class="pm-n">' + n + '</span>');
    return { body: h('div', 'lw-body pm-body', host), ft: h('div', 'lw-ft', host) };
  }
  function kpi(c, l, v) { return '<span class="lw-k ' + c + '"><small>' + l + '</small><b>' + v + '</b></span>'; }
  function set(el, html) { if (el.__h !== html) { el.innerHTML = html; el.__h = html; } }

  /* ---------- Pulse ---------- */
  function pulse(host) {
    var sh = shell(host, 'Shift timeline', 'Example');
    var DATA = [['CNC 01', [['r', 34], ['i', 9], ['r', 28], ['i', 7], ['r', 22]]], ['CNC 02', [['r', 20], ['i', 12], ['r', 40], ['s', 6], ['r', 22]]], ['IMM 03', [['i', 10], ['r', 45], ['i', 8], ['r', 37]]], ['VMC 04', [['r', 52], ['i', 14], ['r', 34]]], ['Press 05', [['r', 16], ['i', 11], ['r', 30], ['i', 9], ['r', 34]]]];
    var rows = h('div', 'wp-rows', sh.body), idle = [], totalIdle = 0;
    DATA.forEach(function (d) {
      var r = h('div', 'wp-row', rows, '<b>' + d[0] + '</b>'), tr = h('div', 'wp-tr', r), x = 0;
      d[1].forEach(function (s) {
        var e = h('i', 'wp-s ' + s[0], tr); e.style.left = x + '%'; e.style.width = s[1] + '%';
        if (s[0] === 'i') { var f = h('u', '', e); idle.push({ f: f, a: x, b: x + s[1], w: s[1], row: r }); totalIdle += s[1]; }
        x += s[1];
      });
    });
    var cur = h('i', 'wp-cur', rows), beam = h('i', 'wp-beam', rows);
    function chip(s) { // a "+N min" tag rises where idle time was turned into running time
      if (reduce) return;
      var c = h('span', 'wp-chip', s.row, '+' + Math.round(s.w * .94) + ' min');
      c.style.left = 'calc(54px + (100% - 54px) * ' + ((s.a + s.b) / 200) + ')';
      setTimeout(function () { c.remove(); }, 1600);
    }
    function frame(t) {
      t = t % 12; var p = reduce ? 1 : clamp((t - .6) / 8.4, 0, 1), px = p * 100, rec = 0;
      idle.forEach(function (s) { var k = clamp((px - s.a) / (s.b - s.a), 0, 1); s.f.style.transform = 'scaleX(' + k + ')'; rec += k * s.w; if (k >= 1 && !s.done) { s.done = 1; chip(s); } if (p === 0) s.done = 0; });
      cur.style.left = beam.style.left = 'calc(54px + (100% - 54px) * ' + p + ')'; cur.style.opacity = beam.style.opacity = p > 0 && p < 1 ? 1 : 0;
      var oee = 62 + (rec / totalIdle) * 16, idl = Math.round((totalIdle - rec) / totalIdle * 94);
      set(sh.ft, kpi('', 'Idle time', idl + ' min') + kpi('rec', 'OEE', Math.round(oee) + '%') + kpi(p >= 1 ? 'ok' : '', 'Hidden capacity', '+' + Math.round(rec / totalIdle * 16) + ' pts'));
    }
    return { frame: frame, still: 10 };
  }

  /* ---------- TraceGuard ---------- */
  function trace(host) {
    var sh = shell(host, 'Part passport', 'Example');
    var STEPS = ['Load', 'Cut', 'Inspect', 'Pack'];
    var pipe = h('div', 'lw-pipe wt-pipe', sh.body, STEPS.map(function (n) { return '<div class="lw-node"><i></i><b>' + n + '</b><small>pending</small></div>'; }).join('') + '<span class="wt-fill"></span><span class="lw-tok"></span>');
    var nodes = pipe.querySelectorAll('.lw-node'), tok = pipe.querySelector('.lw-tok'), fill = pipe.querySelector('.wt-fill');
    var card = h('div', 'wt-card', sh.body);
    var passed = 0, blocked = 0, lastCycle = -1, id0 = 2566;
    function frame(t) {
      var cyc = Math.floor(t / 12), tt = t % 12, bad = cyc % 2 === 1;
      if (cyc !== lastCycle) { lastCycle = cyc; }
      var pos = 0, lock = false, done = false, fixed = false;
      if (!bad) { pos = clamp(tt / 6, 0, 1) * 3; done = tt > 6.4; }
      else {
        if (tt < 4) pos = tt / 4 * 1.9;            // reaches Inspect area, skips it
        else if (tt < 7.4) { pos = 2.55; lock = true; }  // machine locked
        else { pos = 2 + clamp((tt - 7.4) / 2.6, 0, 1) * 1; fixed = true; done = tt > 10.2; }
        if (tt >= 3 && tt < 7.4) pos = Math.min(pos, 2.55);
      }
      tok.style.left = (12.5 + pos * 25) + '%'; tok.classList.toggle('bad', lock); fill.style.width = (pos * 25) + '%'; fill.classList.toggle('bad', lock); fill.classList.toggle('ok', done);
      var okN = 0;
      [].forEach.call(nodes, function (n, i) {
        var ok = bad && i >= 2 ? (fixed && pos >= i - .01) : pos >= i - .01;
        n.classList.toggle('done', ok); n.classList.toggle('bad', bad && lock && i === 2);
        n.lastChild.textContent = bad && lock && i === 2 ? 'MISSED' : ok ? 'ok' : 'pending';
        if (ok) okN++;
      });
      var pid = 'YAN-' + (id0 + cyc);
      card.className = 'wt-card ' + (lock ? 'bad' : done ? 'ok' : '');
      set(card, lock ? '<b>Machine locked</b><span>Inspect step was skipped on ' + pid + '. It cannot move on until the check is done.</span>' : done ? '<b>' + pid + ' · birth certificate issued</b><span>' + okN + ' of 4 steps recorded, with time, machine and operator.</span>' : '<b>' + pid + '</b><span>Recording every step as the part moves.</span>');
      var P = 38 + cyc + (done ? 1 : 0), B = Math.floor(cyc / 2) + (bad && tt >= 4 ? 1 : 0);
      set(sh.ft, kpi('', 'Parts passed', P) + kpi(B ? 'bad' : '', 'Blocked', B) + kpi('ok', 'Escapes', '0'));
    }
    return { frame: frame, still: 8.5 };
  }

  /* ---------- Smart Buddy ---------- */
  function buddy(host) {
    var sh = shell(host, 'Alerts', 'Example');
    var MSG = [['Operator', 'Machine 4 idle for 6 min. Check material.', '✓ Refilled', 1.2, 4.2], ['Supervisor', 'Machine 4 stopped. Reach it first.', '✓ On the way', 3.4, 6.4], ['Maintenance', 'Spindle temp high on Machine 2.', '✓ Checked', 5.4, 8.4]];
    var list = h('div', 'wb-list', sh.body), rail = h('i', 'wb-rail', list), els = MSG.map(function (m) { return h('div', 'wb-m', list, '<span class="wb-r">' + m[0] + '</span><p>' + m[1] + '</p><em></em>'); });
    function frame(t) {
      t = t % 12; var shown = 0;
      MSG.forEach(function (m, i) {
        var on = reduce || t > m[3], ack = reduce || t > m[4], e = els[i];
        e.classList.toggle('on', on); e.classList.toggle('ack', ack); e.lastChild.textContent = ack ? m[2] : (on ? 'Delivered' : '');
        if (on) shown++;
      });
      set(sh.ft, kpi('', 'Alerted in', '4 s') + kpi(shown ? 'rec' : '', 'Roles told', shown + ' of 3') + kpi(t > 8.6 || reduce ? 'ok' : '', 'Machine 4', t > 8.6 || reduce ? 'Running' : 'Idle'));
    }
    return { frame: frame, still: 9 };
  }

  var ws = [], raf = 0;
  function loop(ts) {
    var any = false;
    ws.forEach(function (w) { if (!w.on) return; any = true; w.acc += Math.min(.1, (ts - (w.last || ts)) / 1000); w.last = ts; w.frame(w.acc); });
    raf = any ? requestAnimationFrame(loop) : 0;
  }
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { var w = e.target.__w; if (w) { w.on = e.isIntersecting && !reduce; w.last = 0; } });
    if (!raf && ws.some(function (w) { return w.on; })) raf = requestAnimationFrame(loop);
  }, { threshold: .15 }) : null;
  [].forEach.call(document.querySelectorAll('[data-ws]'), function (host) {
    var k = host.getAttribute('data-ws'), w = k === 'pulse' ? pulse(host) : k === 'trace' ? trace(host) : k === 'buddy' ? buddy(host) : null;
    if (!w) return; w.acc = 0; w.on = false; host.__w = w; ws.push(w); w.frame(reduce ? w.still : 0);
    if (io) io.observe(host); else w.on = !reduce;
  });
  if (!io && !reduce && ws.length) raf = requestAnimationFrame(loop);

  /* cards lean toward the cursor and a soft light follows it (mouse only) */
  if (!reduce && window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    [].forEach.call(document.querySelectorAll('.ws-live'), function (box) {
      box.addEventListener('pointermove', function (e) {
        var el = box.querySelector('.lw'); if (!el) return;
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--ry', ((x - .5) * 8).toFixed(2) + 'deg'); el.style.setProperty('--rx', (-(y - .5) * 6).toFixed(2) + 'deg');
        el.style.setProperty('--px', (x * 100).toFixed(1) + '%'); el.style.setProperty('--py', (y * 100).toFixed(1) + '%');
      });
      box.addEventListener('pointerleave', function () { var el = box.querySelector('.lw'); if (el) { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); } });
    });
  }
})();
