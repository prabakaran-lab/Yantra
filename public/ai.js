/* Yantra24x7 AI page: the proof video. Nothing downloads until the section is near the screen; then it plays muted
   while in view. The chapter list beside it follows the playhead (current lit, finished ticked) and jumps on click.
   Reduced motion: it waits for the play button. */
(function () {
  var box = document.querySelector('[data-ai-video]'); if (!box) return;
  var v = box.querySelector('video'), btn = box.querySelector('.ai-vtog'), bar = box.querySelector('.ai-vprog i');
  var chaps = [].slice.call(document.querySelectorAll('[data-ai-chap] li'));
  var marks = chaps.map(function (li) { return parseFloat(li.getAttribute('data-t')); });
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wanted = !reduce, cur = -1;
  function play() { v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () { box.classList.remove('playing'); }); }
  function show(i) {
    if (i === cur) return; cur = i;
    chaps.forEach(function (li, k) { li.classList.toggle('now', k === i); li.classList.toggle('done', k < i); });
  }
  v.addEventListener('playing', function () { box.classList.add('playing'); btn.setAttribute('aria-label', 'Pause the video'); });
  v.addEventListener('pause', function () { box.classList.remove('playing'); btn.setAttribute('aria-label', 'Play the video'); });
  v.addEventListener('timeupdate', function () {
    var t = v.currentTime, d = v.duration || 33, i = 0;
    for (var k = 0; k < marks.length; k++) if (t >= marks[k]) i = k;
    show(i);
    if (bar) bar.style.transform = 'scaleX(' + Math.min(1, t / d).toFixed(4) + ')';
  });
  btn.addEventListener('click', function () {
    if (v.paused) { wanted = true; play(); if (window.dataLayer) window.dataLayer.push({ event: 'film_play', film: 'yantra24x7-ai' }); }
    else { wanted = false; v.pause(); }
  });
  chaps.forEach(function (li, k) {
    li.querySelector('button').addEventListener('click', function () {
      wanted = true; var go = function () { v.currentTime = marks[k] + 0.05; play(); };
      if (v.readyState >= 1) go(); else { v.preload = 'auto'; v.addEventListener('loadedmetadata', go, { once: true }); v.load(); }
      show(k);
    });
  });
  show(0);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { if (wanted) play(); } else if (!v.paused) v.pause();
    }, { threshold: 0.4 }).observe(box);
  }
})();

/* Hero story, in four beats that the strip at the top of the card names:
   WATCH   every machine runs, data flows into the AI core
   NOTICE  one machine stops: its line goes amber, an alert pulse travels to the core, an alert toast pops out
   ANSWER  the question is typed and sent, the core thinks, the answer and the data behind it arrive
   FIXED   the machine runs again and gets a green tick
   Three examples loop. Pauses off screen and in a hidden tab. Reduced motion keeps the static first scene. */
