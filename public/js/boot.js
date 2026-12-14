/* Bharatvarsh — runs in <head>, before first paint.
 * Marks that JavaScript is available, and turns on the opening mandapam build behind the hero
 * (js/build.js) unless the visitor prefers reduced motion. */
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js', 'door-done');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce) root.classList.add('build-on');
})();
