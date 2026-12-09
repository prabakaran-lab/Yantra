/* Gallery: photo parallax, lightbox with a grow-from-thumbnail open, count-up stats, click-to-play films. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* ---------- count-up stats ---------- */
  var counters = $$('[data-count]');
  function runCount(el) {
    var to = +el.dataset.count;
    if (reduce) { el.textContent = to; return; }
    var t0 = performance.now();
    (function step(t) {
      var p = Math.min(1, (t - t0) / 1200), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e);
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { runCount(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { cio.observe(c); });
  } else counters.forEach(runCount);

  /* ---------- parallax: shift each photo inside its frame (transform only) ---------- */
  var imgs = $$('.gimg'), ticking = false;
  function par() {
    ticking = false;
    var vh = window.innerHeight;
    imgs.forEach(function (im) {
      var r = im.parentNode.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var p = ((r.top + r.height / 2) - vh / 2) / vh; // -1..1 around the centre
      im.style.setProperty('--py', (p * -26).toFixed(1) + 'px');
    });
  }
  if (!reduce) {
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(par); } }, { passive: true });
    window.addEventListener('resize', par);
    par();
  }

  /* ---------- lightbox ---------- */
  var lb = document.getElementById('lb');
  /* the photos currently on screen (an event filter or a collapsed set hides some), in page order */
  var btns = [];
  function refresh() { btns = $$('.gi-btn').filter(function (b) { return b.offsetParent !== null; }).sort(function (a, b) { return +a.dataset.i - +b.dataset.i; }); }
  refresh();
  var img = lb.querySelector('.lb-img'), tag = lb.querySelector('figcaption em'), cap = lb.querySelector('figcaption b'), count = lb.querySelector('.lb-count');
  var cur = -1, lastFocus = null;

  function info(i) {
    var b = btns[i], im = b.querySelector('img');
    return { src: im.dataset.full, tag: b.querySelector('.gi-cap em').textContent, cap: b.querySelector('.gi-cap b').textContent, thumb: im };
  }
  function show(i, fromThumb) {
    cur = (i + btns.length) % btns.length;
    var d = info(cur);
    count.textContent = (cur + 1) + ' / ' + btns.length;
    tag.textContent = d.tag; cap.textContent = d.cap;
    img.alt = d.cap;
    img.style.opacity = '0';
    var ready = function () {
      img.style.opacity = '1';
      if (reduce || !img.animate) return;
      if (fromThumb) {
        var a = d.thumb.parentNode.getBoundingClientRect(), b = img.getBoundingClientRect();
        if (!b.width) return;
        var dx = (a.left + a.width / 2) - (b.left + b.width / 2), dy = (a.top + a.height / 2) - (b.top + b.height / 2);
        img.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + (a.width / b.width) + ')', borderRadius: '28px', opacity: .6 }, { transform: 'none', borderRadius: '22px', opacity: 1 }],
          { duration: 650, easing: 'cubic-bezier(.16,1,.3,1)' });
      } else {
        img.animate([{ opacity: 0, transform: 'translateX(' + (show.dir || 1) * 40 + 'px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.16,1,.3,1)' });
      }
    };
    img.onload = ready;
    img.src = d.src;
    if (img.complete && img.naturalWidth) ready();
    // warm the neighbours
    [cur + 1, cur - 1].forEach(function (n) { var x = new Image(); x.src = info((n + btns.length) % btns.length).src; });
  }
  function open(i) {
    lastFocus = document.activeElement;
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    void lb.offsetWidth;
    lb.classList.add('open');
    show(i, true);
    lb.querySelector('.lb-x').focus({ preventScroll: true });
  }
  function close() {
    if (lb.hidden) return;
    lb.classList.remove('open');
    var done = function () { lb.hidden = true; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus({ preventScroll: true }); };
    if (reduce) done(); else setTimeout(done, 350);
  }
  function go(n) { show.dir = n; show(cur + n, false); }

  $$('.gi-btn').forEach(function (b) { b.addEventListener('click', function () { refresh(); open(Math.max(0, btns.indexOf(b))); }); });
  lb.querySelector('.lb-x').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', function () { go(-1); });
  lb.querySelector('.lb-next').addEventListener('click', function () { go(1); });
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb-bg') || e.target.classList.contains('lb-fig')) close(); });
  lb.addEventListener('wheel', function (e) { e.preventDefault(); }, { passive: false });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === 'Tab') { // keep focus inside the viewer
      var f = $$('button', lb), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  var sx = 0, sy = 0;
  img.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  img.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
  }, { passive: true });

  /* ---------- films: load the YouTube player only on click ---------- */
  $$('.gv-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var frame = b.querySelector('.gv-frame');
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + b.dataset.vid + '?autoplay=1&rel=0&modestbranding=1';
      f.title = b.dataset.title;
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.innerHTML = '';
      frame.appendChild(f);
      b.parentNode.insertBefore(frame, b); // take the frame out of the button so the player is not inside a <button>
      b.remove();
    });
  });
})();

