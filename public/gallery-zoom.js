/* Gallery photo viewer: zoom.
   + / − buttons (and keys + − 0), double-click or double-tap to zoom into that spot, mouse wheel, two-finger
   pinch, and drag to move around while zoomed. Zoom resets when the photo changes or the viewer closes, and a
   swipe only changes photo when the photo is not zoomed in. Works with the viewer in gallery.js (#lb). */
(function () {
  'use strict';
  var lb = document.getElementById('lb'); if (!lb) return;
  var img = lb.querySelector('.lb-img'); if (!img) return;
  var MIN = 1, MAX = 4, STEP = 1.5;
  var s = 1, tx = 0, ty = 0;

  var bar = document.createElement('div');
  bar.className = 'lbz';
  bar.innerHTML = '<button type="button" class="lbz-out" aria-label="Zoom out">−</button>' +
    '<button type="button" class="lbz-pct" aria-label="Reset zoom" title="Reset zoom">100%</button>' +
    '<button type="button" class="lbz-in" aria-label="Zoom in">+</button>';
  lb.appendChild(bar);
  var hint = document.createElement('p');
  hint.className = 'lbz-hint'; hint.setAttribute('aria-hidden', 'true');
  hint.textContent = window.matchMedia('(hover: none)').matches ? 'Double-tap or pinch to zoom' : 'Double-click or scroll to zoom';
  lb.appendChild(hint);
  var pct = bar.querySelector('.lbz-pct'), bOut = bar.querySelector('.lbz-out'), bIn = bar.querySelector('.lbz-in');

  function base() { return { w: img.offsetWidth, h: img.offsetHeight }; }
  function clamp() {
    var b = base(), mx = Math.max(0, (s - 1) * b.w / 2), my = Math.max(0, (s - 1) * b.h / 2);
    tx = Math.min(mx, Math.max(-mx, tx)); ty = Math.min(my, Math.max(-my, ty));
  }
  function apply(anim) {
    clamp();
    img.style.transition = anim ? 'transform .28s cubic-bezier(.16,1,.3,1)' : 'none';
    img.style.transform = s === 1 && !tx && !ty ? '' : 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')';
    lb.classList.toggle('zoomed', s > 1.01);
    pct.textContent = Math.round(s * 100) + '%';
    bOut.disabled = s <= MIN + 0.01; bIn.disabled = s >= MAX - 0.01;
  }
  /* zoom to scale ns, keeping the screen point (px, py) still */
  function zoomAt(ns, px, py, anim) {
    ns = Math.min(MAX, Math.max(MIN, ns));
    var r = img.getBoundingClientRect();
    var cx = r.left + r.width / 2 - tx, cy = r.top + r.height / 2 - ty;   // untransformed centre
    if (px == null) { px = cx + tx; py = cy + ty; }
    var qx = (px - cx - tx) / s, qy = (py - cy - ty) / s;
    tx = px - cx - ns * qx; ty = py - cy - ns * qy; s = ns;
    if (s <= 1.01) { s = 1; tx = 0; ty = 0; }
    apply(anim);
  }
  function reset(anim) { s = 1; tx = 0; ty = 0; apply(anim); }

  bIn.addEventListener('click', function () { zoomAt(s * STEP, null, null, true); });
  bOut.addEventListener('click', function () { zoomAt(s / STEP, null, null, true); });
  pct.addEventListener('click', function () { reset(true); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomAt(s * STEP, null, null, true); }
    else if (e.key === '-' || e.key === '_') { e.preventDefault(); zoomAt(s / STEP, null, null, true); }
    else if (e.key === '0') { e.preventDefault(); reset(true); }
  });
  img.addEventListener('dblclick', function (e) { e.preventDefault(); if (s > 1.01) reset(true); else zoomAt(2.5, e.clientX, e.clientY, true); });
  img.addEventListener('wheel', function (e) { e.preventDefault(); zoomAt(s * Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY, false); }, { passive: false });

  /* drag to pan, pinch to zoom, double-tap */
  var pts = new Map(), last = null, pinch = null, lastTap = 0, moved = false;
  img.addEventListener('pointerdown', function (e) {
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = false;
    try { img.setPointerCapture(e.pointerId); } catch (err) {}
    if (pts.size === 2) {
      var p = Array.from(pts.values());
      pinch = { d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y), s: s };
    } else last = { x: e.clientX, y: e.clientY };
  });
  img.addEventListener('pointermove', function (e) {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2 && pinch) {
      var p = Array.from(pts.values()), d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
      zoomAt(pinch.s * d / pinch.d, (p[0].x + p[1].x) / 2, (p[0].y + p[1].y) / 2, false); moved = true;
    } else if (last && s > 1) {
      tx += e.clientX - last.x; ty += e.clientY - last.y; last = { x: e.clientX, y: e.clientY }; apply(false); moved = true;
    }
  });
  function up(e) {
    if (e.pointerType === 'touch' && !moved && pts.size === 1) {
      var now = Date.now();
      if (now - lastTap < 300) { if (s > 1.01) reset(true); else zoomAt(2.5, e.clientX, e.clientY, true); lastTap = 0; }
      else lastTap = now;
    }
    pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) last = null;
  }
  img.addEventListener('pointerup', up); img.addEventListener('pointercancel', up);

  /* while zoomed, a finger drag pans the photo instead of swiping to the next one (gallery.js listens on the image) */
  lb.addEventListener('touchend', function (e) { if (s > 1.01 && e.target === img) e.stopPropagation(); }, true);
  lb.addEventListener('touchstart', function (e) { if (e.touches.length > 1 && e.target === img) e.stopPropagation(); }, true);

  /* a new photo or a closed viewer starts at 100% */
  new MutationObserver(function () { reset(false); }).observe(img, { attributes: true, attributeFilter: ['src'] });
  new MutationObserver(function () { if (lb.hidden) reset(false); }).observe(lb, { attributes: true, attributeFilter: ['hidden'] });
  window.addEventListener('resize', function () { if (!lb.hidden) apply(false); });
  apply(false);
})();
