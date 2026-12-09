/* Growth helpers used on every page: quick ROI estimate in the Home hero, sticky "Book a pilot" bar + WhatsApp,
   and the "event is over" notice. Nothing here is required for the pages to work. */
(function () {
  'use strict';
  var EVENT_ENDS = new Date('2026-11-20T00:00:00-06:00').getTime();
  var path = location.pathname.replace(/\/$/, '') || '/';
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  /* ---------- 1. Home hero: quick ROI ---------- */
  var cta = document.querySelector('.hm-cta'), slot = document.getElementById('hm-est');
  if (cta && slot) {
    /* Home hero estimate, shown as a plain sum:
       machines x shifts x 8 h x 26 days x 12 = machine-hours a year. Today 55% of them make parts.
       Yantra24x7 adds 10% more output (55% -> 60.5%), so 5.5% of the hours come back as running hours.
       Value of a running machine-hour: US job shop ~$45, Indian CNC shop ~Rs 1,000 (market rates, not a conversion). */
    var RATE = { usd: 45, inr: 1000 }, ccy = 'inr';
    var box = h('form', 'qe', '<div class="qe-in">' +
      '<label class="qe-f"><span>Machines</span><span class="qe-step"><button type="button" data-d="-1" aria-label="Fewer machines">−</button><input id="qeM" type="number" inputmode="numeric" min="1" max="500" value="10"><button type="button" data-d="1" aria-label="More machines">+</button></span></label>' +
      '<span class="qe-x" aria-hidden="true">×</span>' +
      '<label class="qe-f"><span>Shifts a day</span><span class="qe-seg" role="group" aria-label="Shifts a day"><button type="button" data-s="1">1</button><button type="button" data-s="2" aria-pressed="true">2</button><button type="button" data-s="3">3</button></span></label>' +
      '<span class="qe-x" aria-hidden="true">→</span>' +
      '<div class="qe-o"><span>Running hours you get back</span><b id="qeH">0</b><small>machine-hours a year</small></div>' +
      '<span class="qe-x" aria-hidden="true">=</span>' +
      '<div class="qe-o qe-v"><span>Extra output worth <em class="qe-cur" role="group" aria-label="Currency"><button type="button" data-c="inr" aria-pressed="true">₹</button><button type="button" data-c="usd">$</button></em></span><b id="qeV">0</b><small id="qeMo">a year</small></div></div>' +
      '<p class="qe-n">Typical factory: machines busy 55% of the time today, 10% more output with Yantra24x7, 8-hour shifts, 26 days a month, <span id="qeR"></span> per machine-hour. An estimate, not a quote. <a id="qeL" href="/roi-calculator">Use your own numbers →</a></p>');
    box.setAttribute('novalidate', ''); box.addEventListener('submit', function (e) { e.preventDefault(); });
    slot.appendChild(box);
    var m = box.querySelector('#qeM'), sh = 2, hEl = box.querySelector('#qeH'), vEl = box.querySelector('#qeV'), mo = box.querySelector('#qeMo'), rr = box.querySelector('#qeR'), lk = box.querySelector('#qeL'), raf = 0, curH = 0, curV = 0;
    var money = function (n) {
      if (ccy === 'inr') return n >= 1e7 ? '₹' + (n / 1e7).toFixed(2) + ' Cr' : n >= 1e5 ? '₹' + (n / 1e5).toFixed(1) + ' L' : '₹' + Math.round(n).toLocaleString('en-IN');
      return n >= 1e6 ? '$' + (n / 1e6).toFixed(2) + 'M' : n >= 1e4 ? '$' + Math.round(n / 1e3) + 'K' : '$' + Math.round(n).toLocaleString('en-US');
    };
    var upd = function () {
      var mm = Math.max(0, Math.min(500, parseInt(m.value, 10) || 0));
      var hours = mm * sh * 8 * 26 * 12 * (0.55 * 1.1 - 0.55), val = hours * RATE[ccy];
      rr.textContent = ccy === 'inr' ? '₹1,000' : '$45';
      lk.href = '/roi-calculator?m=' + mm + '&sh=' + sh;
      var fh = curH, fv = curV, t0 = performance.now(); cancelAnimationFrame(raf);
      (function step(t) {
        var p = Math.min(1, (t - t0) / 450), e = 1 - Math.pow(1 - p, 3);
        curH = fh + (hours - fh) * e; curV = fv + (val - fv) * e;
        hEl.textContent = '+' + Math.round(curH).toLocaleString(ccy === 'inr' ? 'en-IN' : 'en-US');
        vEl.textContent = money(curV); mo.textContent = 'a year · about ' + money(curV / 12) + ' a month';
        if (p < 1) raf = requestAnimationFrame(step);
      })(t0);
    };
    [].forEach.call(box.querySelectorAll('.qe-step button'), function (b) { b.addEventListener('click', function () { m.value = Math.max(1, Math.min(500, (parseInt(m.value, 10) || 0) + +b.getAttribute('data-d'))); upd(); }); });
    [].forEach.call(box.querySelectorAll('.qe-seg button'), function (b) { b.addEventListener('click', function () { sh = +b.getAttribute('data-s'); [].forEach.call(box.querySelectorAll('.qe-seg button'), function (x) { x.setAttribute('aria-pressed', String(x === b)); }); upd(); }); });
    [].forEach.call(box.querySelectorAll('.qe-cur button'), function (b) { b.addEventListener('click', function () { ccy = b.getAttribute('data-c'); curV = 0; [].forEach.call(box.querySelectorAll('.qe-cur button'), function (x) { x.setAttribute('aria-pressed', String(x === b)); }); upd(); }); });
    m.addEventListener('input', upd); upd();
  }

  /* ---------- 2. contact dock: book, email, call (all pages) ---------- */
  var MAIL = 'sales@yantra24x7.com', TEL_IN = ['+919500910403', '+91 95009 10403'], TEL_US = ['+13134869697', '+1 313 486 9697'];
  var skip = path === '/contact' || path === '/roi-calculator' || path === '/404';
  var live = Date.now() < EVENT_ENDS, onEvent = path === '/event';
  var book = onEvent && live ? '#meeting' : '/pilot-pov', label = onEvent && live ? 'Request a meeting' : 'Book a Pilot PoV';
  var ic = {
    cal: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="16" rx="3"/><path d="M3 10h18M8 2.5v4M16 2.5v4"/></svg>',
    mail: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>',
    tel: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/></svg>',
    chat: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4V5Z"/></svg>',
    x: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'
  };
  function row(icon, title, sub, href, extra) { return '<a class="dk-r" href="' + href + '"' + (extra || '') + '><span class="dk-i">' + icon + '</span><span class="dk-t"><b>' + title + '</b><small>' + sub + '</small></span></a>'; }
  if (!skip) {
    var dock = h('div', 'dock', '<div class="dk-p" id="dk-p" role="dialog" aria-label="Talk to Yantra24x7" hidden><div class="dk-h"><b>Talk to Yantra24x7</b><span>We reply within one working day</span></div>' +
      row(ic.cal, label, '30 minutes, no obligation', book, ' data-cta="dock_book"') +
      row(ic.mail, 'Email us', MAIL, 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Enquiry from yantra24x7.com')) +
      row(ic.tel, 'Call India', TEL_IN[1], 'tel:' + TEL_IN[0]) +
      row(ic.tel, 'Call USA', TEL_US[1], 'tel:' + TEL_US[0]) + '</div>' +
      '<div class="dk-bar"><a class="dk-book" href="' + book + '" data-cta="sticky_bar">' + ic.cal + '<span>' + label + '</span></a>' +
      '<button type="button" class="dk-t0" id="dk-t" aria-expanded="false" aria-controls="dk-p" aria-label="Contact options">' + ic.chat + '<span>Talk to us</span></button></div>');
    document.body.appendChild(dock);
    var trg = dock.querySelector('#dk-t'), pan = dock.querySelector('#dk-p'), isOpen = false;
    var set = function (o) {
      isOpen = o; pan.hidden = !o; trg.setAttribute('aria-expanded', String(o)); dock.classList.toggle('open', o);
      trg.innerHTML = (o ? ic.x : ic.chat) + '<span>' + (o ? 'Close' : 'Talk to us') + '</span>';
      if (o) window.dataLayer && window.dataLayer.push({ event: 'contact_dock_open', page: location.pathname });
    };
    trg.addEventListener('click', function () { set(!isOpen); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen) { set(false); trg.focus(); } });
    document.addEventListener('click', function (e) { if (isOpen && (e.composedPath ? e.composedPath().indexOf(dock) < 0 : !dock.contains(e.target))) set(false); });
    var stop = [].slice.call(document.querySelectorAll('.cbn, footer, #meeting'));
    var update = function () {
      var y = window.scrollY, menu = document.getElementById('mobile-menu'), menuOpen = menu && !menu.hidden, hide = menuOpen;
      stop.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < innerHeight * 0.8 && r.bottom > 0) hide = true; });
      var show = y > 420 && !hide;
      if (!show && isOpen) set(false);
      dock.classList.toggle('on', show);
      document.body.classList.toggle('has-dock', show);
    };
    window.addEventListener('scroll', update, { passive: true }); window.addEventListener('resize', update); update();
  }

  /* ---------- 3. after the show (from 20 Nov): swap event wording back to the pilot, drop event-only blocks ---------- */
  if (!live) {
    [].forEach.call(document.querySelectorAll('[data-after-html]'), function (n) { n.innerHTML = n.getAttribute('data-after-html'); });
    [].forEach.call(document.querySelectorAll('[data-after-href]'), function (a) {
      a.setAttribute('href', a.getAttribute('data-after-href'));
      var l = a.getAttribute('data-after-label'); if (l) a.innerHTML = l + ' <i aria-hidden="true">→</i>';
    });
    [].forEach.call(document.querySelectorAll('[data-event-only]'), function (n) { n.remove(); });
    [].forEach.call(document.querySelectorAll('[data-after-only]'), function (n) { n.hidden = false; });
  }
  /* the Event page itself is written as a recap now, so no 'has ended' note is added */
})();
