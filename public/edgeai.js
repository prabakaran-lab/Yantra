/* Yantra24x7 AI page, section 3: the Edge AI hero visual.
   Fades the scene in on scroll, then loops the chat while it is on screen: question, typing, answer + alert.
   Reduced motion: everything is shown at once. */
(function () {
  var root = document.querySelector('[data-eh]'); if (!root) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var svg = root.querySelector('.eh-lines'), STEPS = [[1, 900], [2, 1600], [3, 6500], [0, 900]], k = 0, t = 0, on = false;
  function tick() { clearTimeout(t); if (!on) return; var s = STEPS[k]; root.setAttribute('data-c', s[0]); k = (k + 1) % STEPS.length; t = setTimeout(tick, s[1]); }
  if (reduce) { root.classList.add('in'); root.setAttribute('data-c', 3); return; }
  root.setAttribute('data-c', 0);
  if (!('IntersectionObserver' in window)) { root.classList.add('in'); on = true; tick(); return; }
  new IntersectionObserver(function (es) {
    on = es[0].isIntersecting;
    if (on) { root.classList.add('in'); t = setTimeout(tick, 1400); } else clearTimeout(t);
    if (svg.pauseAnimations) on ? svg.unpauseAnimations() : svg.pauseAnimations();
    document.documentElement.classList.toggle('ea-calm', on);
  }, { threshold: 0.3 }).observe(root);
})();
