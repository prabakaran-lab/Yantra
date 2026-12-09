/* Site-wide back-to-top button: a plain round button, bottom-right, shown after you scroll down. */
(function () {
  if (document.querySelector('.snav')) return;
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'snav'; b.setAttribute('aria-label', 'Back to top'); b.title = 'Back to top';
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg>';
  document.body.appendChild(b);
  var smooth = !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  b.addEventListener('click', function () { if (window.lenis && window.lenis.scrollTo) window.lenis.scrollTo(0); else window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' }); });
  var raf = 0;
  function m() { raf = 0; b.classList.toggle('on', window.scrollY > Math.max(500, innerHeight * .8)); }
  addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(m); }, { passive: true }); m();
})();
