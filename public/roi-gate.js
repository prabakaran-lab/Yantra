/* after a successful submit every form goes to /thank-you */
function tyGo(f, b, x) { var n = String((b && b.name) || '').trim().split(/\s+/)[0]; location.href = '/thank-you?f=' + f + '&n=' + encodeURIComponent(n) + (b && b.email ? '&m=1' : '') + (x || ''); }
/* ROI calculators: value first, then a soft ask.
   The whole report is open to everyone (yearly total, breakdown and the maths). Under it sits a short
   "Send me this report" card: name + phone only are required, email/company/purpose are optional.
   Once the visitor has played with the numbers, a small card slides in once per visit with the same offer.
   The details and the visitor's own numbers go to the sales team (/api/roi-lead). */
(function () {
  'use strict';
  var res = document.getElementById('roiRes'); if (!res) return;
  var KEY = 'yroi-lead-v1', NUDGE = 'yroi-nudge-v1';
  var CALC = /rotomolding/.test(location.pathname) ? 'Rotomolding ROI calculator' : 'CNC ROI calculator';
  var PURPOSES = ['Reduce idle time and downtime', 'Improve OEE and output', 'Part traceability and quality', 'Cut energy or gas cost', 'Building a business case or budget', 'Just exploring'];
  var sent = false; try { sent = !!localStorage.getItem(KEY); } catch (e) {}
  document.documentElement.classList.add('rg-open');

  var total = function () { return (document.getElementById('rsTotal') || {}).textContent || ''; };

  function formHTML(id, compact) {
    return '<p class="rg-k"><i aria-hidden="true"></i>Free · no obligation</p>' +
      '<h3 class="rg-h">' + (compact ? 'Want this report?' : 'Get this report, checked by an engineer') + '</h3>' +
      '<p class="rg-p">' + (compact ? 'We send it to you and call to walk you through it.' :
        'We send you this exact report with your numbers, then an engineer calls to check it against your real machines. Takes 20 seconds.') + '</p>' +
      '<ul class="rg-perks"' + (compact ? ' hidden' : '') + '><li>Your numbers, as a report you can share</li><li>A 15-minute call to check the assumptions</li><li>The quickest win for your plant</li></ul>' +
      '<div class="rg-grid">' +
      '<label><span>Your name *</span><input name="name" required minlength="2" maxlength="80" autocomplete="name" placeholder="Your name"></label>' +
      '<label><span>Phone / WhatsApp *</span><input name="phone" type="tel" required minlength="6" maxlength="30" autocomplete="tel" placeholder="+91 or +1"></label>' +
      (compact ? '' :
        '<label><span>Work email <em>optional</em></span><input name="email" type="email" maxlength="120" autocomplete="email" placeholder="name@company.com"></label>' +
        '<label><span>Company <em>optional</em></span><input name="company" maxlength="120" autocomplete="organization" placeholder="Company name"></label>' +
        '<label class="rg-wide"><span>Main goal <em>optional</em></span><select name="purpose"><option value="">Select…</option>' +
        PURPOSES.map(function (p) { return '<option>' + p + '</option>'; }).join('') + '</select></label>') +
      '</div>' +
      '<button type="submit" class="rg-btn">Send me this report <span aria-hidden="true">→</span></button>' +
      '<p class="rg-msg" role="status"></p>' +
      '<p class="rg-fine">We reply within one working day. No spam, ever.</p>';
  }

  /* what the visitor entered and what they got, for the sales email */
  function details() {
    var lines = [];
    [].forEach.call(document.querySelectorAll('#roiForm input, #roiForm select'), function (el) {
      if (!el.id || el.type === 'hidden') return;
      var lab = document.querySelector('label[for="' + el.id + '"]') || el.closest('label');
      var em = lab && lab.querySelector('em');
      var t = el.getAttribute('aria-label') || (em ? em.textContent : lab ? lab.textContent : el.id);
      var unit = el.type === 'range' || /%/.test(lab ? lab.textContent : '') ? '%' : '';
      lines.push(t.replace(/\s+/g, ' ').trim().slice(0, 70) + ': ' + el.value + unit);
    });
    [].forEach.call(res.querySelectorAll('.rr'), function (r) {
      var k = r.querySelector('strong'), v = r.querySelector('.rr-v b');
      if (k && v) lines.push(k.textContent.trim() + ': ' + v.textContent.trim() + ' / year');
    });
    var cur = document.querySelector('[aria-pressed="true"][data-c]');
    if (cur) lines.push('Currency: ' + (cur.dataset.c === 'inr' ? 'INR' : 'USD'));
    return lines.join('\n').slice(0, 2900);
  }

  function done(name) {
    sent = true;
    try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now() })); } catch (e) {}
    [].forEach.call(document.querySelectorAll('.rg-form'), function (f) {
      f.innerHTML = '<div class="rg-ok"><b>Thank you' + (name ? ', ' + name.split(' ')[0] : '') + '.</b><p>Your report is on its way. An engineer will call you within one working day to walk you through it.</p>' +
        '<a class="rg-btn" href="/pilot-pov">See what a Pilot PoV includes →</a></div>';
    });
    var n = document.querySelector('.rg-nudge'); if (n) setTimeout(function () { n.classList.remove('in'); }, 3500);
  }

  function wire(form) {
    var msg = form.querySelector('.rg-msg'), btn = form.querySelector('.rg-btn');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = [].slice.call(form.elements).find(function (el) { return el.name && !el.checkValidity(); });
      if (bad) { msg.className = 'rg-msg err'; msg.textContent = bad.name === 'email' ? 'Please check the email.' : 'Please add your name and phone number.'; bad.focus(); return; }
      if (form.elements.phone.value.replace(/\D/g, '').length < 8) { msg.className = 'rg-msg err'; msg.textContent = 'Please enter a valid phone number.'; form.elements.phone.focus(); return; }
      var body = { calculator: CALC, estimate: total(), details: details() };
      ['name', 'phone', 'email', 'company', 'purpose', 'website'].forEach(function (k) { var el = form.elements[k]; if (el && el.value.trim()) body[k] = el.value.trim(); });
      btn.disabled = true; btn.firstChild.textContent = 'Sending… '; msg.textContent = '';
      fetch('/api/roi-lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
        .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error([].concat(d.message).join(', ')); return d; }); })
        .then(function () { done(body.name); if (window.gtag) window.gtag('event', 'generate_lead', { method: CALC }); if (window.dataLayer) window.dataLayer.push({ event: 'roi_lead', calculator: CALC }); setTimeout(function () { tyGo('roi', body, '&e=' + encodeURIComponent(body.estimate || '') + '&c=' + encodeURIComponent(CALC)); }, 250); })
        .catch(function (x) { btn.disabled = false; btn.firstChild.textContent = 'Send me this report '; msg.className = 'rg-msg err'; msg.textContent = /email/i.test(x.message) ? x.message : 'Could not send. Please try again, or call +91 95009 10403.'; });
    });
    form.addEventListener('input', function () {
      if (form.dataset.started) return; form.dataset.started = 1;
      if (window.dataLayer) window.dataLayer.push({ event: 'roi_form_start', calculator: CALC });
    }, { once: false });
  }

  /* 1. the main card, right after the breakdown */
  var gate = document.createElement('form');
  gate.className = 'rg-form rg-main'; gate.noValidate = true; gate.id = 'roiGate';
  gate.innerHTML = formHTML('roiGate', false);
  /* the form sits at the end of the left calculator card, so both columns end level */
  var host = document.getElementById('roiForm');
  if (host) host.appendChild(gate); else { var after = res.querySelector('.rs-act') || res.lastElementChild; after.parentNode.insertBefore(gate, after.nextSibling); }
  wire(gate);
  if (sent) done('');

  /* sticky bar: point at the report offer */
  var bar = document.querySelector('#roiBar a');
  if (bar && !sent) { bar.textContent = 'Get my report'; bar.setAttribute('href', '#roiGate'); }

  /* 2. the form only appears once the visitor has gone through every number.
     Until then a progress card shows "x of y filled" and points to the next field. */
  var form = document.getElementById('roiForm');
  var fields = form ? [].slice.call(form.querySelectorAll('input:not([type=hidden]), select')).filter(function (el) { return el.offsetParent !== null || el.type === 'range'; }) : [];
  var touched = new Set();
  var prog = document.createElement('div'); prog.className = 'rg-prog';
  prog.innerHTML = '<p class="rg-k"><i aria-hidden="true"></i>Free report</p><h3 class="rg-h">Fill in your numbers to get your free report</h3>' +
    '<p class="rg-p">Check each number above (rough numbers are fine). When every field is done, you can get this report checked by an engineer.</p>' +
    '<div class="rg-bar"><i></i></div><p class="rg-count"><b>0</b> of ' + fields.length + ' filled</p><button type="button" class="rg-next">Go to the next number <span aria-hidden="true">↑</span></button>';
  gate.parentNode.insertBefore(prog, gate);
  function refresh() {
    var n = touched.size, all = n >= fields.length;
    prog.querySelector('.rg-bar i').style.width = (100 * n / Math.max(1, fields.length)) + '%';
    prog.querySelector('.rg-count b').textContent = n;
    if (all && !gate.classList.contains('show')) {
      prog.hidden = true; gate.classList.add('show');
      if (window.dataLayer) window.dataLayer.push({ event: 'roi_all_filled', calculator: CALC });
      nudge();
    }
  }
  function mark(e) { if (fields.indexOf(e.target) > -1) { touched.add(e.target); refresh(); } }
  if (form) { form.addEventListener('change', mark); form.addEventListener('focusout', mark); form.addEventListener('input', mark); }
  prog.querySelector('.rg-next').addEventListener('click', function () {
    var next = fields.find(function (f) { return !touched.has(f); });
    if (!next) return;
    var sec = next.closest('details'); if (sec && !sec.open) sec.open = true;
    next.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(function () { next.focus({ preventScroll: true }); }, 400);
  });
  if (sent) { prog.hidden = true; gate.classList.add('show'); }
  /* buttons that point to the form go to the next empty number until the form is open */
  [].forEach.call(document.querySelectorAll('a[href="#roiGate"]'), function (a) {
    a.addEventListener('click', function (e) { if (!gate.classList.contains('show')) { e.preventDefault(); prog.scrollIntoView({ behavior: 'smooth', block: 'center' }); } });
  });

  /* 3. once everything is filled, a slide-in offer if the form is not on screen (once per visit) */
  var shown = false; try { shown = !!sessionStorage.getItem(NUDGE); } catch (e) {}
  function nudge() {
    if (shown || sent) return;
    var r = gate.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) return;
    shown = true; try { sessionStorage.setItem(NUDGE, '1'); } catch (e) {}
    var n = document.createElement('div'); n.className = 'rg-nudge'; n.setAttribute('role', 'dialog'); n.setAttribute('aria-label', 'Get this report');
    n.innerHTML = '<button type="button" class="rg-x" aria-label="Close">×</button><p class="rg-big"><small>Your estimated gain</small><b>' + total() + '</b></p><form class="rg-form rg-mini" novalidate>' + formHTML('n', true) + '</form>';
    document.body.appendChild(n);
    wire(n.querySelector('form'));
    requestAnimationFrame(function () { n.classList.add('in'); });
    var big = n.querySelector('.rg-big b'); setInterval(function () { if (big) big.textContent = total(); }, 500);
    n.querySelector('.rg-x').addEventListener('click', function () { n.classList.remove('in'); });
  }
})();
