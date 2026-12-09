/* Solution: the video story. Real stock footage (3 clips) with animated overlays; plays by itself on a ~28 s loop while on screen.
   Scenes (cumulative classes s1..s4 on the stage):
   s1 a machine stops: the cutting footage plays, then freezes in grey, a clock shows 2:14 AM and a red "stopped" badge pops up.
   s2 the gateway translates: factory footage behind, the machine's noisy signal goes into the gateway (wifi waves) and one clear message comes out.
   s3 the cloud stores it: a storage card records the stop.
   s4 a person gets it: engineer footage, the phone buzzes, the alert appears, the reply goes back, the machine is back running.
   Click the stage to pause / play, click a step pill to jump. Videos load only when the section is near the viewport.
   Reduced motion or no autoplay: a static poster with a 4-step list is shown. */
(function () {
  var root = document.querySelector('[data-vs]'); if (!root) return;
  var stage = root.querySelector('.vs-stage'), vids = [].slice.call(root.querySelectorAll('.vs-v')), acts = [].slice.call(root.querySelectorAll('.vs-acts button')), ctl = root.querySelector('.vs-ctl');
  var bar = root.querySelector('.vs-bar i'), hexEl = root.querySelector('[data-hex]'), gws = root.querySelector('[data-gws]');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var conn = navigator.connection || {}; if (reduce || conn.saveData) { root.classList.add('fb'); vids[0].src = vids[0].getAttribute('data-src'); return; }
  var DUR = [8200, 6400, 5600, 8400], TOTAL = DUR.reduce(function (a, b) { return a + b; }, 0), HALT_AT = 5200;
  var scene = 0, clock = 0, playing = false, userPaused = false, visible = false, loaded = false, raf = 0, last = 0, halted = false, hexT = 0;

  function load() {
    if (loaded) return; loaded = true;
    vids.forEach(function (v) { v.src = v.getAttribute('data-src'); v.preload = 'auto'; v.load(); });
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { if (e[0].isIntersecting) load(); }, { rootMargin: '700px 0px' }).observe(root); else load();

  function cls(n) { var c = 'vs-stage'; for (var i = 1; i <= n; i++) c += ' s' + i; if (halted && n === 1) c += ' halt'; if (n >= 2) c += ''; stage.className = c; }
  function show(i) { vids.forEach(function (v, k) { v.classList.toggle('on', k === i); }); }
  function safePlay(v, from) { try { if (from != null) v.currentTime = from; var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
  function enter(n) {   // n = 1..4
    scene = n; halted = false; cls(n); acts.forEach(function (b) { var k = +b.getAttribute('data-a'); b.classList.toggle('on', k === n); b.classList.toggle('done', k < n); });
    vids.forEach(function (v) { v.pause(); });
    if (n === 1) { show(0); safePlay(vids[0], 0); }
    if (n === 2) { show(1); safePlay(vids[1], 0); stage.classList.add('halt'); if (gws) gws.textContent = 'Listening\u2026'; }
    if (n === 3) { show(1); safePlay(vids[1]); }
    if (n === 4) { show(2); safePlay(vids[2], 0); }
  }
  function tick(now) {
    raf = requestAnimationFrame(tick); var dt = Math.min(80, now - (last || now)); last = now;
    if (playing) {
      clock += dt; if (clock >= TOTAL + 1500) { clock = 0; enter(1); }
      var t = clock, n = 1; for (var i = 0; i < 4; i++) { if (t < DUR[i]) { n = i + 1; break; } t -= DUR[i]; n = i + 1; }
      if (clock >= TOTAL) { n = 4; t = DUR[3]; }
      if (n !== scene) enter(n);
      if (scene === 1 && !halted && t >= HALT_AT) { halted = true; stage.classList.add('halt'); vids[0].pause(); }
      if (scene === 2) { var clean = t > 3000; stage.classList.toggle('clean', clean); if (gws) gws.textContent = clean ? 'Translated' : 'Translating\u2026'; } else if (scene !== 3) stage.classList.remove('clean'); else stage.classList.add('clean');
      if (scene === 1 || scene === 2) { hexT += dt; if (hexEl && hexT > 90) { hexT = 0; var s = '0x '; for (var h = 0; h < 4; h++) s += (Math.random() * 256 | 0).toString(16).toUpperCase().padStart(2, '0') + ' '; hexEl.textContent = s + '?'; } }
      if (bar) bar.style.width = (Math.min(1, clock / TOTAL) * 100) + '%';
    }
  }
  function setCtl() { if (ctl) { ctl.setAttribute('aria-label', playing ? 'Pause the animation' : 'Play the animation'); } }
  function play(on) {
    playing = on; setCtl();
    if (!on) vids.forEach(function (v) { v.pause(); });
    else { var v = vids[scene === 4 ? 2 : (scene >= 2 ? 1 : 0)]; if (!(scene === 1 && halted)) safePlay(v); }
  }
  stage.addEventListener('click', function (e) { if (e.target.closest('.vs-acts')) return; userPaused = playing; play(!playing); });
  acts.forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); var n = +b.getAttribute('data-a'), c = 0; for (var i = 0; i < n - 1; i++) c += DUR[i]; clock = c + 20; enter(n); userPaused = false; play(true); }); });
  enter(1); clock = 0;
  new IntersectionObserver(function (e) {
    visible = e[0].isIntersecting && !document.hidden;
    if (visible) { load(); if (!raf) { last = 0; raf = requestAnimationFrame(tick); } if (!userPaused && !playing) play(true); }
    else { cancelAnimationFrame(raf); raf = 0; if (playing) { play(false); } }
  }, { threshold: .35 }).observe(stage);
  document.addEventListener('visibilitychange', function () { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; play(false); } else if (visible && !userPaused) { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } play(true); } });
  window.__vs = { set: function (n, t) { userPaused = true; play(false); var c = 0; for (var i = 0; i < n - 1; i++) c += DUR[i]; clock = c + (t || 0); enter(n); halted = (n === 1 && (t || 0) >= HALT_AT); if (halted) stage.classList.add('halt'); if (n === 2) stage.classList.toggle('clean', (t || 0) > 3000); if (n === 3) stage.classList.add('clean'); } };
})();
