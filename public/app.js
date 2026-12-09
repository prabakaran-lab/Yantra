/* after a successful submit every form goes to /thank-you */
function tyGo(f, b, x) { var n = String((b && b.name) || '').trim().split(/\s+/)[0]; location.href = '/thank-you?f=' + f + '&n=' + encodeURIComponent(n) + (b && b.email ? '&m=1' : '') + (x || ''); }
const EVENT = new Date('2026-11-17T00:00:00-06:00');

function tick() {
  const el = document.getElementById('countdown');
  let s = Math.max(0, Math.floor((EVENT - Date.now()) / 1000));
  el.innerHTML = [['Days', 86400], ['Hours', 3600], ['Minutes', 60], ['Seconds', 1]]
    .map(([label, n]) => {
      const v = Math.floor(s / n);
      s %= n;
      return `<div><b>${String(v).padStart(2, '0')}</b><span>${label}</span></div>`;
    })
    .join('');
}
if (document.getElementById('countdown')) { tick(); setInterval(tick, 1000); }   /* the countdown was removed after the show */

async function loadCount() {
  try {
    const { registered } = await (await fetch('/api/stats')).json();
    const el = document.getElementById('count');
    if (el) el.textContent = registered;
  } catch {
    /* no counter on the page */
  }
}
loadCount();

/* ---------- meeting request form ---------- */
(function () {
  const form = document.getElementById('meetingForm');
  if (!form) return;
  const msg = document.getElementById('mmsg');
  const bar = document.getElementById('mprog');
  const ok = document.getElementById('msuccess');
  const btn = form.querySelector('.msubmit');

  function progress() {
    const need = ['name', 'company', 'email'];
    const opt = ['phone', 'machines', 'machineType', 'notes'];
    let done = need.filter((n) => form.elements[n].value.trim() && form.elements[n].checkValidity()).length * 2;
    done += opt.filter((n) => form.elements[n].value.trim()).length * 0.5;
    bar.style.transform = 'scaleX(' + Math.min(1, done / 8) + ')';
  }
  form.addEventListener('input', progress);
  progress();

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    msg.className = 'mmsg';
    const bad = [...form.elements].find((el) => el.name && el.willValidate && !el.checkValidity());
    if (bad) {
      msg.className = 'mmsg err';
      msg.textContent = bad.validationMessage || 'Please check the highlighted field.';
      bad.focus();
      return;
    }
    const body = Object.fromEntries(new FormData(form));
    Object.keys(body).forEach((k) => body[k] === '' && delete body[k]);
    if (body.machines) body.machines = Number(body.machines);
    btn.disabled = true;
    msg.textContent = 'Sending…';
    try {
      const res = await fetch('/api/meetings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error([].concat(data.message).join(', '));
      tyGo('meeting', body);
    } catch (err) {
      msg.className = 'mmsg err';
      msg.textContent = err.message;
    } finally {
      btn.disabled = false;
    }
  });

  document.getElementById('mother').addEventListener('click', () => {
    ok.hidden = true;
    ok.classList.remove('show');
    form.hidden = false;
    msg.textContent = '';
  });
})();
