/* Yantra24x7 story system: reusable components. Each one enhances real HTML that is already on the page
   (the final state is always in the markup, so the story reads fine without JS, for search engines and with
   reduced motion). Exposed as window.SG.
   <StoryClock>        .sg-clock                        SG.clock.set('10:42', 'Idle machine')
   <SignalPath>        [data-scene=signal] / .sg-signal  SG.signal.draw(el, 0..1)
   <StatusPill>        .sg-pill[data-status]             SG.pill(el, 'idle', 'Idle 12 min')
   <AIBubble>          .sg-ai (lines = .sg-ai-l)         SG.ai.play(el) -> Promise
   <WhatsAppCard>      .sg-wa                            SG.wa.show(el) / hide(el)
   <BirthCertificate>  .sg-cert (rows = li[data-st])     SG.cert.step(el, n)
   <BeforeAfter>       .sg-ba (range input inside)       auto
   <MetricRoll>        .sg-metric[data-to]               auto on view, or SG.metric.run(el)
   <ChapterNav>        .sg-chapters a[href=#id]          auto
   <VideoSlot>         .sg-video[data-src]               auto (lazy, click to play, captions slot)        */
(function (w, d) {
  'use strict';
  var SG = w.SG = w.SG || {};
  var mq = function (q) { return w.matchMedia && w.matchMedia(q).matches; };
  SG.reduced = mq('(prefers-reduced-motion: reduce)');
  SG.qa = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  SG.wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  /* ---------------- StoryClock ---------------- */
  SG.clock = (function () {
    var el, face, digits, label, total = null;
    function mins(t) { var p = String(t).split(':'); return (+p[0]) * 60 + (+p[1] || 0); }
    function mount() {
      el = d.querySelector('.sg-clock'); if (!el) return false;
      face = el.querySelector('.sg-clockface'); digits = el.querySelector('.sg-clock-t'); label = el.querySelector('.sg-clock-l');
      return true;
    }
    function rollDigits(t) {
      if (!digits || digits.getAttribute('data-t') === t) return;
      var old = digits.getAttribute('data-t') || t; digits.setAttribute('data-t', t);
      digits.innerHTML = t.split('').map(function (ch, i) {
        return ch === ':' ? '<span class="sg-colon">:</span>'
          : '<span class="sg-dg' + (old[i] !== ch && !SG.reduced ? ' roll' : '') + '"><i>' + (old[i] || ch) + '</i><i>' + ch + '</i></span>';
      }).join('');
    }
    function sideways(s) { var r = s && s.closest && s.closest('.sg-swipe'); return !!(r && getComputedStyle(r).overflowX === 'auto'); }
    function set(t, l, opts) {
      if (!el && !mount()) return;
      var m = mins(t);
      if (total === null) total = m;
      else {
        var cur = ((total % 1440) + 1440) % 1440, diff = m - cur;
        if (opts && opts.fullTurn) diff += 1440;          /* CH.7: hands sweep a full day */
        else if (diff < -720) diff += 1440;               /* the day rolls over: always move forward */
        else if (diff > 720) diff -= 1440;
        total += diff;
      }
      if (face) { face.style.setProperty('--h', (total / 2) + 'deg'); face.style.setProperty('--m', (total * 6) + 'deg'); }
      rollDigits(t);
      if (label && l != null) label.textContent = l;
      el.classList.toggle('night', m < 300 || m >= 1260);
    }
    /* follow [data-hour] sections as they cross the middle of the screen */
    function watch() {
      if (!mount() || !('IntersectionObserver' in w)) return;
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          var s = e.target; if (s.hasAttribute('data-clock-manual') && SG.motionStory) return;
          if (sideways(s)) return;                       /* swipe cards are handled below */
          set(s.getAttribute('data-hour'), s.getAttribute('data-label'));
        });
      }, { rootMargin: '-45% 0px -45% 0px' });
      SG.qa('[data-hour]').forEach(function (s) { io.observe(s); });
      /* phones: chapters are a horizontal row of cards; follow the card in the middle of the row */
      SG.qa('.sg-swipe').forEach(function (row) {
        var tm, pick = function () {
          if (!sideways(row.firstElementChild)) return;
          var mid = row.getBoundingClientRect().left + row.clientWidth / 2, best = null, bd = 1e9;
          SG.qa('[data-hour]', row).forEach(function (c) { var r = c.getBoundingClientRect(), dd = Math.abs(r.left + r.width / 2 - mid); if (dd < bd) { bd = dd; best = c; } });
          var rr = row.getBoundingClientRect();
          if (best && rr.top < w.innerHeight * .6 && rr.bottom > w.innerHeight * .4) set(best.getAttribute('data-hour'), best.getAttribute('data-label'));
        };
        row.addEventListener('scroll', function () { clearTimeout(tm); tm = setTimeout(pick, 80); }, { passive: true });
        w.addEventListener('scroll', function () { clearTimeout(tm); tm = setTimeout(pick, 80); }, { passive: true });
      });
      el.classList.add('on');
      var foot = d.querySelector('.yf');   /* step aside when the footer (with its own clock line) is on screen */
      if (foot) new IntersectionObserver(function (es) { el.classList.toggle('away', es[0].isIntersecting); }).observe(foot);
    }
    return { set: set, watch: watch };
  })();

  /* ---------------- StatusPill ---------------- */
  SG.pill = function (el, status, text) {
    if (!el) return;
    if (el.getAttribute('data-status') === status && (!text || el.lastChild.textContent === text)) return;
    el.setAttribute('data-status', status);
    var t = el.querySelector('.sg-pill-t'); if (t && text) t.textContent = text;
    var host = el.closest('[data-status-host]'); if (host) host.setAttribute('data-status', status);
    if (!SG.reduced) { el.classList.remove('flip'); void el.offsetWidth; el.classList.add('flip'); }
  };

  /* ---------------- SignalPath ---------------- */
  SG.signal = {
    draw: function (el, p) { if (el) el.style.setProperty('--draw', Math.max(0, Math.min(1, p))); },
    live: function (el, on) { if (el) el.classList.toggle('live', !!on); }
  };

  /* ---------------- AIBubble: types its reasoning line by line ---------------- */
  SG.ai = {
    prep: function (el) {
      SG.qa('.sg-ai-l', el).forEach(function (l) { if (!l.hasAttribute('data-full')) l.setAttribute('data-full', l.textContent); });
    },
    reset: function (el) {
      SG.ai.prep(el); el.classList.remove('done'); el.classList.add('wait'); el._tok = (el._tok || 0) + 1;
      SG.qa('.sg-ai-l', el).forEach(function (l) { l.textContent = ''; l.classList.remove('on', 'typing'); });
    },
    finish: function (el) {
      SG.ai.prep(el); el._tok = (el._tok || 0) + 1; el.classList.remove('wait', 'thinking'); el.classList.add('done');
      SG.qa('.sg-ai-l', el).forEach(function (l) { l.textContent = l.getAttribute('data-full'); l.classList.add('on'); l.classList.remove('typing'); });
    },
    play: function (el) {
      if (!el) return Promise.resolve();
      if (SG.reduced) { SG.ai.finish(el); return Promise.resolve(); }
      SG.ai.reset(el); var tok = el._tok, lines = SG.qa('.sg-ai-l', el);
      el.classList.remove('wait'); el.classList.add('thinking');
      var p = SG.wait(700).then(function () { if (tok === el._tok) el.classList.remove('thinking'); });
      lines.forEach(function (l) {
        p = p.then(function () {
          if (tok !== el._tok) return;
          var full = l.getAttribute('data-full'), i = 0; l.classList.add('on', 'typing');
          return new Promise(function (res) {
            (function tick() {
              if (tok !== el._tok) return res();
              i += 2; l.textContent = full.slice(0, i);
              if (i < full.length) setTimeout(tick, 16); else { l.classList.remove('typing'); setTimeout(res, 260); }
            })();
          });
        });
      });
      return p.then(function () { if (tok === el._tok) el.classList.add('done'); });
    }
  };

  /* ---------------- WhatsAppCard ---------------- */
  SG.wa = {
    show: function (el) { if (el && !el.classList.contains('in')) { el.classList.add('in'); } },
    hide: function (el) { if (el) el.classList.remove('in'); }
  };

  /* ---------------- BirthCertificate ---------------- */
  SG.cert = {
    step: function (el, n) {
      if (!el) return;
      SG.qa('li[data-st]', el).forEach(function (li, i) { li.classList.toggle('on', i < n); });
      var lockRow = el.querySelector('li[data-st="lock"]');
      el.classList.toggle('locked', !!(lockRow && lockRow.classList.contains('on')));
    }
  };

  /* ---------------- BeforeAfter: drag (or arrow-key) slider ---------------- */
  SG.ba = function (el) {
    var r = el.querySelector('input[type=range]'); if (!r) return;
    var set = function () { el.style.setProperty('--pos', r.value + '%'); };
    r.addEventListener('input', set); set();
  };

  /* ---------------- MetricRoll ---------------- */
  SG.metric = {
    fmt: function (el, v) {
      var dec = +(el.getAttribute('data-dec') || 0);
      var s = v.toLocaleString('en-IN', { minimumFractionDigits: dec, maximumFractionDigits: dec });
      return (el.getAttribute('data-pre') || '') + s + (el.getAttribute('data-suf') || '');
    },
    run: function (el, dur) {
      var to = +el.getAttribute('data-to'), from = +(el.getAttribute('data-from') || 0);
      if (SG.reduced) { el.textContent = SG.metric.fmt(el, to); return; }
      var t0 = performance.now(), D = dur || 1400;
      (function f(now) {
        var k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
        el.textContent = SG.metric.fmt(el, from + (to - from) * e);
        if (k < 1) requestAnimationFrame(f);
      })(t0);
    },
    auto: function () {
      if (!('IntersectionObserver' in w)) return;
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); SG.metric.run(e.target); } });
      }, { threshold: 0.6 });
      SG.qa('.sg-metric[data-to]:not([data-manual])').forEach(function (el) {
        if (!SG.reduced) el.textContent = SG.metric.fmt(el, +(el.getAttribute('data-from') || 0));
        io.observe(el);
      });
    }
  };

  /* ---------------- ChapterNav ---------------- */
  SG.chapterNav = function () {
    var links = SG.qa('.sg-chapters a[href^="#"]'); if (!links.length || !('IntersectionObserver' in w)) return;
    var map = {};
    links.forEach(function (a) { var s = d.getElementById(a.getAttribute('href').slice(1)); if (s) map[s.id] = a; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.removeAttribute('aria-current'); });
        map[e.target.id].setAttribute('aria-current', 'step');
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    Object.keys(map).forEach(function (k) { io.observe(d.getElementById(k)); });
    var nav = d.querySelector('.sg-chapters'), first = d.getElementById(Object.keys(map)[0]), last = d.getElementById(Object.keys(map).pop());
    function vis() {   /* only show the dots while the story itself is on screen */
      var a = first.getBoundingClientRect().top, b = last.getBoundingClientRect().bottom, H = w.innerHeight;
      nav.classList.toggle('on', a < H * 0.5 && b > H * 0.5);
    }
    w.addEventListener('scroll', vis, { passive: true }); vis();
  };

  /* ---------------- VideoSlot ---------------- */
  SG.video = function (fig) {
    var src = fig.getAttribute('data-src'), btn = fig.querySelector('.sg-video-play');
    if (!src || !btn) return;                                   /* no footage yet: the labelled placeholder stays */
    fig.classList.add('ready');
    btn.addEventListener('click', function () {
      var v = d.createElement('video');
      v.controls = true; v.playsInline = true; v.preload = 'none';
      v.poster = fig.getAttribute('data-poster') || '';
      v.innerHTML = '<source src="' + src + '" type="video/mp4">' +
        (fig.getAttribute('data-vtt') ? '<track kind="captions" srclang="en" label="English" default src="' + fig.getAttribute('data-vtt') + '">' : '');
      fig.querySelector('.sg-video-frame').appendChild(v); fig.classList.add('playing'); v.play();
    });
  };

  SG.init = function (root) {
    if (w.SGScenes) w.SGScenes.render(root);
    SG.qa('.sg-ba', root).forEach(SG.ba);
    SG.qa('.sg-video', root).forEach(SG.video);
    SG.metric.auto();
    SG.chapterNav();
    SG.clock.watch();
  };
})(window, document);