(function () {
  var st = document.querySelector('[data-ai-stage]'); if (!st) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var ais = st.querySelector('.ais'), thread = st.querySelector('[data-ai-thread]'), typed = st.querySelector('[data-ai-typed]');
  var svg = st.querySelector('.ais-flow'), toast = st.querySelector('.ais-toast span');
  var steps = [].slice.call(st.querySelectorAll('.ais-steps li'));
  var PLACE = 'Ask about any machine…', ORDER = ['watch', 'notice', 'answer', 'fixed'];
  var SCENES = [
    { m: 2, st: 'Idle', n: 'Machine 2 stopped.', f: 'Machine 2 is running again', to: 'Alert sent to supervisor', q: 'Why did machine 2 stop?',
      a: '<b>Machine 2 has been idle for 18 minutes.</b> The loader ran out of material.',
      d: ['Check first: material bin', 'Idle since 10:42', 'Alert: supervisor'] },
    { m: 3, st: 'Slow −22%', n: 'Die cast 3 slowed down.', f: 'Die cast 3 is back to normal speed', to: 'Alert sent to maintenance', q: 'Why is die cast 3 running slow?',
      a: '<b>Die cast 3 is running 22% slower than normal.</b> The shot speed was lowered at 09:15.',
      d: ['Check first: speed setting', 'Slow since 09:15', 'Alert: maintenance'] },
    { m: 4, st: 'Stopped', n: 'Press 4 stopped.', f: 'Press 4 is running again', to: 'Alert sent to operator', q: 'What should I check on press 4?',
      a: '<b>Press 4 stopped on a safety-door alarm.</b> The door sensor tripped 3 times this shift.',
      d: ['Check first: door sensor', 'Alarm at 11:05', 'Alert: operator'] }
  ];
  var running = false, onScreen = true, token = 0;
  function sleep(ms, t) { return new Promise(function (r, x) { setTimeout(function () { (t === token && running) ? r() : x('stop'); }, ms); }); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function say(kind, text) { var e = el('p', 'ais-sys pop ' + kind, '<i></i>' + text); thread.appendChild(e); return e; }
  function q(sel) { return st.querySelectorAll(sel); }
  function step(name) {
    ais.setAttribute('data-step', name); var k = ORDER.indexOf(name);
    steps.forEach(function (li, i) { li.classList.toggle('now', i === k); li.classList.toggle('past', i < k); });
  }
  function machine(m, state, label) {           // state: '' | 'idle' | 'ok'
    [].forEach.call(q('.ais-machines li[data-m="' + m + '"]'), function (li) {
      li.classList.toggle('idle', state === 'idle'); li.classList.toggle('ok', state === 'ok');
      li.querySelector('.ais-st').textContent = label;
    });
    [].forEach.call(q('.ais-line[data-m="' + m + '"], .ais-pk[data-m="' + m + '"]'), function (n) { n.classList.toggle('idle', state === 'idle'); });
  }
  function reset() {
    for (var m = 1; m <= 4; m++) machine(m, '', 'Running');
    ais.classList.remove('toast', 'thinking'); typed.textContent = PLACE; typed.classList.remove('typing');
  }
  function alertPulse(m) {                      // one amber pulse rides the stopped machine's line into the core
    var NS = 'http://www.w3.org/2000/svg', c = document.createElementNS(NS, 'circle'), a = document.createElementNS(NS, 'animateMotion'), mp = document.createElementNS(NS, 'mpath');
    c.setAttribute('r', '6'); c.setAttribute('class', 'ais-alert');
    a.setAttribute('dur', '.9s'); a.setAttribute('fill', 'freeze'); a.setAttribute('begin', 'indefinite');
    mp.setAttribute('href', '#aisP' + m); a.appendChild(mp); c.appendChild(a); svg.appendChild(c);
    try { a.beginElement(); } catch (e) {}
    setTimeout(function () { c.remove(); }, 1000);
  }
  async function scene(s, t) {
    thread.classList.add('out'); await sleep(350, t);
    thread.innerHTML = ''; thread.classList.remove('out');
    reset(); step('watch'); var sys = say('ok', 'All 4 machines running'); await sleep(1900, t);
    step('notice'); machine(s.m, 'idle', s.st); await sleep(450, t);
    alertPulse(s.m); await sleep(800, t);
    toast.textContent = s.to; ais.classList.add('toast'); sys.remove(); sys = say('warn', s.n + ' ' + s.to + '.'); await sleep(1700, t);
    step('answer'); typed.textContent = ''; typed.classList.add('typing');
    for (var i = 0; i < s.q.length; i++) { typed.textContent += s.q[i]; await sleep(30 + Math.random() * 26, t); }
    await sleep(300, t); typed.classList.remove('typing'); typed.textContent = PLACE;
    sys.remove(); thread.appendChild(el('div', 'ai-msg ai-q pop', '<span>' + s.q + '</span>'));
    ais.classList.add('thinking'); await sleep(250, t);
    var dots = el('div', 'ai-msg ai-dots pop', '<i></i><i></i><i></i>'); thread.appendChild(dots);
    await sleep(1000, t); dots.remove(); ais.classList.remove('thinking');
    var a = el('div', 'ai-msg ai-a pop'); thread.appendChild(a); var p = el('p'); a.appendChild(p);
    var words = s.a.split(/(\s+)/), out = '';     // word by word, keeping the <b> markup closed
    for (var w = 0; w < words.length; w++) { out += words[w]; if (/\S/.test(words[w])) { p.innerHTML = out + (out.split('<b>').length > out.split('</b>').length ? '</b>' : ''); await sleep(50, t); } }
    p.innerHTML = s.a; await sleep(250, t);
    var ul = el('ul', 'ai-data'); a.appendChild(ul);
    for (var k = 0; k < s.d.length; k++) { ul.appendChild(el('li', 'pop' + (k ? '' : ' chk'), '<i></i>' + s.d[k])); await sleep(200, t); }
    await sleep(2300, t);
    step('fixed'); ais.classList.remove('toast'); machine(s.m, 'ok', 'Running again');
    var oldQ = thread.querySelector('.ai-q'); if (oldQ) oldQ.classList.add('gone');   // the question folds away to make room
    say('ok', s.f);
    await sleep(2800, t);
  }
  async function loop() {
    var t = token, n = 0;
    try { await sleep(2200, t); for (;;) { await scene(SCENES[n], t); n = (n + 1) % SCENES.length; } } catch (e) { /* stopped */ }
  }
  function start() { if (running || !onScreen || document.hidden) return; running = true; token++; loop(); }
  function stop() { running = false; token++; typed.classList.remove('typing'); typed.textContent = PLACE; ais.classList.remove('thinking'); }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { onScreen = es[0].isIntersecting; onScreen ? start() : stop(); }, { threshold: 0.25 }).observe(st);
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  step('answer'); start();
})();

