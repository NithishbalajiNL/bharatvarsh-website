/* Bharatvarsh — the Home Temples rail: turns by itself like a slide reel, with a 01 / 05
 * counter, a progress line and Prev / Next. Pauses while hovered, focused or off screen,
 * and for visitors who prefer reduced motion. Swipe works on touch screens. */
(function () {
  'use strict';
  var rail = document.querySelector('[data-rail]');
  if (!rail) return;
  var track = rail.querySelector('.offer__grid');
  var cards = Array.prototype.slice.call(track.children);
  var n = cards.length;
  var pos = document.querySelector('[data-rail-pos]');
  var bar = document.querySelector('[data-rail-progress]');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STEP_MS = 3600;

  // a second set of cards makes the loop seamless; clones are hidden from assistive tech
  cards.forEach(function (c) {
    var k = c.cloneNode(true);
    k.setAttribute('aria-hidden', 'true');
    k.setAttribute('tabindex', '-1');
    k.removeAttribute('data-reveal');
    k.classList.add('is-in');
    track.appendChild(k);
  });
  rail.classList.add('is-live');

  var i = 0;
  var timer = 0;
  var paused = false;
  var visible = false;

  function stride() {
    var a = track.children[0].getBoundingClientRect();
    var b = track.children[1].getBoundingClientRect();
    return b.left - a.left;
  }
  function show(animate) {
    track.style.transition = animate ? '' : 'none';
    track.style.transform = 'translate3d(' + -i * stride() + 'px,0,0)';
    pos.textContent = ('0' + ((((i % n) + n) % n) + 1)).slice(-2);
    if (!animate) {
      void track.offsetWidth;
      track.style.transition = '';
    }
  }
  function go(d) {
    if (i + d < 0) {
      i = n;
      show(false);
    }
    i += d;
    show(true);
    if (i >= n) {
      window.setTimeout(function () {
        if (i >= n) {
          i -= n;
          show(false);
        }
      }, 900);
    }
    restart();
  }
  function restart() {
    window.clearTimeout(timer);
    if (bar) {
      bar.style.transition = 'none';
      bar.style.transform = 'scaleX(0)';
      void bar.offsetWidth;
    }
    if (reduce || paused || !visible) return;
    if (bar) {
      bar.style.transition = 'transform ' + STEP_MS + 'ms linear';
      bar.style.transform = 'scaleX(1)';
    }
    timer = window.setTimeout(function () {
      go(1);
    }, STEP_MS);
  }

  document.querySelector('[data-rail-next]').addEventListener('click', function () {
    go(1);
  });
  document.querySelector('[data-rail-prev]').addEventListener('click', function () {
    go(-1);
  });
  ['mouseenter', 'focusin'].forEach(function (e) {
    rail.addEventListener(e, function () {
      paused = true;
      restart();
    });
  });
  ['mouseleave', 'focusout'].forEach(function (e) {
    rail.addEventListener(e, function () {
      paused = false;
      restart();
    });
  });
  var x0 = null;
  rail.addEventListener(
    'touchstart',
    function (e) {
      x0 = e.touches[0].clientX;
      paused = true;
    },
    { passive: true }
  );
  rail.addEventListener('touchend', function (e) {
    paused = false;
    if (x0 !== null) {
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      else restart();
    }
    x0 = null;
  });
  new IntersectionObserver(function (es) {
    visible = es[0].isIntersecting;
    restart();
  }).observe(rail);
  window.addEventListener('resize', function () {
    show(false);
  });

  // While the rail is on screen, scrolling the page also slides it: down moves forward,
  // up moves back. When the scrolling stops it settles on the nearest card and turns by
  // itself again.
  var lastY = window.scrollY;
  var extra = 0;
  var settle = 0;
  window.addEventListener(
    'scroll',
    function () {
      var y = window.scrollY;
      var dy = y - lastY;
      lastY = y;
      if (!visible || reduce || paused) return;
      window.clearTimeout(timer);
      window.clearTimeout(settle);
      var st = stride();
      extra += dy * 0.55;
      while (extra > st / 2) {
        extra -= st;
        i += 1;
      }
      while (extra < -st / 2) {
        extra += st;
        i -= 1;
      }
      if (i >= n && extra >= 0) i -= n; // the clone set looks the same: jump back unseen
      if (i < 0) i += n;
      if (i === 0 && extra < 0) i = n; // moving back past the first card: use the clones
      track.style.transition = 'none';
      track.style.transform = 'translate3d(' + -(i * st + extra) + 'px,0,0)';
      pos.textContent = ('0' + ((i % n) + 1)).slice(-2);
      if (bar) {
        bar.style.transition = 'none';
        bar.style.transform = 'scaleX(' + Math.min(1, Math.abs(extra) / st + 0.0) + ')';
      }
      settle = window.setTimeout(function () {
        extra = 0;
        go(0);
      }, 180);
    },
    { passive: true }
  );
  show(false);
})();

/* Wood & Stone tabs, and the Darshan viewer (one project sheet at a time, turning by itself). */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- Wood & Stone: Teak / Granite ----
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.ws__tabs [role="tab"]'));
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        panel.hidden = !on;
        if (on) {
          // replay the drawing-to-piece reveal for the panel that just opened
          Array.prototype.forEach.call(panel.querySelectorAll('.sheet2'), function (f) {
            f.classList.remove('is-in');
            void f.offsetWidth;
            f.classList.add('is-in');
          });
        }
      });
    });
  });

  // ---- Darshan: scroll through the six projects (pinned), or click one to go to it ----
  var root = document.querySelector('[data-dv-root]');
  if (!root) return;
  var pin = document.querySelector('[data-dv-pin]');
  var items = Array.prototype.slice.call(root.querySelectorAll('[data-dv]'));
  var imgs = Array.prototype.slice.call(root.querySelectorAll('[data-dv-img]'));
  var pos = root.querySelector('[data-dv-pos]');
  var bar = root.querySelector('[data-dv-bar]');
  var n = items.length;
  var i = -1;
  var pinned = !reduce && window.matchMedia('(min-height: 520px)').matches;
  if (pinned) pin.classList.add('is-pinned');

  function show(k) {
    k = Math.max(0, Math.min(n - 1, k));
    if (k === i) return;
    var dir = k > i ? 1 : -1;
    i = k;
    items.forEach(function (b, m) {
      b.classList.toggle('is-on', m === i);
      b.setAttribute('aria-pressed', String(m === i));
    });
    imgs.forEach(function (im, m) {
      im.classList.toggle('is-on', m === i);
      im.classList.toggle('is-past', dir > 0 ? m < i : m > i);
    });
    pos.textContent = ('0' + (i + 1)).slice(-2);
  }
  function progress() {
    var r = pin.getBoundingClientRect();
    var len = pin.offsetHeight - window.innerHeight;
    return len > 0 ? Math.min(1, Math.max(0, -r.top / len)) : 0;
  }
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      ticking = false;
      var p = progress();
      if (bar) bar.style.transform = 'scaleY(' + p.toFixed(4) + ')';
      show(Math.min(n - 1, Math.floor(p * n)));
    });
  }
  items.forEach(function (b, m) {
    b.addEventListener('click', function () {
      if (!pinned) return show(m);
      var len = pin.offsetHeight - window.innerHeight;
      var top = pin.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + ((m + 0.5) / n) * len, behavior: 'smooth' });
    });
  });
  show(0);
  if (pinned) {
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
})();
