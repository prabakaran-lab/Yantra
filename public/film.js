/* Products: the traceability film. Nothing is downloaded until Play is pressed; then a native player (with sound controls) replaces the poster. */
(function () {
  var box = document.querySelector('[data-film]'); if (!box) return;
  var btn = box.querySelector('.film-btn'); if (!btn) return;
  btn.addEventListener('click', function () {
    var v = document.createElement('video');
    v.controls = true; v.autoplay = true; v.playsInline = true; v.preload = 'auto'; v.setAttribute('playsinline', '');
    v.poster = btn.getAttribute('data-poster'); v.src = btn.getAttribute('data-src');
    v.setAttribute('aria-label', 'Part traceability, from start to finish');
    box.classList.add('playing'); box.replaceChild(v, btn);
    var p = v.play(); if (p && p.catch) p.catch(function () {});
    if (window.dataLayer) window.dataLayer.push({ event: 'film_play', film: 'traceability' });
  });
})();
