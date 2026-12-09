/* Products + Privacy: highlight the chip / table-of-contents entry for the section being read. */
(function () {
  var links = [].slice.call(document.querySelectorAll('[data-spy]'));
  if (!links.length || !('IntersectionObserver' in window)) return;
  var map = {};
  links.forEach(function (a) { map[a.dataset.spy] = a; });
  var current = null;
  function mark(id) {
    if (current === id) return;
    current = id;
    links.forEach(function (a) { a.classList.toggle('on', a.dataset.spy === id); });
    var a = map[id], box = a && a.parentNode;
    // keep the active chip visible in the horizontally scrolling product bar
    if (a && box && box.classList && box.classList.contains('pr-chips-in')) {
      box.scrollTo({ left: a.offsetLeft - box.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' });
    }
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) mark(e.target.id); });
  }, { rootMargin: '-35% 0px -55% 0px' });
  Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
})();

/* laptop screens: the app UIs are drawn on a 1000px wide canvas, scale it to whatever the screen is */
(function () {
  var screens = [].slice.call(document.querySelectorAll('.lap-scr'));
  if (!screens.length) return;
  function fit(el) { el.style.setProperty('--s', (el.clientWidth / 1000).toFixed(4)); }
  screens.forEach(fit);
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(function (es) { es.forEach(function (e) { fit(e.target); }); });
    screens.forEach(function (el) { ro.observe(el); });
  } else {
    window.addEventListener('resize', function () { screens.forEach(fit); });
  }
})();
