/* after a successful submit every form goes to /thank-you */
function tyGo(f, b, x) { var n = String((b && b.name) || '').trim().split(/\s+/)[0]; location.href = '/thank-you?f=' + f + '&n=' + encodeURIComponent(n) + (b && b.email ? '&m=1' : '') + (x || ''); }
/* Pilot PoV page: the booking form. Sends to /api/contact (the same endpoint as the Contact page). */
(function () {
  var form = document.getElementById('pilotForm'); if (!form) return;
  var msg = form.querySelector('.pf-msg'), btn = form.querySelector('.pf-send'), ok = form.parentNode.querySelector('.pf-ok');
  var started = false;
  form.addEventListener('input', function () {
    if (started) return; started = true;
    if (window.dataLayer) window.dataLayer.push({ event: 'pilot_form_start' });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    msg.className = 'pf-msg'; msg.textContent = '';
    var bad = [].slice.call(form.elements).find(function (el) { return el.name && el.willValidate && !el.checkValidity(); });
    if (bad) { msg.className = 'pf-msg err'; msg.textContent = bad.validationMessage || 'Please check the highlighted field.'; bad.focus(); return; }
    var fd = new FormData(form), body = {}, types = [];
    fd.forEach(function (v, k) { v = String(v).trim(); if (!v) return; if (k === 'mt') types.push(v); else if (k !== 'city') body[k] = v; });
    if (types.length) body.machineTypes = types.join(', ');
    var city = String(fd.get('city') || '').trim();
    body.message = 'Pilot PoV request' + (city ? ' · City: ' + city : '');
    btn.disabled = true; msg.textContent = 'Sending…';
    fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error([].concat(d.message).join(', ')); return d; }); })
      .then(function () {
        if (window.dataLayer) window.dataLayer.push({ event: 'pilot_form_sent' });
        tyGo('pilot', body);
      })
      .catch(function (err) { msg.className = 'pf-msg err'; msg.textContent = err.message || 'Something went wrong. Please call us.'; })
      .then(function () { btn.disabled = false; });
  });
})();