/* Scroll moments: elements marked data-ai-go get .go once they are well into view (the steps line draws, numbers pop). */
(function () {
  var els = document.querySelectorAll('[data-ai-go]'); if (!els.length) return;
  if (!('IntersectionObserver' in window)) { [].forEach.call(els, function (e) { e.classList.add('go'); }); return; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('go'); io.unobserve(e.target); } }); }, { threshold: 0, rootMargin: '0px 0px -25% 0px' });
  [].forEach.call(els, function (e) { io.observe(e); });
})();

/* Why section story player: one problem at a time. Advances by itself while on screen (the active tab's bar fills),
   pauses on hover or focus, and a click or arrow key picks a story. Reduced motion: no auto-advance. */
(function () {
  var root = document.querySelector('[data-ai-story]'); if (!root) return;
  var tabs = [].slice.call(root.querySelectorAll('.ai-tab')), scenes = [].slice.call(root.querySelectorAll('.ai-scene'));
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DUR = 8000, cur = 0, timer = 0, inView = false, hold = false;
  root.style.setProperty('--dur', DUR + 'ms');
  function show(i, focus) {
    cur = (i + tabs.length) % tabs.length;
    tabs.forEach(function (t, k) { var on = k === cur; t.classList.toggle('on', on); t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    scenes.forEach(function (s, k) { var on = k === cur; if (on) { s.hidden = false; void s.offsetWidth; } s.classList.toggle('on', on); if (!on) s.hidden = true; });
    var bar = tabs[cur].querySelector('.ai-tab-bar i'); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
    if (focus) tabs[cur].focus();
    plan();
  }
  function plan() {
    clearTimeout(timer);
    var run = !reduce && inView && !hold;
    root.classList.toggle('auto', !reduce); root.classList.toggle('hold', !run);
    if (run) timer = setTimeout(function () { show(cur + 1); }, DUR);
  }
  tabs.forEach(function (t, k) {
    t.addEventListener('click', function () { show(k); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1, true); }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1, true); }
    });
  });
  root.addEventListener('pointerenter', function () { hold = true; plan(); });
  root.addEventListener('pointerleave', function () {   // resume: restart this story's bar, without replaying the scene
    hold = false; var bar = tabs[cur].querySelector('.ai-tab-bar i'); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; plan();
  });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
    var was = inView; inView = es[0].isIntersecting;
    if (inView && !was) show(cur); else plan();
  }, { threshold: 0, rootMargin: '0px 0px -30% 0px' }).observe(root);
  scenes.forEach(function (s, k) { if (k) { s.hidden = true; s.classList.remove('on'); } });
  scenes[0].classList.remove('on'); plan();
})();

/* How it works: the four steps play in turn. The track's dot travels to the active step, its card lifts and its
   graphic plays. Hover or focus a step to play it. Pauses off screen. Reduced motion: all steps shown, no cycling. */
(function () {
  var root = document.querySelector('[data-ai-hw]'); if (!root) return;
  var steps = [].slice.call(root.querySelectorAll('.ai-hw-s'));
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cur = 0, timer = 0, inView = false, hold = false, STEP = 3600;
  function show(i) {
    cur = (i + steps.length) % steps.length;
    steps.forEach(function (s, k) { s.classList.toggle('on', k === cur); });
    root.style.setProperty('--p', (cur / (steps.length - 1)).toFixed(4));
    plan();
  }
  function plan() { clearTimeout(timer); if (!reduce && inView && !hold) timer = setTimeout(function () { show(cur + 1); }, STEP); }
  steps.forEach(function (s, k) {
    s.addEventListener('pointerenter', function () { hold = true; show(k); });
    s.addEventListener('pointerleave', function () { hold = false; plan(); });
    s.addEventListener('click', function () { show(k); });
  });
  if (reduce) { steps.forEach(function (s) { s.classList.add('on'); }); root.style.setProperty('--p', 1); return; }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
    var was = inView; inView = es[0].isIntersecting; if (inView && !was) show(0); else plan();
  }, { threshold: 0, rootMargin: '0px 0px -30% 0px' }).observe(root);
  show(0);
})();

