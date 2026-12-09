/* RotoSight case studies: the seesaw rebalancing and the three weigh-dial screens.
   One requestAnimationFrame loop, running only while a block is on screen. Reduced motion shows the end state. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* ---------- 01 weight balancing ---------- */
  var bal = document.querySelector('[data-cs="balance"]');
  var B = null;
  if (bal) {
    B = {
      el: bal,
      beam: bal.querySelector('[data-b-beam]'),
      a: bal.querySelector('[data-b-a]'), b: bal.querySelector('[data-b-b]'), gap: bal.querySelector('[data-b-gap]'),
      abar: bal.querySelector('[data-b-abar]'), bbar: bal.querySelector('[data-b-bbar]'),
      pill: bal.querySelector('[data-b-pill]'), verdict: bal.querySelector('[data-b-verdict]'),
      A0: 870.8, A1: 770.1, B0: 580.2, B1: 771.0, MAX: 870.8, LIMIT: 11, T: 9000,
      render: function (p) {
        var a = this.A0 + (this.A1 - this.A0) * p;
        var b = this.B0 + (this.B1 - this.B0) * p;
        var gap = Math.abs(a - b);
        var ang = clamp((a - b) / 290.6, -1, 1) * -11;
        this.beam.style.transform = 'rotate(' + ang.toFixed(2) + 'deg)';
        this.a.textContent = a.toFixed(1);
        this.b.textContent = b.toFixed(1);
        this.gap.textContent = gap.toFixed(1);
        this.abar.style.transform = 'scaleX(' + (a / this.MAX).toFixed(3) + ')';
        this.bbar.style.transform = 'scaleX(' + (b / this.MAX).toFixed(3) + ')';
        var state = gap <= this.LIMIT ? 'ok' : (p > 0.03 ? 'adj' : 'bad');
        if (this.el.dataset.state !== state) {
          this.el.dataset.state = state;
          var txt = state === 'ok' ? 'Safe to run' : state === 'adj' ? 'Adjusting load' : 'Do not run';
          this.pill.textContent = txt;
          this.verdict.textContent = txt;
        }
      },
      frame: function (t) {
        var s = t % this.T, p;
        if (s < 1500) p = 0;
        else if (s < 5500) p = ease((s - 1500) / 4000);
        else if (s < 8100) p = 1;
        else p = 1 - ease((s - 8100) / 900);
        this.render(p);
      }
    };
    B.render(reduce ? 1 : 0);
  }

  /* ---------- 03 weigh screens ---------- */
  var P = [].map.call(document.querySelectorAll('[data-pour]'), function (el) {
    var o = {
      el: el, mode: el.dataset.mode,
      final: parseFloat(el.dataset.final), target: parseFloat(el.dataset.target), tol: parseFloat(el.dataset.tol),
      w: el.querySelector('[data-p-w]'), ring: el.querySelector('[data-p-ring]'), msg: el.querySelector('[data-p-msg]'),
      btn: el.querySelector('[data-p-btn]'), oven: el.querySelector('[data-p-oven]'), T: 8000, state: '', alerted: false
    };
    o.render = function (p) {
      var wt = this.final * p;
      this.w.textContent = wt.toFixed(2);
      this.ring.style.strokeDashoffset = (1 - clamp(wt / this.target, 0, 1)).toFixed(3);
      var st = 'prog';
      if (this.mode === '2' && wt >= this.target - this.tol) st = 'done';
      if (this.mode === '3' && wt > this.target + this.tol) st = 'over';
      if (this.state !== st) {
        this.state = st;
        this.el.classList.remove('prog', 'done', 'over', 'alert');
        this.el.classList.add(st);
        if (st === 'over') { void this.el.offsetWidth; this.el.classList.add('alert'); }
        if (this.mode === '2') { this.msg.textContent = st === 'done' ? 'Mold done' : 'Pouring'; this.btn.textContent = st === 'done' ? 'Re-weigh' : 'Confirm material'; this.oven.textContent = st === 'done' ? 'Idle' : 'Cooking'; }
        if (this.mode === '3') { this.msg.textContent = st === 'over' ? 'OVERWEIGHT' : 'Pouring'; this.btn.textContent = st === 'over' ? 'Pour blocked' : 'Confirm material'; this.oven.textContent = st === 'over' ? 'Idle' : 'Cooking'; }
      }
      if (this.mode === '1') this.msg.textContent = 'Add ' + Math.max(0, this.target - wt).toFixed(2) + ' lb more';
    };
    o.frame = function (t) {
      var s = t % this.T, p;
      if (s < 600) p = 0;
      else if (s < 3600) p = ease((s - 600) / 3000);
      else if (s < 7300) p = 1;
      else p = 1 - ease((s - 7300) / 700);
      this.render(p);
    };
    o.render(reduce ? 1 : 0);
    return o;
  });

  if (reduce) return;

  /* ---------- run only what is on screen ---------- */
  var active = [];
  var running = false;
  function loop(t) {
    if (!active.length) { running = false; return; }
    for (var i = 0; i < active.length; i++) active[i].frame(t);
    requestAnimationFrame(loop);
  }
  function watch(obj) {
    if (!('IntersectionObserver' in window)) { active.push(obj); return; }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var i = active.indexOf(obj);
        if (e.isIntersecting && i < 0) active.push(obj);
        if (!e.isIntersecting && i >= 0) active.splice(i, 1);
      });
      if (active.length && !running) { running = true; requestAnimationFrame(loop); }
    }, { threshold: 0.25 }).observe(obj.el);
  }
  if (B) watch(B);
  P.forEach(watch);
})();
