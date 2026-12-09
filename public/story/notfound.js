/* 404: "This machine is idle." The idle timer counts how long the visitor has been here; Smart Buddy types its
   suggestions. Reduced motion: everything is shown at once. */
(function (w, d) {
  'use strict';
  var SG = w.SG; if (!SG) return;
  SG.init(d);
  var t = d.querySelector('.sg-nf-t'), ai = d.querySelector('.sg-nf-ai'), t0 = Date.now();
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  if (t) setInterval(function () { var s = Math.floor((Date.now() - t0) / 1000); t.textContent = pad(Math.floor(s / 60)) + ':' + pad(s % 60); }, 1000);
  if (ai && !SG.reduced) { ai.classList.add('pre'); SG.ai.play(ai).then(function () { ai.classList.remove('pre'); }); }
})(window, document);
