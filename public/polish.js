/* Polish layer: magnetic buttons and tilt parallax (mouse only), nothing on touch or when reduced motion is requested. */
(function () {
  'use strict';
  var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fine || reduce) return;

  /* magnetic: the button leans toward the cursor, a few pixels only */
  [].forEach.call(document.querySelectorAll('.btn-primary, .btn-line, .cbn-pill, .yh-cta .ybtn, .dk-book'), function (el) {
    el.classList.add('mag');
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect(), x = (e.clientX - (r.left + r.width / 2)) / r.width, y = (e.clientY - (r.top + r.height / 2)) / r.height;
      el.style.translate = (x * 8).toFixed(1) + 'px ' + (y * 6).toFixed(1) + 'px';
    });
    el.addEventListener('pointerleave', function () { el.style.translate = '0 0'; });
  });

  /* tilt: machine photos turn a little toward the cursor */
  [].forEach.call(document.querySelectorAll('.ms-img'), function (box) {
    box.classList.add('tilt');
    box.addEventListener('pointermove', function (e) {
      var r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      box.style.setProperty('--ty', (x * 12).toFixed(1) + 'deg'); box.style.setProperty('--tx', (-y * 8).toFixed(1) + 'deg');
    });
    box.addEventListener('pointerleave', function () { box.style.setProperty('--ty', '0deg'); box.style.setProperty('--tx', '0deg'); });
  });
})();
