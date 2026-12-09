/* Homepage story: "24 Hours. One Shop Floor."
   Desktop (>=1100 px, motion allowed): chapters 2, 4 and 5 are pinned and scrubbed with GSAP ScrollTrigger (synced
   with Lenis); the others animate as they enter. Tablet/phone: no pinning, chapters play when they come into view
   (on phones they are swipeable cards). Reduced motion: nothing moves; every chapter stays in its final frame,
   which is what the HTML already contains.                                                                       */
(function (w, d) {
  'use strict';
  var SG = w.SG, qa = SG.qa, $ = function (s, r) { return (r || d).querySelector(s); };
  var reduced = SG.reduced;
  var hasGsap = !!(w.gsap && w.ScrollTrigger);
  var desktop = w.matchMedia('(min-width: 1100px)').matches;
  var pinMode = !reduced && hasGsap && desktop;
  SG.motionStory = pinMode;
  if (pinMode) d.documentElement.classList.add('sg-motion');

  SG.init(d);
  if (hasGsap) {
    w.gsap.registerPlugin(w.ScrollTrigger);
    /* keep ScrollTrigger in step with Lenis smooth scroll (chrome.js exposes it as window.ylenis) */
    var hook = function () { if (w.ylenis && !w.ylenis._sg) { w.ylenis._sg = 1; w.ylenis.on('scroll', w.ScrollTrigger.update); } };
    hook(); w.addEventListener('load', function () { hook(); w.ScrollTrigger.refresh(); });
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function hm(total) { total = ((total % 1440) + 1440) % 1440; return pad(Math.floor(total / 60)) + ':' + pad(total % 60); }
  function onView(el, fn, opts) {
    if (!el) return;
    if (!('IntersectionObserver' in w)) return fn();
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); fn(); } }, opts || { threshold: 0.35 });
    io.observe(el);
  }
  function beats(sec, n) { qa('.sg-beats li', sec).forEach(function (li, i) { li.classList.toggle('on', i <= n); }); }
  var lastClock = '';
  function clock(t, l, o) { if (t + l === lastClock && !o) return; lastClock = t + l; SG.clock.set(t, l, o); }

  /* ================= CH.0: 05:59:57 -> 06:00, the shift starts ================= */
  (function () {
    var hero = $('#ch0'), hmEl = $('.sg-bc-hm', hero), sEl = $('.sg-bc-s', hero), left = $('.sg-bc-left', hero), lab = $('.sg-bigclock-l', hero);
    var wires = qa('.sg-hp-wire .sg-signal', hero), node = $('.sg-hp-node[data-status-host]', hero), wa = $('.sg-wa-mini', hero);
    function started() {
      hmEl.textContent = '06:00'; sEl.textContent = ':00'; hero.classList.add('started');
      lab.innerHTML = 'Shift A has started';
      if (node) node.setAttribute('data-status', 'running');
    }
    if (reduced) { started(); return; }
    /* H1 word reveal (text stays real: words are only wrapped) */
    var h = $('.sg-split', hero);
    if (h && hasGsap) {
      h.innerHTML = h.textContent.split(' ').map(function (x) { return '<span class="w">' + x + '</span>'; }).join(' ');
      w.gsap.from(qa('.w', h), { yPercent: 45, opacity: .3, duration: .7, stagger: .05, ease: 'power3.out', delay: .1 });   /* never fully hidden: the H1 is the LCP element */
      w.gsap.from(qa('.sg-grid', hero), { opacity: 0, duration: 1.4, delay: .2 });
      w.gsap.from([$('.sg-lead', hero), $('.sg-cta', hero), $('.sg-ticks', hero)], { y: 18, opacity: 0, duration: .7, stagger: .1, delay: .8, ease: 'power3.out' });
    }
    if (node) node.setAttribute('data-status', 'off');
    wires.forEach(function (s) { SG.signal.draw(s, 0); }); SG.wa.hide(wa);
    var sec = 57;                                            /* 05:59:57 -> 58 -> 59 -> 06:00:00 */
    function tick() {
      sec += 1;
      if (sec < 60) { sEl.textContent = ':' + sec; left.textContent = 60 - sec; return setTimeout(tick, 1000); }
      started();
      var t0 = performance.now();
      (function draw(now) {                                  /* signal runs machine -> gateway -> phone */
        var k = Math.min(1, (now - t0) / 1100);
        SG.signal.draw(wires[0], k * 2); SG.signal.draw(wires[1], k * 2 - 1);
        if (k < 1) requestAnimationFrame(draw); else { SG.wa.show(wa); wa.classList.add('ping'); }
      })(t0);
    }
    setTimeout(tick, 1000);
  })();

  /* ================= CH.1: machines power on one by one ================= */
  (function () {
    var sec = $('#ch1'); if (reduced) return;
    var ms = qa('.sg-floor .sg-m', sec);
    ms.forEach(function (m) { m.setAttribute('data-status', 'off'); SG.pill($('.sg-pill', m), 'off', 'Off'); });
    onView($('.sg-floor', sec), function () {
      ms.forEach(function (m, i) {
        setTimeout(function () { SG.pill($('.sg-pill', m), 'running', 'Running'); m.setAttribute('data-status', 'running'); }, 300 + i * 220);
      });
    }, { threshold: 0.4 });
  })();

  /* ================= CH.2: 10:42 idle (pinned) ================= */
  (function () {
    var sec = $('#ch2'), m = $('.sg-st-machine', sec), pill = $('.sg-pill', m), idleT = $('.sg-idle-t', sec), idle = $('.sg-idle', sec);
    var sig = $('.sg-st-sig .sg-signal', sec), wa = $('.sg-wa', sec);
    function render(p) {
      beats(sec, p < .14 ? 0 : p < .4 ? 1 : p < .68 ? 2 : 3);
      var mins = Math.max(0, Math.min(12, (p - .1) / .32 * 12));
      if (p < .1) { SG.pill(pill, 'running', 'Running'); m.setAttribute('data-status', 'running'); idle.style.opacity = 0; }
      else { SG.pill(pill, 'idle', 'Idle'); m.setAttribute('data-status', 'idle'); idle.style.opacity = 1; }
      var s = Math.round(mins * 60); idleT.textContent = pad(Math.floor(s / 60)) + ':' + pad(s % 60);
      clock(hm(630 + Math.floor(mins)), p < .1 ? 'Running' : 'Idle machine');
      SG.signal.draw(sig, (p - .44) / .22);
      if (p > .66) { if (!wa.classList.contains('in')) { SG.wa.show(wa); wa.classList.add('ping'); } } else SG.wa.hide(wa);
    }
    if (pinMode) {
      render(0);
      w.ScrollTrigger.create({ trigger: sec, start: 'top top', end: '+=1900', pin: true, scrub: true, anticipatePin: 1, onUpdate: function (st) { render(st.progress); } });
    }
  })();

  /* ================= CH.3: OEE bars grow, metric rolls ================= */
  (function () {
    var sec = $('#ch3'), bars = qa('.sg-bar', sec), now = $('.sg-oee-now .sg-metric', sec);
    if (reduced) return;
    if (hasGsap) {
      w.gsap.from(bars, { scaleY: 0, transformOrigin: '50% 100%', stagger: .12, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: $('.sg-oee', sec), start: 'top 75%' } });
      w.gsap.from(qa('.sg-bar-v', sec), { opacity: 0, stagger: .12, delay: .5, duration: .4, scrollTrigger: { trigger: $('.sg-oee', sec), start: 'top 75%' } });
    }
    now.textContent = '0%';
    onView($('.sg-oee', sec), function () { setTimeout(function () { SG.metric.run(now, 1600); }, 500); });
  })();

  /* ================= CH.4: 14:15 the skipped step (pinned) ================= */
  (function () {
    var sec = $('#ch4'), cert = $('.sg-cert', sec), wa = $('.sg-wa-float', sec);
    var times = ['13:02', '13:20', '13:41', '13:58', '14:15', '14:15'];
    function render(p) {
      var n = Math.max(1, Math.min(6, 1 + Math.floor(p / .1)));
      SG.cert.step(cert, n);
      beats(sec, n < 4 ? 0 : n < 5 ? 1 : p < .75 ? 2 : 3);
      clock(times[n - 1], n >= 5 ? 'Skipped step blocked' : 'Part A7-20931');
      if (p > .7) SG.wa.show(wa); else SG.wa.hide(wa);
    }
    if (pinMode) {
      render(0);
      w.ScrollTrigger.create({ trigger: sec, start: 'top top', end: '+=1800', pin: true, scrub: true, anticipatePin: 1, onUpdate: function (st) { render(st.progress); } });
    }
  })();

  /* ================= CH.5: 03:07 the night shift (pinned) ================= */
  (function () {
    var sec = $('#ch5'), m = $('.sg-m-alarm', sec), pill = $('.sg-pill', m), ai = $('.sg-ai', sec);
    var cards = qa('.sg-phone .sg-wa', sec), playing = false;
    function render(p) {
      sec.style.setProperty('--nightk', Math.min(1, p / .18).toFixed(3));
      beats(sec, p < .14 ? 0 : p < .3 ? 1 : p < .78 ? 2 : 3);
      if (p < .12) { SG.pill(pill, 'running', 'Running'); m.setAttribute('data-status', 'running'); }
      else { SG.pill(pill, 'stopped', 'Stopped'); m.setAttribute('data-status', 'stopped'); }
      if (p > .28 && !playing) { playing = true; SG.ai.play(ai); }
      if (p < .22 && playing) { playing = false; SG.ai.reset(ai); }
      if (p > .62) { if (!cards[0].classList.contains('in')) { SG.wa.show(cards[0]); cards[0].classList.add('ping'); } } else SG.wa.hide(cards[0]);
      if (p > .84) SG.wa.show(cards[1]); else SG.wa.hide(cards[1]);
      clock(p < .12 ? '03:00' : p > .84 ? '03:28' : '03:07', p > .84 ? 'Back running' : 'Night breakdown');
    }
    if (pinMode) {
      SG.ai.reset(ai); render(0);
      w.ScrollTrigger.create({ trigger: sec, start: 'top top', end: '+=2200', pin: true, scrub: true, anticipatePin: 1, onUpdate: function (st) { render(st.progress); } });
    } else if (!reduced) {
      SG.ai.reset(ai);
      onView(ai, function () { SG.ai.play(ai); }, { threshold: .5 });
    }
  })();

  /* ================= CH.6: role cards flip to show their message ================= */
  (function () {
    var sec = $('#ch6'), roles = qa('.sg-role', sec);
    roles.forEach(function (b) { b.addEventListener('click', function () { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); }); });
    if (reduced) return;
    onView($('.sg-roles', sec), function () {
      roles.forEach(function (b, i) {
        setTimeout(function () { b.setAttribute('aria-pressed', 'true'); }, 200 + i * 260);
        setTimeout(function () { if (!b.matches(':hover')) b.setAttribute('aria-pressed', 'false'); }, 2600 + i * 260);
      });
    }, { threshold: .4 });
  })();

  /* ================= CH.7: 07:00 the report writes itself, the clock completes the day ================= */
  (function () {
    var sec = $('#ch7'), rep = $('.sg-report', sec), lines = qa('li, .sg-report-ask', rep), face = $('.sg-report-clock .sg-clockface', sec);
    if (face) { face.style.setProperty('--h', '210deg'); face.style.setProperty('--m', '0deg'); }   /* 07:00 */
    if (reduced) { rep.classList.add('built'); return; }
    var go = function () {
      if (face) { face.style.setProperty('--h', '570deg'); face.style.setProperty('--m', '8640deg'); }   /* one full day later */
      if (pinMode) clock('07:00', 'Morning report', { fullTurn: true });
      lines.forEach(function (l, i) { setTimeout(function () { l.classList.add('on'); }, 500 + i * 380); });
      setTimeout(function () { rep.classList.add('built'); }, 600 + lines.length * 380);
    };
    if (pinMode) w.ScrollTrigger.create({ trigger: sec, start: 'top 55%', once: true, onEnter: go });
    else onView(rep, go);
  })();

  /* ================= day two: light reveals ================= */
  if (pinMode) {
    qa('.sg-daytwo .sg-minihead, .sg-spa-c, .sg-ind li, .sg-res-c, .sg-week li, .sg-badges li, .sg-offices, .sg-faq details').forEach(function (el) {
      w.gsap.from(el, { y: 26, opacity: 0, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });
    var wk = $('.sg-week');
    if (wk) w.gsap.fromTo(wk, { '--wk': '0%' }, { '--wk': '100%', ease: 'none', scrollTrigger: { trigger: wk, start: 'top 80%', end: 'top 35%', scrub: true } });
  }
})(window, document);
