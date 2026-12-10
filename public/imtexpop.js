/* after a successful submit every form goes to /thank-you */
function tyGo(f, b, x) { var n = String((b && b.name) || '').trim().split(/\s+/)[0]; location.href = '/thank-you?f=' + f + '&n=' + encodeURIComponent(n) + (b && b.email ? '&m=1' : '') + (x || ''); }
/* Spam trap: every form gets a hidden "website" field. People never see it; bots fill it in, and the server
   then quietly drops the submission (src/spam.interceptor.ts). Also covers forms added later (ROI report). */
(function () {
  function trap(f) {
    if (!f || f.dataset.hp || f.querySelector('[name="website"]')) return;
    f.dataset.hp = 1;
    var d = document.createElement('div');
    d.setAttribute('aria-hidden', 'true');
    d.style.cssText = 'position:absolute!important;left:-10000px!important;width:1px;height:1px;overflow:hidden';
    d.innerHTML = '<label>Leave this empty <input type="text" name="website" tabindex="-1" autocomplete="off" value=""></label>';
    f.appendChild(d);
  }
  function all() { [].forEach.call(document.forms, trap); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all();
  if (window.MutationObserver) new MutationObserver(function () { all(); }).observe(document.documentElement, { childList: true, subtree: true });
})();
/* Site-wide IMTEX 2027 popup: big centred card over a blurred page, opens when the site opens (once per visit).
   Left: IMTEX 2027 logo, Stall A104 stamp, live countdown. Right: news -> booking form -> done.
   Bookings go to POST /api/imtex-booking (mailed to the events team). A side tab reopens it any time;
   any [data-imtex-book] link opens the form. */
(function () {
  var END = new Date('2027-01-28T00:00:00+05:30').getTime();
  var OPEN = new Date('2027-01-21T10:00:00+05:30').getTime();
  if (Date.now() > END) return;
  var KEY = 'yx-imtex27';
  var st = {}; try { st = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = '/imtexpop.css?v=9'; document.head.appendChild(css);

  var DAYS = ['Any day', 'Thu 21 Jan', 'Fri 22 Jan', 'Sat 23 Jan', 'Sun 24 Jan', 'Mon 25 Jan', 'Tue 26 Jan', 'Wed 27 Jan'];
  var TIMES = ['Any time', 'Morning (10 am to 1 pm)', 'Afternoon (1 pm to 4 pm)', 'Evening (4 pm to 6 pm)'];
  var CAL = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=Meet%20Yantra24x7%20at%20IMTEX%202027&dates=20270121/20270128&location=Hall%206%2C%20Stall%20A104%2C%20Bangalore%20International%20Exhibition%20Centre%20(BIEC)%2C%20Bengaluru&details=Hall%206%2C%20Stall%20A104';
  var IC = {
    cal: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    eye: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M7 12l3-3 3 2 4-4"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
    ok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
  };
  function opts(a) { return a.map(function (v) { return '<option>' + v + '</option>'; }).join(''); }

  var ov = document.createElement('div');
  ov.className = 'yxp-ov'; ov.hidden = true; ov.setAttribute('data-lenis-prevent', '');
  ov.innerHTML =
    '<div class="yxp" role="dialog" aria-modal="true" aria-labelledby="yxp-t">' +
      '<button class="yxp-x" type="button" aria-label="Close">' + IC.x + '</button>' +
      '<div class="yxp-art">' +
        '<span class="yxp-orb o1"></span><span class="yxp-orb o2"></span>' +
        '<span class="yxp-eye"><i></i>Exciting news!</span>' +
        '<div class="yxp-logo"><img src="/img/gallery/events/imtex-2027-logo.webp" alt="IMTEX 2027, International Machine Tool and Manufacturing Technology Exhibition" width="547" height="365"></div>' +
        '<div class="yxp-stamp" aria-hidden="true"><small>Hall 6</small><b>A104</b><small>Stall</small></div>' +
        '<div class="yxp-cd" aria-label="Time until IMTEX 2027 opens"><span><b data-d>--</b><small>days</small></span><span><b data-h>--</b><small>hrs</small></span><span><b data-m>--</b><small>mins</small></span><span><b data-s>--</b><small>secs</small></span></div>' +
      '</div>' +
      '<div class="yxp-main">' +
        '<div class="yxp-s yxp-s1">' +
          '<span class="yxp-k">Next show · IMTEX 2027</span>' +
          '<h2 id="yxp-t">Meet Yantra24x7 at <span>Hall 6, Stall A104</span></h2>' +
          '<p class="yxp-p">India’s biggest machine tool show. Come and see live machine monitoring on real machines, and talk to our team about your shop floor.</p>' +
          '<ul class="yxp-meta"><li>' + IC.cal + '<span><small>When</small>21–27 January 2027</span></li><li>' + IC.pin + '<span><small>Where</small>BIEC, Bengaluru</span></li><li>' + IC.eye + '<span><small>See</small>Live machine monitoring</span></li></ul>' +
          '<button class="yxp-go" type="button" data-step="2">Book a meeting slot <i aria-hidden="true">→</i></button>' +
          '<div class="yxp-sub"><a href="' + CAL + '" target="_blank" rel="noopener">Add to calendar</a><span>·</span><button class="yxp-later" type="button">Maybe later</button></div>' +
        '</div>' +
        '<form class="yxp-s yxp-s2" novalidate>' +
          '<div class="yxp-top"><button class="yxp-back" type="button" data-step="1" aria-label="Back">' + IC.back + '</button><div><small>IMTEX 2027 · Hall 6</small><b>Book your slot at Stall A104</b></div></div>' +
          '<div class="yxp-row"><label><span>Your name *</span><input name="name" required minlength="2" maxlength="80" autocomplete="name"></label>' +
          '<label><span>Company</span><input name="company" maxlength="120" autocomplete="organization"></label></div>' +
          '<div class="yxp-row"><label><span>Phone *</span><input name="phone" type="tel" required minlength="5" maxlength="30" autocomplete="tel"></label>' +
          '<label><span>Email *</span><input name="email" type="email" required maxlength="160" autocomplete="email"></label></div>' +
          '<div class="yxp-row"><label><span>Day</span><select name="preferredDay">' + opts(DAYS) + '</select></label>' +
          '<label><span>Time</span><select name="preferredTime">' + opts(TIMES) + '</select></label></div>' +
          '<label><span>What would you like to see? (optional)</span><input name="notes" maxlength="1000" placeholder="e.g. CNC monitoring for 20 machines"></label>' +
          '<p class="yxp-err" role="alert" hidden></p>' +
          '<button class="yxp-go" type="submit">Book my slot <i aria-hidden="true">→</i></button>' +
          '<p class="yxp-fine">We will call or mail you to confirm the time.</p>' +
        '</form>' +
        '<div class="yxp-s yxp-s3">' +
          '<span class="yxp-ok">' + IC.ok + '</span>' +
          '<h2>You are booked!</h2>' +
          '<p class="yxp-p">Thank you<b class="yxp-name"></b>. See you at <b>Hall 6, Stall A104</b>, BIEC Bengaluru.</p>' +
          '<div class="yxp-when"><small>Your slot</small><b class="yxp-slot">21–27 January 2027</b><span>A calendar invite is on its way to your email.</span></div>' +
          '<a class="yxp-go yxp-gcal" href="' + CAL + '" target="_blank" rel="noopener">Add to Google Calendar <i aria-hidden="true">→</i></a>' +
          '<div class="yxp-sub"><a class="yxp-ics" href="#" download="imtex-2027-yantra24x7.ics">Apple / Outlook calendar</a><span>·</span><button class="yxp-later" type="button">Close</button></div>' +
        '</div>' +
      '</div>' +
    '</div>';
  var el = ov.querySelector('.yxp');

  var cd = ov.querySelector('.yxp-cd'), tick;
  function p2(n) { return String(n).padStart(2, '0'); }
  function count() {
    var s = Math.max(0, Math.floor((OPEN - Date.now()) / 1e3));
    cd.querySelector('[data-d]').textContent = Math.floor(s / 86400);
    cd.querySelector('[data-h]').textContent = p2(Math.floor(s % 86400 / 3600));
    cd.querySelector('[data-m]').textContent = p2(Math.floor(s % 3600 / 60));
    cd.querySelector('[data-s]').textContent = p2(s % 60);
    if (!s) cd.hidden = true;
  }

  var tab = document.createElement('button');
  tab.type = 'button'; tab.className = 'yxp-tab'; tab.setAttribute('aria-label', 'IMTEX 2027, Hall 6, Stall A104: book a meeting');
  tab.innerHTML = '<i aria-hidden="true"></i><span>IMTEX 2027 · <b>A104</b></span>';
  tab.addEventListener('click', function () { open(st.booked ? 3 : 1); });
  document.body.appendChild(tab);
  setTimeout(function () { tab.classList.add('in'); }, 400);

  var last;
  function step(n) {
    el.setAttribute('data-step', n);
    if (n === 2) setTimeout(function () { var i = el.querySelector('input[name=name]'); if (i) i.focus({ preventScroll: true }); }, 250);
  }
  function open(n) {
    if (!ov.parentNode) document.body.appendChild(ov);
    last = document.activeElement;
    step(st.booked && n !== 2 ? 3 : (n || 1));
    count(); clearInterval(tick); tick = setInterval(count, 1000);
    ov.hidden = false; ov.offsetWidth;
    document.documentElement.classList.add('yxp-on');
    if (window.lenis && window.lenis.stop) window.lenis.stop();
    setTimeout(function () { ov.classList.add('in'); }, 20);
  }
  function close() {
    ov.classList.remove('in'); document.documentElement.classList.remove('yxp-on');
    if (window.lenis && window.lenis.start) window.lenis.start();
    clearInterval(tick);
    setTimeout(function () { ov.hidden = true; if (last && last.focus) last.focus({ preventScroll: true }); }, 400);
  }

  ov.addEventListener('click', function (e) {
    if (e.target === ov) return close();
    var t = e.target.closest('button'); if (!t) return;
    if (t.classList.contains('yxp-x') || t.classList.contains('yxp-later')) return close();
    if (t.dataset.step) step(+t.dataset.step);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !ov.hidden) close(); });

  var form = ov.querySelector('form'), err = ov.querySelector('.yxp-err');
  form.addEventListener('submit', function (e) {
    e.preventDefault(); err.hidden = true;
    var bad = Array.prototype.filter.call(form.querySelectorAll('[required]'), function (i) { return !i.checkValidity(); });
    if (bad.length) { bad[0].focus(); err.textContent = 'Please fill in your name, phone and a valid email.'; err.hidden = false; return; }
    var d = {}; new FormData(form).forEach(function (v, k) { v = String(v).trim(); if (v) d[k] = v; });
    d.page = location.pathname;
    var b = form.querySelector('[type=submit]'); b.disabled = true; b.firstChild.nodeValue = 'Booking… ';
    fetch('/api/imtex-booking', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
      .then(function (r) {
        return r.json().then(function (j) {
          if (!r.ok) throw { email: [].concat(j.message).filter(function (m) { return /email/i.test(m); })[0] };
          return j;
        });
      })
      .then(function (res) {
        ov.querySelector('.yxp-name').textContent = ', ' + d.name.split(' ')[0];
        setSlot(res && res.slot);
        st.booked = Date.now(); save(); step(3);
        if (window.gtag) window.gtag('event', 'generate_lead', { form: 'imtex_2027_booking' });
        var sl = (res && res.slot) || {};
        setTimeout(function () { tyGo('imtex', d, '&s=' + encodeURIComponent(sl.label || '') + '&a=' + (sl.start || '') + '&b=' + (sl.end || '') + (sl.allDay ? '&d=1' : '')); }, 300);
      })
      .catch(function (x) { err.textContent = (x && x.email) || 'Could not send. Please try again, or call +91 95009 10403.'; err.hidden = false; })
      .then(function () { b.disabled = false; b.firstChild.nodeValue = 'Book my slot '; });
  });

  /* calendar links for the exact slot the visitor booked */
  var PLACE = 'Hall 6, Stall A104, Bangalore International Exhibition Centre (BIEC), Bengaluru';
  function setSlot(sl) {
    if (!sl) return; st.slot = sl; save();
    ov.querySelector('.yxp-slot').textContent = sl.label;
    var t = 'Yantra24x7 meeting at IMTEX 2027 · Hall 6, Stall A104';
    ov.querySelector('.yxp-gcal').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(t) +
      '&dates=' + sl.start + '/' + sl.end + '&location=' + encodeURIComponent(PLACE) + '&details=' + encodeURIComponent('Meeting with the Yantra24x7 team. Questions: +91 95009 10403');
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Yantra24x7//IMTEX 2027//EN', 'BEGIN:VEVENT', 'UID:imtex2027-' + Date.now() + '@yantra24x7.com',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''),
      (sl.allDay ? 'DTSTART;VALUE=DATE:' : 'DTSTART:') + sl.start, (sl.allDay ? 'DTEND;VALUE=DATE:' : 'DTEND:') + sl.end,
      'SUMMARY:' + t, 'LOCATION:' + PLACE.replace(/,/g, '\\,'), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + t, 'TRIGGER:-PT1H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    ov.querySelector('.yxp-ics').href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  }
  if (st.slot) setTimeout(function () { setSlot(st.slot); }, 0);

  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-imtex-book]'); if (!a) return;
    e.preventDefault(); open(st.booked ? 3 : 2);
  });

  var seen = false; try { seen = sessionStorage.getItem(KEY) === '1'; sessionStorage.setItem(KEY, '1'); } catch (e) {}
  if (st.booked || seen) return;
  setTimeout(function () { if (ov.hidden) open(1); }, 700);
})();
