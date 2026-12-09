/* Home: the demo video loads only when the visitor presses play (no autoplay on page load). */
(function () {
  var btn = document.querySelector('.vp-btn');
  if (!btn) return;
  btn.addEventListener('click', function () {
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + btn.dataset.vid + '?autoplay=1&rel=0&modestbranding=1';
    f.title = btn.dataset.title;
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    var frame = btn.parentNode;
    frame.innerHTML = '';
    frame.appendChild(f);
  });
})();
