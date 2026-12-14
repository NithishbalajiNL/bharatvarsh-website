/* Bharatvarsh — opening scene: the mandapam goes from a plan on paper to a built temple.
 *
 * A real 3D model in CSS (preserve-3d boxes and sloped roof planes, textured with crops of
 * the finished photograph). The camera starts straight down on the plan, the drawing rises
 * into a wireframe, the parts land in place, the materials fill in, the camera comes round to
 * eye level and the scene dissolves into the photograph behind it.
 * It sits behind the hero copy, plays on every visit and on "Rewatch the build";
 * never with reduced motion (boot.js decides: html.build-on). */
(function () {
  'use strict';
  var root = document.documentElement;
  var host = document.querySelector('[data-build]');
  var replay = document.querySelector('.build-ctl');
  if (!host || !root.classList.contains('build-on')) {
    if (replay) replay.hidden = true;
    return;
  }

  var TEX = '/assets/build/';
  var DUR = 8600; // ms

  // ---- tiny DOM helpers --------------------------------------------------------
  function el(cls, parent, style) {
    var d = document.createElement('div');
    d.className = cls;
    if (style) d.setAttribute('style', style);
    if (parent) parent.appendChild(d);
    return d;
  }
  function tf(x, y, z, rest) {
    return 'transform:translate3d(' + x + 'px,' + y + 'px,' + z + 'px)' + (rest || '') + ';';
  }
  function size(w, h) {
    return 'width:' + w + 'px;height:' + h + 'px;';
  }
  function tex(name, bs) {
    return '--tex:url(' + TEX + name + ');--bs:' + (bs || 'cover') + ';';
  }

  // A box on the ground plane: x right, y towards the viewer, z up. (cx, cy) is its centre,
  // z0 its base. Sides get `side` texture, the top gets `top` (or plain teak).
  function box(parent, cx, cy, z0, w, d, h, side, top, cls) {
    var g = el('g3 ' + (cls || ''), parent);
    var t = side || '';
    el('f', g, size(w, h) + t + tf(cx - w / 2, cy + d / 2, z0 + h, ' rotateX(-90deg)'));
    el(
      'f',
      g,
      size(w, h) + t + tf(cx + w / 2, cy - d / 2, z0 + h, ' rotateZ(180deg) rotateX(-90deg)')
    );
    el(
      'f',
      g,
      size(d, h) + t + tf(cx + w / 2, cy + d / 2, z0 + h, ' rotateZ(-90deg) rotateX(-90deg)')
    );
    el(
      'f',
      g,
      size(d, h) + t + tf(cx - w / 2, cy - d / 2, z0 + h, ' rotateZ(90deg) rotateX(-90deg)')
    );
    el('f f--top', g, size(w, d) + (top || t) + tf(cx - w / 2, cy - d / 2, z0 + h));
    return g;
  }

  // A sloped roof tier (frustum): base w1 x d1 at z = a, top w2 x d2 at z = b.
  function tier(parent, w1, d1, w2, d2, a, b, texture) {
    var g = el('g3', parent);
    var sides = [
      [w1, w2, (d1 - d2) / 2, 0, d1 / 2, 0],
      [d1, d2, (w1 - w2) / 2, w1 / 2, 0, -90],
      [w1, w2, (d1 - d2) / 2, 0, -d1 / 2, 180],
      [d1, d2, (w1 - w2) / 2, -w1 / 2, 0, 90]
    ];
    sides.forEach(function (s) {
      var L1 = s[0];
      var L2 = s[1];
      var run = s[2];
      var rise = b - a;
      var slant = Math.sqrt(rise * rise + run * run);
      var phi = (Math.atan2(rise, -run) * 180) / Math.PI;
      var inset = (L1 - L2) / 2;
      var pos = el('g3', g, tf(s[3], s[4], a, ' rotateZ(' + s[5] + 'deg)'));
      el(
        'f f--roof',
        pos,
        size(L1, slant) +
          texture +
          'clip-path:polygon(0 0,100% 0,' +
          (L1 - inset) +
          'px 100%,' +
          inset +
          'px 100%);' +
          tf(-L1 / 2, 0, 0, ' rotateX(' + phi + 'deg)')
      );
    });
    return g;
  }

  // A flat picture standing up, always square to the front (finials, kalasam).
  function stand(parent, x, y, z, w, h, image) {
    return el(
      'f f--cut',
      parent,
      size(w, h) + tex(image, 'contain') + tf(x - w / 2, y, z + h, ' rotateX(-90deg)')
    );
  }

  // ---- the model (units: px at scale 1) ---------------------------------------
  var stage = el('build__stage', host);
  var world = el('build__world', stage);
  var parts = {};

  // plan drawing on the ground (SVG), with dimension lines like a sheet
  var plan = el('build__plan', world);
  plan.innerHTML =
    '<svg viewBox="-300 -230 600 460" width="600" height="460" aria-hidden="true">' +
    '<g class="p-line">' +
    '<rect x="-238" y="-178" width="476" height="356" />' +
    '<rect x="-220" y="-160" width="440" height="320" />' +
    '<rect x="-205" y="138" width="50" height="50" /><rect x="155" y="138" width="50" height="50" />' +
    '<rect x="-205" y="-148" width="50" height="50" /><rect x="155" y="-148" width="50" height="50" />' +
    '<path d="M-165 -130 H165 M-130 -60 H130 V-20 H-130 Z" />' +
    '<path class="p-thin" d="M0 -215 V215 M-285 0 H285" />' +
    '<path class="p-thin" d="M-238 205 H238 M-238 198 V212 M238 198 V212" />' +
    '</g>' +
    '<text x="0" y="224" text-anchor="middle">2400</text>' +
    '<text x="-232" y="-190">PLAN · POOJA MANDAPAM · 1:20</text>' +
    '</svg>';

  parts.plinth = box(
    world,
    0,
    0,
    0,
    470,
    350,
    18,
    tex('tex-granite.jpg', '128px'),
    tex('tex-marble.jpg', '256px')
  );
  parts.plinth2 = box(
    world,
    0,
    0,
    18,
    440,
    320,
    10,
    tex('tex-granite.jpg', '128px'),
    tex('tex-marble.jpg', '256px')
  );

  var PX = 180;
  var PY = 117;
  parts.pillars = [];
  [
    [-PX, PY],
    [PX, PY],
    [-PX, -PY],
    [PX, -PY]
  ].forEach(function (p) {
    var g = el('g3 build__pillar', world);
    box(g, p[0], p[1], 28, 56, 56, 22, tex('tex-granite.jpg', '128px'));
    box(g, p[0], p[1], 50, 46, 46, 400, tex('tex-pillar.jpg', '100% 100%'));
    box(g, p[0], p[1], 450, 62, 62, 18, tex('tex-granite.jpg', '128px'));
    parts.pillars.push(g);
  });

  // the shrine: carved back panel with the Om, and the altar in front of it
  parts.wall = el('g3', world);
  el(
    'f f--wall',
    parts.wall,
    size(300, 362) + tex('tex-om.jpg', '100% 100%') + tf(-150, -110, 450, ' rotateX(-90deg)')
  );
  box(parts.wall, 0, -80, 28, 250, 50, 72, tex('tex-frieze.jpg', '200px 46px'));

  // beam and frieze, then the two roof tiers, finials and the kalasam
  parts.beam = box(
    world,
    0,
    0,
    468,
    480,
    360,
    40,
    tex('tex-frieze.jpg', '240px 34px'),
    tex('tex-roof.jpg', '180px 36px')
  );
  parts.roof1 = tier(world, 520, 396, 310, 236, 508, 556, tex('tex-roof.jpg', '220px 44px'));
  parts.roof2 = el('g3', world);
  box(parts.roof2, 0, 0, 556, 300, 226, 14, tex('tex-frieze.jpg', '200px 12px'));
  tier(parts.roof2, 310, 236, 130, 96, 570, 604, tex('tex-roof.jpg', '160px 32px'));
  parts.crown = el('g3', world);
  stand(parts.crown, 0, 0, 598, 120, 54, 'kalasam.webp');
  [
    [-232, 168],
    [232, 168]
  ].forEach(function (c) {
    stand(parts.crown, c[0], c[1], 508, 56, 52, 'finial.webp');
  });

  // lamp light on the altar
  parts.lamp = el('build__lamp', world, tf(-120, -60, 0));

  // ---- timeline ----------------------------------------------------------------
  function seg(t, a, b) {
    return t <= a ? 0 : t >= b ? 1 : (t - a) / (b - a);
  }
  function ease(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
  function out(t) {
    return 1 - Math.pow(1 - t, 3);
  }
  function mix(a, b, t) {
    return a + (b - a) * t;
  }
  function rise(g, k) {
    g.style.transform = 'scale3d(1,1,' + Math.max(0.001, k).toFixed(4) + ')';
    g.style.opacity = k > 0 ? '1' : '0';
  }
  function land(g, k, from) {
    g.style.transform = 'translate3d(0,0,' + ((1 - k) * from).toFixed(1) + 'px)';
    g.style.opacity = String(Math.min(1, k * 2.5));
  }

  // The model ends at the size and place of the mandapam in the hero photograph, so the build
  // dissolves straight into it. These numbers were matched against that photo (cover-fitted).
  var cam = { s0: 1, s1: 1, dy: 0 };
  function fit() {
    var w = host.clientWidth;
    var h = host.clientHeight;
    var portrait = w < h * 0.9;
    if (portrait) {
      // phones use the tall crop of the photo: the mandapam fills the width
      cam.s0 = w / 720;
      cam.s1 = w / 760;
      cam.dy = -h * 0.04;
      world.style.left = '50%';
    } else {
      var fw = Math.max(w, (h * 16) / 9);
      var fh = (fw * 9) / 16;
      var ox = (fw - w) * 0.62;
      var oy = (fh - h) / 2;
      cam.s0 = h / 640;
      cam.s1 = fh / 760;
      cam.dy = fh * 0.1 - oy;
      world.style.left = ((0.686 * fw - ox) / w) * 100 + '%';
    }
    world.style.top = '50%';
  }

  function render(t) {
    // camera: straight down on the plan, then up and round to the front, at eye level
    var c1 = ease(seg(t, 0.12, 0.42));
    var c2 = ease(seg(t, 0.5, 0.8));
    var tilt = mix(0, 60, c1) + mix(0, 28, c2);
    var spin = mix(0, -32, c1) + mix(0, 32, c2);
    var zoom =
      mix(cam.s0, mix(cam.s0, cam.s1, 0.55), c1) + mix(0, cam.s1 - mix(cam.s0, cam.s1, 0.55), c2);
    var lift = mix(0, 140, c1) + mix(0, 120, c2);
    var dy = mix(0, cam.dy * 0.4, c1) + mix(0, cam.dy * 0.6, c2);
    world.style.transform =
      'translate3d(0,' +
      dy.toFixed(1) +
      'px,0) scale(' +
      zoom.toFixed(4) +
      ') rotateX(' +
      tilt.toFixed(2) +
      'deg) rotateZ(' +
      spin.toFixed(2) +
      'deg) translate3d(0,0,' +
      (-lift).toFixed(1) +
      'px)';

    // drawing: lines draw on, then thin out as the build takes over
    host.style.setProperty('--draw', seg(t, 0, 0.14).toFixed(3));
    plan.style.opacity = String(1 - 0.7 * seg(t, 0.4, 0.6));

    // construction
    rise(parts.plinth, out(seg(t, 0.16, 0.26)));
    rise(parts.plinth2, out(seg(t, 0.2, 0.28)));
    parts.pillars.forEach(function (g, i) {
      rise(g, out(seg(t, 0.24 + i * 0.03, 0.4 + i * 0.03)));
    });
    land(parts.wall, out(seg(t, 0.36, 0.46)), -260);
    land(parts.beam, out(seg(t, 0.42, 0.52)), 260);
    land(parts.roof1, out(seg(t, 0.48, 0.57)), 260);
    land(parts.roof2, out(seg(t, 0.52, 0.6)), 260);
    land(parts.crown, out(seg(t, 0.56, 0.64)), 200);

    // materials fill in from the ground up while the lines fade
    host.style.setProperty('--m1', ease(seg(t, 0.4, 0.56)).toFixed(3));
    host.style.setProperty('--m2', ease(seg(t, 0.5, 0.66)).toFixed(3));
    host.style.setProperty('--m3', ease(seg(t, 0.58, 0.72)).toFixed(3));
    host.style.setProperty('--line', (1 - 0.85 * seg(t, 0.56, 0.76)).toFixed(3));
    parts.lamp.style.opacity = String(ease(seg(t, 0.7, 0.82)));

    // the photograph takes over
    var fade = ease(seg(t, 0.86, 1));
    host.style.opacity = String(1 - fade);
  }

  // mark parts by height band for the material fill
  [parts.plinth, parts.plinth2].concat(parts.pillars).forEach(function (g) {
    g.classList.add('m1');
  });
  [parts.wall, parts.beam].forEach(function (g) {
    g.classList.add('m2');
  });
  [parts.roof1, parts.roof2, parts.crown].forEach(function (g) {
    g.classList.add('m3');
  });

  fit();
  render(0);
  window.addEventListener('resize', fit);

  var freeze = /build=([\d.]+)/.exec(location.hash);
  if (freeze) {
    fit();
    render(parseFloat(freeze[1]));
    return;
  }
  // ---- driving the build: paused on the drawn plan; Play runs it, scrolling scrubs it ----
  var pin = host.closest('.hero-pin');
  var playBtn = document.querySelector('[data-build-play]');
  var scrollBtn = document.querySelector('[data-build-scroll]');
  var REST = 0.15; // the plan is fully drawn here
  var intro = 0; // 0..1, the plan drawing itself on load
  var playT = REST;
  var playing = false;
  var playStart = 0;
  var shown = -1;
  var smooth = REST;
  var raf = 0;

  function scrollT() {
    if (!pin) return REST;
    var r = pin.getBoundingClientRect();
    var len = pin.offsetHeight - window.innerHeight;
    var p = len > 0 ? Math.min(1, Math.max(0, -r.top / len)) : 0;
    return REST + (1 - REST) * p;
  }
  function tick(now) {
    raf = 0;
    if (playing) {
      if (!playStart) playStart = now - ((playT - REST) / (1 - REST)) * (DUR * 0.86);
      playT = Math.min(1, REST + ((now - playStart) / (DUR * 0.86)) * (1 - REST));
      if (playT >= 1) {
        playing = false;
        if (playBtn) playBtn.querySelector('span').textContent = 'Replay';
      }
    }
    var target = Math.max(playT, scrollT());
    smooth += (target - smooth) * (playing ? 1 : 0.14);
    if (Math.abs(target - smooth) < 0.0008) smooth = target;
    var t = intro < 1 ? REST * intro : smooth;
    if (t !== shown) {
      render(t);
      shown = t;
      root.classList.toggle('build-done', t >= 0.99);
    }
    if (playing || intro < 1 || smooth !== target) raf = window.requestAnimationFrame(tick);
  }
  function kick() {
    if (!raf) raf = window.requestAnimationFrame(tick);
  }
  function start() {
    if (start.done) return;
    start.done = true;
    var t0 = 0;
    (function draw(now) {
      if (!t0) t0 = now;
      intro = Math.min(1, (now - t0) / 1400);
      render(REST * intro);
      if (intro < 1) window.requestAnimationFrame(draw);
      else kick();
    })(performance.now());
  }
  if (playBtn) {
    playBtn.addEventListener('click', function () {
      if (playT >= 1 || scrollT() >= 1) {
        playT = REST;
        smooth = REST;
        if (window.scrollY > 0 && pin) window.scrollTo({ top: pin.offsetTop, behavior: 'auto' });
      }
      playing = true;
      playStart = 0;
      playBtn.querySelector('span').textContent = 'Playing';
      kick();
    });
  }
  if (scrollBtn && pin) {
    scrollBtn.addEventListener('click', function () {
      window.scrollTo({
        top: pin.offsetTop + pin.offsetHeight - window.innerHeight,
        behavior: 'smooth'
      });
    });
  }
  window.addEventListener('scroll', kick, { passive: true });

  // wait for the textures (short timeout so a slow network never holds the page)
  var names = [
    'tex-pillar.jpg',
    'tex-frieze.jpg',
    'tex-roof.jpg',
    'tex-om.jpg',
    'tex-granite.jpg',
    'tex-marble.jpg',
    'kalasam.webp',
    'finial.webp'
  ];
  var left = names.length;
  names.forEach(function (n) {
    var i = new Image();
    i.onload = i.onerror = function () {
      if (--left === 0) start();
    };
    i.src = TEX + n;
  });
  window.setTimeout(start, 2000);
})();
