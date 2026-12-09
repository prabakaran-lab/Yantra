/* Header behaviour, mobile menu, Lenis smooth scroll and the Back-to-Top button (vanilla port of Navbar.tsx / ScrollToTop.tsx / SmoothScroll.tsx). */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lenis = null;
  var EVENT_ENDS = new Date("2026-11-20T00:00:00-06:00").getTime();
  var ANCHOR_OFFSET = -72;

  /* ---------- smooth scroll (Lenis), skipped for reduced motion ---------- */
  function startLenis() {
    if (reduce || !window.Lenis) return;
    lenis = new window.Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); } });
    window.ylenis = lenis; /* shared with page scripts (ScrollTrigger sync) */
    (function raf(time) { lenis.raf(time); requestAnimationFrame(raf); })(performance.now());
  }
  if (window.Lenis) startLenis();
  else window.addEventListener("load", startLenis);

  function scrollToTarget(target) {
    if (lenis) lenis.scrollTo(target, { offset: ANCHOR_OFFSET });
    else if (target === 0) window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    else target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  }

  // in-page anchors: Lenis does not handle them natively
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var id = a.getAttribute("href");
    if (id.length < 2) return;
    var el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    scrollToTarget(id === "#top" ? 0 : el);
    history.pushState(null, "", id);
  });

  /* ---------- header ---------- */
  var header = document.getElementById("yh");
  var navList = document.getElementById("yh-nav");
  var bar = document.getElementById("yh-bar");
  var burger = document.getElementById("yh-burger");
  var menu = document.getElementById("mobile-menu");
  var open = false;
  var last = window.scrollY;
  var links = [].slice.call(document.querySelectorAll(".yh-link[data-section]"));
  var sectionIds = ["products", "meeting"];

  function setOpen(v) {
    open = v;
    header.dataset.open = String(v);
    burger.setAttribute("aria-expanded", String(v));
    burger.setAttribute("aria-label", v ? "Close menu" : "Open menu");
    menu.hidden = !v;
    document.body.style.overflow = v ? "hidden" : "";
    if (lenis) (v ? lenis.stop() : lenis.start());
  }
  burger.addEventListener("click", function () { setOpen(!open); });
  window.addEventListener("keydown", function (e) { if (e.key === "Escape" && open) setOpen(false); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });

  // Dropdowns open on CSS :hover / :focus-within. After a click they must close although the pointer is still
  // over them and the clicked link keeps focus, so data-off suppresses them explicitly.
  navList.dataset.off = "true";
  navList.addEventListener("click", function (e) {
    if (e.target.closest("a")) { navList.dataset.off = "true"; if (document.activeElement) document.activeElement.blur(); }
  }, true);
  [].forEach.call(navList.querySelectorAll(".yh-item"), function (li) {
    li.addEventListener("pointerenter", function () { navList.dataset.off = "false"; });
    li.addEventListener("focusin", function () { navList.dataset.off = "false"; });
  });

  function activeSection() {
    var current = null;
    sectionIds.forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= 120) current = id;
    });
    return current;
  }

  function onScroll() {
    var y = window.scrollY;
    header.dataset.scrolled = String(y > 40);
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")";
    if (y < 480) header.dataset.hidden = "false";
    else if (y > last + 4) header.dataset.hidden = "true";
    else if (y < last - 4) header.dataset.hidden = "false";
    last = y;
    var cur = activeSection();
    links.forEach(function (a) {
      if (a.dataset.section === cur) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // the Visit Booth 323 button turns back into a plain contact button (and drops its card) once the event is over
  if (Date.now() >= EVENT_ENDS) {
    [].forEach.call(document.querySelectorAll("[data-booth-btn]"), function (a) {
      var r = a.querySelector(".ybtn-roll"), l = a.querySelector(".yh-live");
      a.setAttribute("href", "/contact");
      a.removeAttribute("aria-describedby");
      r.setAttribute("data-label", "Book a pilot");
      r.firstElementChild.textContent = "Book a pilot";
      if (l) l.remove();
    });
    [].forEach.call(document.querySelectorAll("[data-booth-pop]"), function (n) { n.remove(); });
  }

  /* ---------- back to top ---------- */
  var ARCS = [
    { c: "url(#stt-orange)", w: 3, o: 1, d: 0, t: 1500, s: 1.28, wake: true },
    { c: "url(#stt-light)", w: 2, o: 0.95, d: 90, t: 1560, s: 1.22, wake: false },
    { c: "url(#stt-orange)", w: 2.5, o: 0.85, d: 190, t: 1620, s: 1.18, wake: true },
    { c: "#29343A", w: 1.5, o: 0.5, d: 300, t: 1680, s: 1.14, wake: false },
    { c: "url(#stt-orange)", w: 1.5, o: 0.6, d: 410, t: 1740, s: 1.1, wake: false },
    { c: "#29343A", w: 1, o: 0.35, d: 520, t: 1800, s: 1.06, wake: false }
  ];
  var ARC_H = 38;
  var ARC_PATH = "M0 50 Q100 -18 200 50";

  var teeth = "";
  for (var r = 34; r < 360; r += 40) {
    teeth += '<g transform="rotate(' + r + ' 210 205)"><rect x="378" y="179" width="58" height="52" rx="7" fill="#58595B"/><rect x="374" y="196.5" width="48" height="17" rx="2" fill="#F6921E"/></g>';
  }
  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = "stt";
  btn.setAttribute("aria-label", "Back to top");
  btn.setAttribute("aria-hidden", "true");
  btn.tabIndex = -1;
  btn.dataset.show = "false";
  btn.dataset.fire = "false";
  /* a plain "back to top" control: an up arrow inside a ring that fills as you scroll down the page */
  btn.innerHTML =
    '<svg class="stt-ring" viewBox="0 0 56 56" aria-hidden="true" focusable="false"><circle class="stt-track" cx="28" cy="28" r="25"/><circle class="stt-prog" cx="28" cy="28" r="25" pathLength="100"/></svg>' +
    '<span class="stt-face"><svg class="stt-arrow" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg></span>' +
    '<span class="stt-tip" aria-hidden="true">Top</span>';
  document.body.appendChild(btn);

  var raf = 0;
  function measure() {
    raf = 0;
    var y = window.scrollY, vh = window.innerHeight;
    var secs = document.querySelectorAll("main section"), sec2 = secs[1] || secs[0];
    var after = sec2 ? sec2.getBoundingClientRect().bottom + y - vh * 0.5 : vh * 2;     /* bottom of section 2 has passed mid-screen */
    var show = y > Math.max(after, vh * 0.8);
    var max = document.documentElement.scrollHeight - vh;
    btn.style.setProperty("--p", max > 0 ? Math.min(100, Math.round(y / max * 100)) : 0);
    if (btn.dataset.show !== String(show)) {
      btn.dataset.show = String(show);
      btn.setAttribute("aria-hidden", String(!show));
      btn.tabIndex = show ? 0 : -1;
    }
  }
  function queue() { if (!raf) raf = requestAnimationFrame(measure); }
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  measure();

  var busy = false;
  function buildOverlay() {
    var ns = "http://www.w3.org/2000/svg";
    var wrap = document.createElement("div");
    wrap.className = "stt-overlay";
    wrap.setAttribute("aria-hidden", "true");
    ARCS.forEach(function (a, i) {
      var d = document.createElement("div");
      d.className = "arc" + (i > 3 ? " hide-sm" : "");
      d.style.height = ARC_H + "vh";
      var defs = i === 0
        ? '<defs><linearGradient id="stt-orange" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#F69320" stop-opacity="0"/><stop offset="0.22" stop-color="#F69320"/><stop offset="0.5" stop-color="#FFB45C"/><stop offset="0.78" stop-color="#F69320"/><stop offset="1" stop-color="#F69320" stop-opacity="0"/></linearGradient>' +
          '<linearGradient id="stt-light" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="0.3" stop-color="#FFE2BD"/><stop offset="0.5" stop-color="#FFFFFF"/><stop offset="0.7" stop-color="#FFE2BD"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>' +
          '<linearGradient id="stt-wake" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#F69320" stop-opacity="0.2"/><stop offset="1" stop-color="#F69320" stop-opacity="0"/></linearGradient></defs>'
        : "";
      var wake = a.wake ? '<path d="' + ARC_PATH + ' V50 H0 Z" fill="url(#stt-wake)"/>' : "";
      d.innerHTML = '<svg viewBox="0 0 200 50" preserveAspectRatio="none">' + defs + wake +
        '<path d="' + ARC_PATH + '" fill="none" stroke="' + a.c + '" stroke-opacity="0.22" stroke-width="' + a.w * 5 + '" stroke-linecap="round" vector-effect="non-scaling-stroke"/>' +
        '<path d="' + ARC_PATH + '" fill="none" stroke="' + a.c + '" stroke-width="' + a.w + '" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';
      wrap.appendChild(d);
    });
    document.body.appendChild(wrap);
    return wrap;
  }

  function play() {
    var wrap = buildOverlay();
    var vh = window.innerHeight;
    var boxH = (ARC_H / 100) * vh;
    var from = vh + 24, to = -(boxH + 24);
    var anims = [];
    [].forEach.call(wrap.children, function (el, i) {
      var a = ARCS[i];
      anims.push(el.animate([
        { transform: "translate3d(0," + from + "px,0) scaleX(0.86)", opacity: 0, offset: 0 },
        { opacity: a.o, offset: 0.14 },
        { opacity: a.o, offset: 0.78 },
        { transform: "translate3d(0," + to + "px,0) scaleX(" + a.s + ")", opacity: 0, offset: 1 }
      ], { duration: a.t, delay: a.d, easing: "cubic-bezier(0.45, 0.05, 0.2, 1)", fill: "both" }));
    });
    Promise.all(anims.map(function (x) { return x.finished.catch(function () { return null; }); })).then(function () {
      wrap.remove();
      btn.dataset.fire = "false";
      busy = false;
      measure();
    });
  }

  btn.addEventListener("click", function () {
    if (busy) return;
    if (reduce) { window.scrollTo({ top: 0, behavior: "auto" }); return; }
    busy = true;
    btn.dataset.fire = "true";
    if (lenis) lenis.scrollTo(0, { duration: 1.7, easing: function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }, lock: true, force: true });
    else window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(function () { btn.dataset.fire = "false"; busy = false; measure(); }, 900);
  });
})();
