/* Products page: a mouse cursor uses each app screen (moves to a tab, a row, a button, clicks), plus a screen glare.
   Runs only while the laptop is on screen; nothing for reduced motion. */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SEL = '.t-tab:not(.on), .t-row:not(.h), .u-btn, .l-tile, .h-card, .p-k, .n-card, .g-rail div:not(.on), .o-back, .u-si:not(.on), .u-sel';
  var ARROW = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M2 1.5 L2 15 L5.6 11.6 L8.2 17 L10.6 15.9 L8 10.6 L13 10.6 Z" fill="#111" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/></svg>';

  [].forEach.call(document.querySelectorAll('.lap-scr'), function (scr) {
    var gl = document.createElement('i'); gl.className = 'lap-gl'; scr.appendChild(gl);
    if (reduce) return;
    var touch = false;
    var cur = document.createElement('i'); cur.className = 'lap-cur' + (touch ? ' touch' : ''); cur.innerHTML = touch ? '' : ARROW; scr.appendChild(cur);
    var on = false, timer = 0, step = 0, x = 60, y = 70;
    function targets() {
      var r = scr.getBoundingClientRect(), seen = [], out = [];
      [].forEach.call(scr.querySelectorAll(SEL), function (el) {
        var b = el.getBoundingClientRect(); if (b.width < 4 || b.height < 4) return;
        var cx = (b.left + Math.min(b.width * .5, 60) - r.left) / r.width * 100, cy = (b.top + b.height * .55 - r.top) / r.height * 100;
        if (cx < 2 || cx > 96 || cy < 4 || cy > 94) return;
        var key = Math.round(cx / 8) + ':' + Math.round(cy / 8); if (seen.indexOf(key) >= 0) return; seen.push(key);
        out.push({ el: el, x: cx, y: cy });
      });
      return out.slice(0, 5);
    }
    function move() {
      if (!on) return;
      var ts = targets(); if (!ts.length) return;
      var t = ts[step % ts.length]; step++;
      var dur = 900 + Math.hypot(t.x - x, t.y - y) * 12;
      var a = cur.animate([{ left: x + '%', top: y + '%' }, { left: t.x + '%', top: t.y + '%' }], { duration: dur, easing: 'cubic-bezier(.45,.05,.25,1)', fill: 'forwards' });
      x = t.x; y = t.y;
      a.onfinish = function () {
        cur.style.left = x + '%'; cur.style.top = y + '%'; a.cancel();
        cur.classList.remove('clk'); void cur.offsetWidth; cur.classList.add('clk');
        t.el.classList.add('u-press'); setTimeout(function () { t.el.classList.remove('u-press'); }, 700);
        timer = setTimeout(move, 900);
      };
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { var was = on; on = e.isIntersecting; if (on && !was) { clearTimeout(timer); timer = setTimeout(move, 1200); } if (!on) clearTimeout(timer); });
      }, { threshold: .35 }).observe(scr);
    } else { on = true; timer = setTimeout(move, 1200); }
  });
})();