/* Gallery timeline (Google Photos style): the newest show is on screen first; older shows load one by one as you scroll back in time.
   A sticky bar lists every show (years); click one to jump there (earlier shows load on the way). Photos are laid out as a justified mosaic. */
(function () {
  var root = document.querySelector('[data-gc]'); if (!root) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tabs = [].slice.call(root.querySelectorAll('.gc-tab')), panels = [].slice.call(root.querySelectorAll('.gc-panel'));
  var bar = root.querySelector('.gc-tabs'), shown = 0, cur = 0, busy = false;
  root.classList.add('gc-tl');

  function layout(panel) {
    var box = panel.querySelector('[data-jz]'); if (!box) return;
    var W = box.clientWidth; if (!W) return;
    var small = W < 700, gap = small ? 8 : 12, items = [].slice.call(box.querySelectorAll('.gc-i'));
    var target = small ? 180 : 320, i = 0, rows = [];
    function ar(el) { return parseFloat(el.style.getPropertyValue('--ar')) || 1; }
    while (i < items.length) {
      var sum = 0, j = i, h = 0;
      while (j < items.length) { sum += ar(items[j]); j++; h = (W - gap * (j - i - 1)) / sum; if (h <= target) break; }
      rows.push([i, j]); i = j;
    }
    var L = rows[rows.length - 1];
    /* a short last row would come out too tall: spread the photos evenly over the same number of rows
       (merging it into the row above crammed everything into one thin strip) */
    if (rows.length > 1) {
      var s0 = 0; for (var q = L[0]; q < L[1]; q++) s0 += ar(items[q]);
      if ((W - gap * (L[1] - L[0] - 1)) / s0 > target * 1.15) {
        var k = rows.length, tot = 0, acc = 0, st = 0; items.forEach(function (el) { tot += ar(el); });
        rows = [];
        for (var e = 0; e < items.length; e++) {
          acc += ar(items[e]);
          if (rows.length < k - 1 && acc >= tot * (rows.length + 1) / k) { rows.push([st, e + 1]); st = e + 1; }
        }
        if (st < items.length) rows.push([st, items.length]);
      }
    }
    rows.forEach(function (r) {
      var sum = 0; for (var k = r[0]; k < r[1]; k++) sum += ar(items[k]);
      var h = (W - gap * (r[1] - r[0] - 1)) / sum;
      if (rows.length === 1 && h > target * 1.4) h = target * 1.4;
      for (var k2 = r[0]; k2 < r[1]; k2++) { items[k2].style.width = (Math.floor(ar(items[k2]) * h * 100) / 100 - 0.3).toFixed(2) + 'px'; items[k2].style.height = h.toFixed(2) + 'px'; items[k2].style.setProperty('--n', k2); }
    });
    box.classList.add('laid');
  }

  /* each show gets a year chip in its heading and a photo count; the old prev/next links go (the timeline replaces them) */
  panels.forEach(function (p, i) {
    var nav = p.querySelector('.gc-nav'); if (nav) nav.remove();
    var h = p.querySelector('.gc-intro h3'), yr = (tabs[i].querySelector('span') || {}).textContent;
    if (h && yr && !p.querySelector('.gc-year')) { var y = document.createElement('span'); y.className = 'gc-year'; y.textContent = yr; h.parentNode.insertBefore(y, h); }
    var n = p.querySelectorAll('.gc-i').length, m = p.querySelector('.gc-meta');
    if (m && n && !m.querySelector('.gc-count')) { var c = document.createElement('span'); c.className = 'gc-count'; c.textContent = ' · ' + n + (n === 1 ? ' photo' : ' photos'); m.appendChild(c); }
    p.hidden = i !== 0; tabs[i].classList.toggle('pending', i !== 0);
  });

  /* the "older shows" loader at the bottom */
  var more = document.createElement('div'); more.className = 'gc-more'; more.setAttribute('aria-live', 'polite');
  more.innerHTML = '<span class="gc-dots" aria-hidden="true"><i></i><i></i><i></i></span><b class="gc-more-t">Scroll back in time</b><small class="gc-more-s"></small><button type="button" class="gc-next">Show earlier photos <span aria-hidden="true">↓</span></button>';
  root.appendChild(more);
  var moreS = more.querySelector('.gc-more-s'), moreT = more.querySelector('.gc-more-t'), nextBtn = more.querySelector('.gc-next');
  var end = document.createElement('div'); end.className = 'gc-end'; end.hidden = true;
  end.innerHTML = '<b>That is every show in our gallery</b><span>From the newest back to our first show.</span><button type="button" class="gc-top">Back to the newest ↑</button>';
  root.appendChild(end);

  function label(i) { var h = panels[i].querySelector('.gc-intro h3'), m = panels[i].querySelector('.gc-meta'); return (h ? h.textContent : '') + (m ? ' · ' + m.firstChild.textContent.split(' · ')[0] : ''); }
  function syncMore() {
    var done = shown >= panels.length - 1;
    more.hidden = done; end.hidden = !done;
    if (!done) moreS.textContent = 'Next: ' + label(shown + 1);
  }
  var io = null;
  function watch() {                                    /* (re)start watching the loader so a short show does not stall the scroll */
    if (!('IntersectionObserver' in window)) return;
    if (io) io.disconnect();
    io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) revealNext(); }, { rootMargin: '0px 0px 320px 0px' });
    if (!more.hidden) io.observe(more);
  }
  function reveal(k, quiet) {
    while (shown < k) {
      shown++; var p = panels[shown]; p.hidden = false; tabs[shown].classList.remove('pending');
      layout(p); p.classList.remove('enter'); void p.offsetWidth; if (!quiet) p.classList.add('enter');
    }
    syncMore(); watch();
  }
  function revealNext() {
    if (busy || shown >= panels.length - 1) return; busy = true; more.classList.add('loading'); moreT.textContent = 'Loading earlier photos…';
    setTimeout(function () { reveal(shown + 1); busy = false; more.classList.remove('loading'); moreT.textContent = 'Scroll back in time'; }, reduce ? 0 : 520);
  }
  nextBtn.addEventListener('click', function () { reveal(shown + 1); });
  end.querySelector('.gc-top').addEventListener('click', function () { window.scrollTo({ top: root.getBoundingClientRect().top + window.scrollY - 140, behavior: 'smooth' }); });

  /* jump bar */
  function jump(k) {
    reveal(k, true); panels.slice(0, k + 1).forEach(function (p) { layout(p); });
    var top = panels[k].getBoundingClientRect().top + window.scrollY - 150;
    window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { jump(i); });
    t.addEventListener('keydown', function (e) {
      var n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (n !== undefined && n >= 0 && n < tabs.length) { e.preventDefault(); tabs[n].focus(); }
    });
  });

  /* scroll-spy: the chip of the show you are reading lights up */
  var tk = false;
  function spy() {
    tk = false; var best = 0;
    for (var i = 0; i <= shown; i++) { if (panels[i].getBoundingClientRect().top <= 190) best = i; }
    if (best !== cur || !tabs[best].classList.contains('on')) {
      cur = best;
      tabs.forEach(function (t, i) { var on = i === best; t.classList.toggle('on', on); if (on) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
      var t = tabs[best]; if (bar.scrollTo) bar.scrollTo({ left: t.offsetLeft - 40, behavior: 'smooth' });
      if (history.replaceState && window.scrollY > root.offsetTop) history.replaceState(null, '', '#' + panels[best].id);
    }
  }
  window.addEventListener('scroll', function () { if (!tk) { tk = true; requestAnimationFrame(spy); } }, { passive: true });
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { panels.slice(0, shown + 1).forEach(layout); }, 120); });

  /* start: the newest show; #himtex-2026 etc. opens a show directly */
  tabs.forEach(function (t, i) { t.classList.toggle('on', i === 0); if (i === 0) t.setAttribute('aria-current', 'true'); });
  layout(panels[0]); panels[0].classList.add('enter'); syncMore(); watch();
  var ids = panels.map(function (p) { return '#' + p.id; }), start = ids.indexOf(location.hash);
  if (start > 0) setTimeout(function () { jump(start); }, 80);
  window.addEventListener('hashchange', function () { var k = ids.indexOf(location.hash); if (k > -1 && k !== cur) jump(k); });
})();

/* keep the sticky show bar glued to the bottom of the header as it shrinks or slides away */
(function () {
  var hdr = document.getElementById('yh'), root = document.documentElement; if (!hdr) return;
  var until = 0, raf = 0;
  function set() { root.style.setProperty('--gc-top', Math.max(0, Math.round(hdr.getBoundingClientRect().bottom)) + 'px'); }
  function loop() { set(); raf = performance.now() < until ? requestAnimationFrame(loop) : 0; }
  function kick() { until = performance.now() + 700; if (!raf) raf = requestAnimationFrame(loop); }   /* follow the header's 0.5s slide */
  window.addEventListener('scroll', kick, { passive: true }); window.addEventListener('resize', kick);
  new MutationObserver(kick).observe(hdr, { attributes: true, attributeFilter: ['data-hidden', 'data-scrolled', 'data-open'] });
  set();
})();
