/* Home, Smart Buddy: the story plays on its own. Tapping a chapter in the stepper jumps the whole stage to that chapter and keeps playing;
   the loop pauses while the section is off screen. */
(function () {
  'use strict';
  var sec = document.getElementById('smart-buddy'); if (!sec || !sec.getAnimations) return;
  var LOOP = 14000, START = [0.02, 0.215, 0.405, 0.725], steps = sec.querySelectorAll('.sbsteps li');
  function anims() { return sec.getAnimations({ subtree: true }).filter(function (a) { var t = a.effect && a.effect.target; return t && (t.closest('.sbst') || t.closest('.sbcap')); }); }
  [].forEach.call(steps, function (li, i) {
    li.addEventListener('click', function () {
      anims().forEach(function (a) {
        if (a.effect.getComputedTiming().duration < LOOP - 1) return;
        a.currentTime = (a.effect.getTiming().delay || 0) + START[i] * LOOP; a.play();
      });
    });
  });
  var stage = sec.querySelector('.sbst');
  if (stage && 'IntersectionObserver' in window) new IntersectionObserver(function (es) {
    var on = es[0].isIntersecting; anims().forEach(function (a) { on ? a.play() : a.pause(); });
  }, { threshold: 0.1 }).observe(stage);
})();