/* "Answer questions" tile: types the two example questions in turn and shows each answer. Pauses off screen. */
(function () {
  var box = document.querySelector('[data-ai-qa]'); if (!box) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var typed = document.querySelector('[data-ai-qa-typed]'), q = box.querySelector('.cb-q'), a = box.querySelector('.cb-a');
  var PLACE = typed.textContent;
  var QA = [
    ['Which machine lost the most time today?', '<b>Machine 2: 72 minutes.</b> Most of it waiting for setup.'],
    ['How many good parts did line 2 make this week?', '<b>4,860 good parts,</b> 6% more than last week.']
  ];
  var n = 0, run = false, token = 0, onScreen = false;
  function sleep(ms, t) { return new Promise(function (r, x) { setTimeout(function () { (t === token && run) ? r() : x(0); }, ms); }); }
  async function loop() {
    var t = token;
    try {
      for (;;) {
        await sleep(3200, t);
        n = (n + 1) % QA.length;
        box.classList.add('out'); await sleep(350, t);
        q.style.visibility = 'hidden'; a.style.visibility = 'hidden'; box.classList.remove('out');
        typed.textContent = ''; typed.classList.add('typing');
        for (var i = 0; i < QA[n][0].length; i++) { typed.textContent += QA[n][0][i]; await sleep(32, t); }
        await sleep(250, t); typed.classList.remove('typing'); typed.textContent = PLACE;
        q.textContent = QA[n][0]; q.style.visibility = ''; q.classList.remove('pop'); void q.offsetWidth; q.classList.add('pop');
        await sleep(900, t);
        a.innerHTML = QA[n][1]; a.style.visibility = ''; a.classList.remove('pop'); void a.offsetWidth; a.classList.add('pop');
      }
    } catch (e) {}
  }
  function start() { if (run || !onScreen || document.hidden) return; run = true; token++; loop(); }
  function stop() { run = false; token++; typed.classList.remove('typing'); typed.textContent = PLACE; q.style.visibility = ''; a.style.visibility = ''; }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { onScreen = es[0].isIntersecting; onScreen ? start() : stop(); }, { threshold: 0.2 }).observe(box);
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
})();

/* Who section, "one day at the plant": the clock pin walks to each moment; the core pulses; a beam and a flying
   message travel to one person; their card lights and the message lands, marked Delivered. Then the next moment.
   Loops while on screen. Without JS or with reduced motion every message is simply shown. */
(function () {
  var root = document.querySelector('[data-ai-day]'); if (!root) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var cards = [].slice.call(root.querySelectorAll('.ai-pc')), beams = [].slice.call(root.querySelectorAll('.ai-beams line'));
  var flies = [].slice.call(root.querySelectorAll('.ai-fly')), ticks = [].slice.call(root.querySelectorAll('.ai-day-bar i'));
  var time = root.querySelector('[data-ai-time]');
  var MOMENTS = [{ k: 0, x: 27, t: '10:42' }, { k: 1, x: 31, t: '11:05' }, { k: 2, x: 60, t: '14:00' }, { k: 3, x: 100, t: '18:00' }];
  var run = false, token = 0, onScreen = false;
  function sleep(ms, t) { return new Promise(function (r, x) { setTimeout(function () { (t === token && run) ? r() : x(0); }, ms); }); }
  function by(list, k) { return list.filter(function (n) { return +n.getAttribute('data-k') === k; })[0]; }
  function reset() {
    cards.forEach(function (c) { c.classList.remove('got', 'on'); });
    beams.forEach(function (b) { b.classList.remove('on'); });
    ticks.forEach(function (i) { i.classList.remove('done'); });
    root.style.setProperty('--pin', '0%'); time.textContent = '08:00';
  }
  async function day(t) {
    reset(); await sleep(1200, t);
    for (var i = 0; i < MOMENTS.length; i++) {
      var m = MOMENTS[i], card = by(cards, m.k), beam = by(beams, m.k), fly = by(flies, m.k);
      root.style.setProperty('--pin', m.x + '%'); time.textContent = m.t; await sleep(1000, t);
      by(ticks, m.k).classList.add('done');
      root.classList.remove('send'); void root.offsetWidth; root.classList.add('send');
      beam.classList.add('on'); fly.classList.remove('go'); void fly.offsetWidth; fly.classList.add('go');
      await sleep(800, t);
      card.classList.add('on', 'got');
      await sleep(2200, t);
      card.classList.remove('on'); beam.classList.remove('on');
    }
    time.textContent = 'All day'; await sleep(2600, t);
  }
  async function loop() { var t = token; try { for (;;) await day(t); } catch (e) {} }
  function start() { if (run || !onScreen || document.hidden) return; run = true; token++; root.classList.add('run'); loop(); }
  function stop() { run = false; token++; }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { onScreen = es[0].isIntersecting; onScreen ? start() : stop(); }, { threshold: 0, rootMargin: '0px 0px -25% 0px' }).observe(root);
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
})();

