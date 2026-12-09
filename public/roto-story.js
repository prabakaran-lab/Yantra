/* Rotomolding ROI page: starts the over-baking story (CSS animation) when it is on screen and pauses it when it is not. */
(function () {
  var s = document.querySelector('.ob'); if (!s) return;
  if (!('IntersectionObserver' in window)) { s.classList.add('play'); return; }
  new IntersectionObserver(function (es) { es.forEach(function (e) { s.classList.toggle('play', e.isIntersecting); }); }, { threshold: 0.25 }).observe(s.querySelector('.ob-card'));
})();
