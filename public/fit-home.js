/* Homepage "Will it work on your machines?" as a short video-style story.
   Four stories play in turn (6 s each, like social-media stories): the machine switches on, the signal runs to the
   gateway, then to the phone, and the phone shows it live. Tap a story to jump to it; hover, focus or the pause
   button stops it; it only plays while on screen. Reduced motion: no autoplay, each story shows its final frame. */
(function () {
  'use strict';
  var root = document.querySelector('.hfs'); if (!root) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DUR = 6000;
  var STORIES = [
    { img: '/img/scene/cnc.webp', w: 360, h: 277, name: 'CNC · FANUC', via: 'FANUC data link', ph: 'CNC 01', k1: 'Parts today', v1: '248', k2: 'Stops', v2: '2',
      ans: '<b>Yes.</b> Yantra24x7 is a FANUC Integrator and reads FANUC controls through FANUC’s own data link: live status, output, stops, part and tool records.' },
    { img: '/img/scene/injection-molding.webp', w: 420, h: 182, name: 'Injection molding · other brand', via: 'MTConnect · OPC-UA · Modbus', ph: 'IMM 02', k1: 'Parts today', v1: '312', k2: 'OEE', v2: '71%',
      ans: '<b>Very likely.</b> Most modern controls share data through a common standard such as MTConnect, OPC-UA or Modbus. If yours doesn’t, the simple-signal method still works.' },
    { img: '/img/solution/legacy.webp', w: 500, h: 500, photo: true, name: 'Old lathe · no network port', via: 'Clip-on current sensor', ph: 'Lathe 07', k1: 'Cycles today', v1: '186', k2: 'Idle', v2: '22 min',
      ans: '<b>Yes.</b> A small box reads simple on/off signals or a clip-on current sensor. The machine shows running, idle or stopped and its cycle count, on the same screen as new ones.' },
    { img: '/img/scene/rotomolding.webp', w: 300, h: 226, name: 'Rotomolding oven', via: 'RotoSight + PiatIQ', ph: 'Arm 2', k1: 'Cycle', v1: 'Heating', k2: 'Mold air', v2: 'Live',
      ans: '<b>Yes.</b> RotoSight shows every arm and every cycle, and PiatIQ logs the air temperature inside the mold, so you know when to stop heating.' }
  ];
  var $ = function (s) { return root.querySelector(s); };
  var tabs = [].slice.call(root.querySelectorAll('.hfs-tab')), stage = $('.hfs-stage'), m = $('.hfs-m'), img = $('.hfs-mimg'),
      ans = $('.hfs-ans'), pp = $('.hfs-pp');
  var cur = 0, timers = [], next = 0, startAt = 0, left = DUR, onScreen = false, userPaused = false, hovered = false;
  root.style.setProperty('--dur', DUR + 'ms');

  function stages(n) { ['s1', 's2', 's3', 's4'].forEach(function (c, i) { root.classList.toggle(c, i < n); }); }
  function clear() { timers.forEach(clearTimeout); timers = []; clearTimeout(next); }
  function fill(i) {
    var s = STORIES[i];
    img.src = s.img; img.width = s.w; img.height = s.h;
    m.classList.toggle('photo', !!s.photo);
    $('.hfs-mname').textContent = s.name; $('.hfs-via').textContent = s.via; $('.hfs-ph-name').textContent = s.ph;
    $('.hfs-k1').textContent = s.k1; $('.hfs-v1').textContent = s.v1; $('.hfs-k2').textContent = s.k2; $('.hfs-v2').textContent = s.v2;
    ans.classList.add('swap');
    setTimeout(function () { ans.innerHTML = s.ans; ans.classList.remove('swap'); }, reduce ? 0 : 180);
    stage.setAttribute('aria-labelledby', tabs[i].id);
  }
  function show(i, fromUser) {
    clear(); cur = i;
    tabs.forEach(function (t, k) {
      t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1;
      t.classList.toggle('done', k < i);
      var bar = t.querySelector('.hfs-bar i'); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
    });
    fill(i);
    if (reduce) { stages(4); root.classList.add('still'); return; }
    stages(0);
    /* the story beats: machine on, signal to gateway, signal to phone, phone live */
    [300, 1100, 1900, 2700].forEach(function (t, k) { timers.push(setTimeout(function () { stages(k + 1); }, t)); });
    left = DUR; startAt = Date.now();
    if (fromUser && !playing()) { root.classList.add('paused'); return; }
    schedule();
  }
  function playing() { return onScreen && !userPaused && !hovered; }
  function schedule() { clearTimeout(next); if (!playing()) return; startAt = Date.now(); next = setTimeout(function () { show((cur + 1) % STORIES.length); }, left); }
  function pause() { if (root.classList.contains('paused')) return; clearTimeout(next); left = Math.max(400, left - (Date.now() - startAt)); root.classList.add('paused'); }
  function resume() { if (!playing() || reduce) return; root.classList.remove('paused'); schedule(); }

  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { show(i, true); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
      e.preventDefault(); var j = (i + d + tabs.length) % tabs.length; tabs[j].focus(); show(j, true);
    });
  });
  root.addEventListener('pointerenter', function () { hovered = true; pause(); });
  root.addEventListener('pointerleave', function () { hovered = false; resume(); });
  root.addEventListener('focusin', function () { hovered = true; pause(); });
  root.addEventListener('focusout', function (e) { if (!root.contains(e.relatedTarget)) { hovered = false; resume(); } });
  pp.addEventListener('click', function () {
    userPaused = !userPaused;
    pp.textContent = userPaused ? '▶' : '❚❚'; pp.setAttribute('aria-label', userPaused ? 'Play the story' : 'Pause the story');
    if (userPaused) pause(); else { hovered = false; resume(); }
  });
  if (reduce) { pp.hidden = true; show(0); return; }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
    onScreen = es[0].isIntersecting;
    if (onScreen) { if (!root.dataset.started) { root.dataset.started = '1'; show(0); } else resume(); } else pause();
  }, { threshold: 0.35 }).observe(root);
  else { onScreen = true; show(0); }
  document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); else resume(); });
})();