/* Old machines: when the network comes into view the six machines connect one after another (line lights, status turns
   to Connected, data starts flowing into the gateway) and the counter climbs to 6. Runs once; reduced motion shows the end state. */
(function () {
  var net = document.querySelector('[data-ai-net]'); if (!net) return;
  var tiles = [].slice.call(net.querySelectorAll('.ai-mt')), lines = [].slice.call(net.querySelectorAll('.ai-net-lines line'));
  var pks = [].slice.call(net.querySelectorAll('.ai-net-pk')), count = document.querySelector('[data-ai-count]');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function set(i, on) {
    tiles[i].classList.toggle('on', on); lines[i].classList.toggle('on', on); pks[i].classList.toggle('on', on);
    tiles[i].querySelector('em').textContent = on ? 'Connected' : 'Connecting\u2026';
  }
  if (reduce || !('IntersectionObserver' in window)) { tiles.forEach(function (t, i) { set(i, true); }); return; }
  tiles.forEach(function (t, i) { set(i, false); }); if (count) count.textContent = '0';
  var io = new IntersectionObserver(function (es) {
    if (!es[0].isIntersecting) return; io.disconnect();
    tiles.forEach(function (t, i) {
      setTimeout(function () {
        set(i, true); t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop');
        if (count) count.textContent = String(i + 1);
      }, 500 + i * 650);
    });
  }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });
  io.observe(net);
})();

/* FAQ: one answer open at a time, opening and closing smoothly. The <details> stay open in the DOM so the answer can
   animate; .is-open drives what is shown. Without JS the native <details> behaviour applies. */
(function () {
  var list = document.querySelector('[data-ai-faq]'); if (!list) return;
  var items = [].slice.call(list.querySelectorAll('.faq-i'));
  function set(d, on) { d.classList.toggle('is-open', on); d.querySelector('summary').setAttribute('aria-expanded', String(on)); d.querySelector('.faq-a').setAttribute('aria-hidden', String(!on)); }
  items.forEach(function (d, i) {
    var first = d.hasAttribute('open'); d.open = true; set(d, first);
    d.querySelector('summary').addEventListener('click', function (e) {
      e.preventDefault();
      var on = !d.classList.contains('is-open');
      items.forEach(function (o) { if (o !== d) set(o, false); });
      set(d, on);
    });
  });
})();

/* FAQ chat: picking a question makes it the active exchange (desktop: it plays in the chat window; phone: it opens
   under the question). Arrow keys move between questions. */
(function () {
  var root = document.querySelector('[data-ai-fq]'); if (!root) return;
  var items = [].slice.call(root.querySelectorAll('.fq-item')), btns = items.map(function (it) { return it.querySelector('.fq-q'); });
  function pick(i, focus) {
    items.forEach(function (it, k) {
      var on = k === i;
      if (on) { it.classList.remove('on'); void it.offsetWidth; }   /* restart the exchange animation */
      it.classList.toggle('on', on); btns[k].setAttribute('aria-expanded', String(on));
    });
    if (focus) btns[i].focus();
  }
  btns.forEach(function (b, i) {
    b.addEventListener('click', function () {
      var mobile = window.matchMedia('(max-width: 1080px)').matches;
      if (mobile && items[i].classList.contains('on')) { items[i].classList.remove('on'); b.setAttribute('aria-expanded', 'false'); return; }
      pick(i);
    });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); pick(Math.min(i + 1, btns.length - 1), true); }
      if (e.key === 'ArrowUp') { e.preventDefault(); pick(Math.max(i - 1, 0), true); }
    });
  });
})();
