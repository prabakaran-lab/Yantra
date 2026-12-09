/* Home: "Your whole floor". A pre-rendered loop of a sample plant (12 machines: lights change, one stops, the alert goes out, it is back to running).
   The video loads only near the viewport and plays only while it is on screen. The numbers on the left follow the video clock (one entry per second). */
(function () {
  'use strict';
  var box = document.getElementById('pltVid'); if (!box) return;
  var v = box.querySelector('video'), card = document.getElementById('pltCard');
  var K = { run: document.getElementById('kRun'), idle: document.getElementById('kIdle'), stop: document.getElementById('kStop'), oee: document.getElementById('kOee') };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, conn = navigator.connection || {};
  var TL = null, last = -1, timer = 0, loaded = false, tlP = null;
  function show(i) {
    if (!TL || !TL.length) return; i = ((i % TL.length) + TL.length) % TL.length; if (i === last) return; last = i; var e = TL[i];
    K.run.textContent = e.run; K.idle.textContent = e.idle; K.stop.textContent = e.stop; K.oee.textContent = e.oee; card.innerHTML = e.card;
  }
  function loadTL() { if (!tlP) tlP = fetch(v.getAttribute('data-tl')).then(function (r) { return r.json(); }).then(function (j) { TL = j; return j; }).catch(function () {}); return tlP; }
  function tick() { if (!v.paused) show(Math.floor(v.currentTime)); }
  function setSrc() {
    if (loaded) return; loaded = true;
    var canWebm = v.canPlayType && v.canPlayType('video/webm; codecs="vp9"');
    v.src = canWebm ? v.getAttribute('data-webm') : v.getAttribute('data-mp4'); v.preload = 'auto'; v.load();
  }
  function play() { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  loadTL().then(function () { show(reduce || conn.saveData ? 2 : 0); });
  if (reduce || conn.saveData) { return; }          // poster + a still reading, no motion
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      var on = es[0].isIntersecting;
      if (on) { setSrc(); play(); if (!timer) timer = setInterval(tick, 250); }
      else { v.pause(); clearInterval(timer); timer = 0; }
    }, { threshold: .2, rootMargin: '200px 0px' }).observe(box);
  } else { setSrc(); play(); timer = setInterval(tick, 250); }
  document.addEventListener('visibilitychange', function () { if (document.hidden) v.pause(); });
})();
