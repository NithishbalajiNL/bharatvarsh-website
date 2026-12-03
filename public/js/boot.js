/* Bharatvarsh — runs in <head>, before first paint.
 * Marks that JavaScript is available, and decides whether the entrance door plays:
 * once per browser session, never for visitors who prefer reduced motion. */
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');

  var seen = false;
  try {
    seen = sessionStorage.getItem('bv-door') === '1';
    sessionStorage.setItem('bv-door', '1');
  } catch {
    /* storage unavailable (private mode): show the door */
  }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (seen || reduce) root.classList.add('door-done');
})();
