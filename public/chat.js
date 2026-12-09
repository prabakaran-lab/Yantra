/* Yantra24x7 AI chat widget, on every page.
   Talks to /api/chat (answers stream in word by word), /api/chat/contact (name + phone -> sales team at once)
   and /api/chat/end (sent when the visitor leaves: the full conversation is emailed to the team).
   The conversation is kept in sessionStorage so it survives moving between pages. */
(function () {
  'use strict';
  if (window.__yc) return; window.__yc = 1;
  var d = document, KEY = 'yc-chat-v1', reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MARK = '<svg class="ym" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g class="ym-gear"><path d="M5 13a7 7 0 0 0 14 0h-3a4 4 0 0 1-8 0z"/>' +
    [-75, -37.5, 0, 37.5, 75].map(function (a) { return '<rect x="10.8" y="19.4" width="2.4" height="2.6" rx=".5"' + (a ? ' transform="rotate(' + a + ' 12 13)"' : '') + '/>'; }).join('') +
    '</g><path class="ym-w ym-w1" d="M8.48 10.04a4.6 4.6 0 0 1 7.04 0"/><path class="ym-w ym-w2" d="M6.48 8.37a7.2 7.2 0 0 1 11.04 0"/><path class="ym-w ym-w3" d="M4.49 6.7a9.8 9.8 0 0 1 15.02 0"/><circle class="ym-halo" cx="12" cy="13" r="2.2"/><circle class="ym-dot" cx="12" cy="13" r="2.2"/></svg>';
  var CHIPS = ['Will it work on my old machines?', 'How much does it cost?', 'How long does setup take?', 'What is OEE?', 'Book a Pilot PoV'];
  var WELCOME = 'Hi! I’m **Yantra24x7 AI**. Ask me anything about connecting your machines, live monitoring, traceability or pricing. I reply instantly, in English, Tamil or Hindi.';

  /* ---------- state ---------- */
  var st = (function () { try { return JSON.parse(sessionStorage.getItem(KEY)) || null; } catch (e) { return null; } })();
  if (!st) st = { id: rid(), log: [], open: false, hinted: false, contact: false };
  function rid() { var a = new Uint8Array(18); (window.crypto || window.msCrypto).getRandomValues(a); return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  /* ---------- markup ---------- */
  var launch = d.createElement('button');
  launch.type = 'button'; launch.className = 'yc-launch'; launch.setAttribute('aria-haspopup', 'dialog'); launch.setAttribute('aria-controls', 'yc-panel');
  launch.innerHTML = '<span class="yc-mk yc-orb" aria-hidden="true"><span class="yo-aura"></span><span class="yo-orbit"><i></i><i></i><i></i></span><span class="yo-core yo-mark"><svg class="yo-logo" viewBox="2 6 136 130" aria-hidden="true"><g class="yo-arcs" fill="none" stroke="#f6921e" stroke-linecap="round" stroke-width="9"><path class="a1" d="M42.6 56A28 28 0 0 1 97.4 56"/><path class="a2" d="M28.7 47A44 44 0 0 1 111.3 47"/><path class="a3" d="M15.3 40A59 59 0 0 1 124.7 40"/></g><g transform="rotate(34 70 68)"><rect x="118" y="60" width="24" height="16" rx="3" fill="#58595b"/><rect x="122" y="61.5" width="20" height="6" rx="1.5" fill="#f6921e"/></g><g transform="rotate(74 70 68)"><rect x="118" y="60" width="24" height="16" rx="3" fill="#58595b"/><rect x="122" y="61.5" width="20" height="6" rx="1.5" fill="#f6921e"/></g><g transform="rotate(117 70 68)"><rect x="118" y="60" width="24" height="16" rx="3" fill="#58595b"/><rect x="122" y="61.5" width="20" height="6" rx="1.5" fill="#f6921e"/></g><g transform="rotate(157 70 68)"><rect x="118" y="60" width="24" height="16" rx="3" fill="#58595b"/><rect x="122" y="61.5" width="20" height="6" rx="1.5" fill="#f6921e"/></g><path fill="#58595b" fill-rule="evenodd" d="M8 68H132A62 62 0 0 1 8 68ZM31 68A39 39 0 0 0 109 68Z"/><path class="yo-screen" d="M31 68H109A39 39 0 0 1 31 68Z" fill="#12212f"/><g class="yo-eyes" fill="#7ff0ff"><ellipse class="e" cx="55" cy="80" rx="7" ry="8"/><ellipse class="e" cx="85" cy="80" rx="7" ry="8"/></g><path class="yo-smile" d="M60 93q10 7 20 0" fill="none" stroke="#7ff0ff" stroke-width="4" stroke-linecap="round"/></svg></span><span class="yb-on"></span></span>' +
    '<span class="yc-lt"><b><span class="yo-name">Yantra24x7</span> <em class="yo-ai">AI</em></b><small><span class="yo-ask">Ask:</span> <span class="yo-q">Why did Machine 4 stop?</span><i class="yo-caret"></i></small></span>';
  launch.setAttribute('aria-label', 'Ask Yantra24x7 AI');
  (function () { /* type example questions into the launcher */
    var qs = ['Why did Machine 4 stop?', 'What is my OEE today?', 'Will it work on old machines?', 'How much does it cost?', 'Which machine is idle now?'];
    var el = launch.querySelector('.yo-q'); if (!el || reduce) return;
    var qi = 0, ci = qs[0].length, del = false;
    (function step() {
      var q = qs[qi];
      if (!del) { ci++; if (ci > q.length) { del = true; return setTimeout(step, 2200); } }
      else { ci--; if (ci < 0) { del = false; qi = (qi + 1) % qs.length; ci = 0; return setTimeout(step, 300); } }
      el.textContent = q.slice(0, Math.max(0, ci));
      setTimeout(step, del ? 28 : 55);
    })();
  })();
  var panel = d.createElement('div');
  panel.className = 'yc-panel'; panel.id = 'yc-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Yantra24x7 AI chat'); panel.setAttribute('aria-modal', 'false');
  panel.innerHTML =
    '<header class="yc-head"><span class="yc-mk">' + MARK + '</span><div><b>Yantra24x7 AI</b><small><i aria-hidden="true"></i>Online · replies instantly</small></div>' +
    '<button type="button" class="yc-x" aria-label="Close chat">×</button></header>' +
    '<div class="yc-log" role="log" aria-live="polite" aria-relevant="additions"></div>' +
    '<form class="yc-foot" novalidate><div class="yc-row"><label class="sr-only" for="yc-in">Type your question</label>' +
    '<textarea id="yc-in" rows="1" maxlength="1200" placeholder="Type your question…" autocomplete="off"></textarea>' +
    '<button type="submit" class="yc-go" aria-label="Send" disabled><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div>' +
    '<div class="yc-meta"><span>AI can make mistakes. Chats are shared with our sales team. <a href="/privacy-policy">Privacy</a></span><button type="button" class="yc-person">Talk to a person</button></div></form>';
  d.body.appendChild(launch); d.body.appendChild(panel); d.body.classList.add('has-yc');
  if (!d.querySelector('style[data-yc-sr]') && !d.querySelector('.sr-only')) {
    var sr = d.createElement('style'); sr.setAttribute('data-yc-sr', '');
    sr.textContent = '.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}'; d.head.appendChild(sr);
  }
  var log = panel.querySelector('.yc-log'), form = panel.querySelector('form'), input = panel.querySelector('textarea'), go = panel.querySelector('.yc-go');

  /* ---------- rendering ---------- */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function safeUrl(u) { return /^(\/(?!\/)|#|https?:\/\/(www\.)?yantra24x7\.com|mailto:|tel:|https:\/\/wa\.me\/)/i.test(u) ? u : null; }
  function md(text) {   /* bold, links (site / mail / tel only), bullet lists, paragraphs */
    var t = esc(text.replace(/\[\[contact\]\]|\[\[q:[^\]]*\]\]/g, '').replace(/\[\[[^\]]*$/, '').trim());   /* markers (and a half-streamed one) are not text */
    t = t.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
    t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, label, url) { var u = safeUrl(url.replace(/&amp;/g, '&')); return u ? '<a href="' + esc(u) + '">' + label + '</a>' : label; });
    t = t.replace(/(^|[\s(])((?:sales|hr)@yantra24x7\.com)/g, '$1<a href="mailto:$2">$2</a>');
    var out = [], list = [];
    t.split(/\n/).forEach(function (line) {
      var m = /^\s*(?:[-*•]|\d+[.)])\s+(.*)$/.exec(line);
      if (m) { list.push('<li>' + m[1] + '</li>'); return; }
      if (list.length) { out.push('<ul>' + list.join('') + '</ul>'); list = []; }
      if (line.trim()) out.push('<p>' + line + '</p>');
    });
    if (list.length) out.push('<ul>' + list.join('') + '</ul>');
    return out.join('');
  }
  function add(who, text, opts) {
    var row = d.createElement('div'); row.className = 'yc-m ' + (who === 'me' ? 'yc-me' : 'yc-bot');
    var b = d.createElement('div');
    if (who === 'me') b.textContent = text; else b.innerHTML = text ? md(text) : '<span class="yc-typing" aria-label="Typing"><i></i><i></i><i></i></span>';
    row.appendChild(b); log.appendChild(row);
    if (!(opts && opts.noScroll)) log.scrollTop = log.scrollHeight;
    return b;
  }
  function chips(list) {
    var c = d.createElement('div'); c.className = 'yc-chips'; c.setAttribute('aria-label', 'Suggested questions');
    (list || CHIPS).forEach(function (q) { var b = d.createElement('button'); b.type = 'button'; b.textContent = q; b.addEventListener('click', function () { c.remove(); ask(q); }); c.appendChild(b); });
    log.appendChild(c);
  }
  function contactCard() {
    if (st.contact || log.querySelector('.yc-card:not(.done)')) return;
    var c = d.createElement('form'); c.className = 'yc-card'; c.noValidate = true;
    c.innerHTML = '<p>Share your details and our team will call you</p>' +
      '<label><span>Name</span><input name="name" autocomplete="name" maxlength="120" required></label>' +
      '<label><span>Phone (with country code)</span><input name="phone" type="tel" autocomplete="tel" maxlength="30" required placeholder="+91 …"></label>' +
      '<label><span>Company (optional)</span><input name="company" autocomplete="organization" maxlength="200"></label>' +
      '<button type="submit" class="yc-send-c">Request a call</button><p class="yc-err" role="alert"></p>';
    c.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = c.name.value.trim(), phone = c.phone.value.trim(), err = c.querySelector('.yc-err');
      if (name.length < 2) { err.textContent = 'Please enter your name.'; c.name.focus(); return; }
      if (phone.replace(/\D/g, '').length < 8) { err.textContent = 'Please enter a valid phone number.'; c.phone.focus(); return; }
      var btn = c.querySelector('button'); btn.disabled = true; btn.textContent = 'Sending…'; err.textContent = '';
      fetch('/api/chat/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionId: st.id, name: name, phone: phone, company: c.company.value.trim() || undefined, page: location.pathname }) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); })
        .then(function () {
          st.contact = true; c.classList.add('done');
          c.innerHTML = '<p>Thank you, ' + esc(name.split(' ')[0]) + '! Our team will call you within one working day.</p>';
          st.log.push({ who: 'bot', text: 'Thank you, ' + name.split(' ')[0] + '! Our team will call you within one working day.' }); save();
        })
        .catch(function () { btn.disabled = false; btn.textContent = 'Request a call'; err.textContent = 'Could not send. Please call +91 95009 10403.'; });
    });
    log.appendChild(c); log.scrollTop = log.scrollHeight;
    setTimeout(function () { c.name.focus(); }, 50);
  }
  function renderAll() {
    log.innerHTML = '';
    add('bot', WELCOME, { noScroll: true });
    st.log.forEach(function (m) { add(m.who, m.text, { noScroll: true }); });
    if (!st.log.length) chips();
    log.scrollTop = log.scrollHeight;
  }

  /* ---------- talking ---------- */
  var busy = false;
  function ask(q) {
    q = q.trim(); if (!q || busy) return;
    busy = true; go.disabled = true;
    [].forEach.call(log.querySelectorAll('.yc-chips'), function (c) { c.remove(); });   /* old suggestions go once a new question is asked */
    add('me', q); st.log.push({ who: 'me', text: q }); save();
    var bubble = add('bot', ''), text = '';
    fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionId: st.id, message: q, page: location.pathname }) })
      .then(function (r) {
        if (!r.ok || !r.body) throw new Error('HTTP ' + r.status);
        var rd = r.body.getReader(), dec = new TextDecoder(), buf = '';
        function pump() {
          return rd.read().then(function (x) {
            if (x.done) return;
            buf += dec.decode(x.value, { stream: true });
            var parts = buf.split('\n\n'); buf = parts.pop();
            parts.forEach(function (p) {
              var line = p.replace(/^data: ?/, ''); if (!line) return;
              try { var o = JSON.parse(line); if (o.t) { text += o.t; bubble.innerHTML = md(text); log.scrollTop = log.scrollHeight; } } catch (e) {}
            });
            return pump();
          });
        }
        return pump();
      })
      .catch(function () { if (!text) text = 'Sorry, I couldn’t connect just now. Please try again, or call us on **+91 95009 10403**. [[contact]]'; bubble.innerHTML = md(text); })
      .then(function () {
        var next = []; text.replace(/\[\[q:\s*([^\]]+?)\s*\]\]/g, function (m, x) { if (next.length < 3) next.push(x); return m; });
        st.log.push({ who: 'bot', text: text.replace(/\[\[contact\]\]|\[\[q:[^\]]*\]\]/g, '').trim() }); save();
        if (/\[\[contact\]\]/.test(text)) contactCard();
        if (next.length) { chips(next); log.scrollTop = log.scrollHeight; }
        busy = false; go.disabled = !input.value.trim();
      });
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); var q = input.value; input.value = ''; grow(); ask(q); });
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit')); } });
  function grow() { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 120) + 'px'; go.disabled = busy || !input.value.trim(); }
  input.addEventListener('input', grow);
  panel.querySelector('.yc-person').addEventListener('click', function () {
    if (st.contact) { add('bot', 'You’ve already shared your details. Our team will call you soon. You can also call **+91 95009 10403**.'); return; }
    contactCard();
  });

  /* ---------- open / close ---------- */
  var built = false;
  function open() {
    if (!built) { renderAll(); built = true; }
    d.body.classList.add('yc-open'); st.open = true; save(); hideHint();
    launch.setAttribute('aria-expanded', 'true');
    setTimeout(function () { input.focus(); log.scrollTop = log.scrollHeight; }, reduce ? 0 : 120);
  }
  function close() { d.body.classList.remove('yc-open'); st.open = false; save(); launch.setAttribute('aria-expanded', 'false'); launch.focus(); }
  launch.addEventListener('click', open);
  panel.querySelector('.yc-x').addEventListener('click', close);
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && d.body.classList.contains('yc-open')) close(); });
  d.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href="#chat"], [data-open-chat]'); if (a) { e.preventDefault(); open(); } });

  /* the conversation is emailed to the team when the visitor leaves */
  function end() { if (!st.log.some(function (m) { return m.who === 'me'; })) return; try { navigator.sendBeacon('/api/chat/end', new Blob([JSON.stringify({ sessionId: st.id })], { type: 'application/json' })); } catch (e) {} }
  window.addEventListener('pagehide', function (e) { if (!e.persisted && !sameSiteNav) end(); });
  var sameSiteNav = false;   /* moving to another page of the site is not "leaving" */
  d.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href]'); if (a && a.origin === location.origin) { sameSiteNav = true; setTimeout(function () { sameSiteNav = false; }, 3000); } }, true);

  /* ---------- appear: launcher after a moment, a one-time greeting bubble later ---------- */
  var hint;
  function hideHint() { if (hint) { hint.classList.remove('in'); var h = hint; setTimeout(function () { h.remove(); }, 400); hint = null; } }
  setTimeout(function () { launch.classList.add('in'); }, reduce ? 0 : 900);
  if (st.open) open();
  else if (!st.hinted) setTimeout(function () {
    if (d.body.classList.contains('yc-open') || st.hinted) return;
    st.hinted = true; save();
    hint = d.createElement('div'); hint.className = 'yc-hint';
    hint.innerHTML = 'Questions about connecting your machines? <b>Ask me, I reply instantly.</b><button type="button" aria-label="Dismiss">×</button>';
    hint.addEventListener('click', function (e) { if (e.target.tagName === 'BUTTON') hideHint(); else open(); });
    d.body.appendChild(hint); requestAnimationFrame(function () { hint && hint.classList.add('in'); });
    setTimeout(hideHint, 9000);
  }, 6000);
})();
