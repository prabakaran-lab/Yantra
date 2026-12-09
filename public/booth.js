/* Scroll-triggered reveals for the booth story: adds .in when an element enters view. */
(function () {
  var sections = document.querySelectorAll('[data-scope]');
  if (!sections.length) return;
  var section = document;

  // split the heading into words so they can rise in one by one
  [].forEach.call(section.querySelectorAll('[data-words]'), function (h) {
    var words = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', h.textContent.trim());
    h.innerHTML = words.map(function (w, i) {
      return '<span class="w" aria-hidden="true" style="--i:' + i + '">' + w + '</span>';
    }).join(' ');
  });

  var targets = document.querySelectorAll('[data-scope] [data-reveal], [data-scope] .words, [data-scope] .bjoin, [data-scope] .bchap, [data-scope] .anim');
  if (!('IntersectionObserver' in window)) {
    [].forEach.call(targets, function (t) { t.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.05, rootMargin: '0px 0px -8% 0px' });
  [].forEach.call(targets, function (t) { io.observe(t); });
})();
