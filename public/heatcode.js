/* Products: Heat Code Station story. The film loads only when the section comes into view, plays muted on a loop,
   and the chapter cards and caption follow the playhead. With reduced motion it waits for the play button. */
(function () {
  var box = document.querySelector('[data-hc]'); if (!box) return;
  var steps = [].slice.call(document.querySelectorAll('[data-hc-step]'));
  var sr = box.querySelector('.hc-sr'); // captions are burned into the film; this repeats them for screen readers
  var tog = box.querySelector('.hc-tog');
  var marks = steps.map(function (li) { return parseFloat(li.getAttribute('data-hc-step')); });
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var v = null, cur = -1, wanted = !reduce, inView = false;

  function load() {
    if (v) return v;
    v = document.createElement('video');
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
    v.src = box.getAttribute('data-src');
    box.insertBefore(v, box.firstChild);
    v.addEventListener('playing', function () { box.classList.add('on'); box.classList.remove('paused'); tog.setAttribute('aria-label', 'Pause the film'); });
    v.addEventListener('pause', function () { box.classList.add('paused'); tog.setAttribute('aria-label', 'Play the film'); });
    v.addEventListener('timeupdate', tick);
    return v;
  }
  function play() { var p = load().play(); if (p && p.catch) p.catch(function () { box.classList.add('paused'); }); }
  function pause() { if (v) v.pause(); }

  function show(i) {
    if (i === cur) return; cur = i;
    steps.forEach(function (li, k) { li.classList.toggle('on', k === i); li.classList.toggle('done', k < i); if (k !== i) li.style.setProperty('--p', k < i ? 1 : 0); });
    if (sr) sr.textContent = steps[i].getAttribute('data-say');
  }
  function tick() {
    var t = v.currentTime, d = v.duration || 33, i = 0;
    if (t >= d - 3.8) { // closing results card: every step is ticked
      if (cur !== -2) { cur = -2; steps.forEach(function (li) { li.classList.remove('on'); li.classList.add('done'); li.style.setProperty('--p', 1); }); }
      return;
    }
    for (var k = 0; k < marks.length; k++) if (t >= marks[k]) i = k;
    show(i);
    var end = i + 1 < marks.length ? marks[i + 1] : d;
    steps[i].style.setProperty('--p', Math.min(1, (t - marks[i]) / (end - marks[i])).toFixed(3));
  }

  steps.forEach(function (li, k) {
    li.querySelector('button').addEventListener('click', function () {
      load(); wanted = true;
      var go = function () { v.currentTime = marks[k] + 0.05; play(); };
      if (v.readyState >= 1) go(); else v.addEventListener('loadedmetadata', go, { once: true });
      show(k);
      if (window.dataLayer) window.dataLayer.push({ event: 'heatcode_chapter', chapter: k + 1 });
    });
  });
  tog.addEventListener('click', function () {
    if (!v || v.paused) { wanted = true; play(); if (window.dataLayer) window.dataLayer.push({ event: 'film_play', film: 'heat-code' }); }
    else { wanted = false; pause(); }
  });

  if (reduce) box.classList.add('paused');
  show(0);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      inView = es[0].isIntersecting;
      if (inView && wanted) play(); else if (!inView) pause();
    }, { threshold: 0.35 }).observe(box);
  } else if (wanted) play();
})();
