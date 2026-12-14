/* Bharatvarsh — site behaviour (home temples + artifacts pages) */
(function () {
  'use strict';

  // ---- Settings -------------------------------------------------------
  var WHATSAPP_NUMBER = '918919915758';
  var DEFAULT_MESSAGE = 'Namaste. I would like to discuss a commission with Bharatvarsh.';

  // ---- Testimonials ---------------------------------------------------
  // Add REAL client words only, exactly as the client said or wrote them.
  // The "In Their Words" section stays hidden while this list is empty.
  // Example:
  //   {
  //     quote: 'Their words, as they said them.',
  //     name: 'Client name',
  //     place: 'Jubilee Hills, Hyderabad',
  //     project: 'Pooja room'
  //   },
  var TESTIMONIALS = [];

  var root = document.documentElement;
  var body = document.body;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function $$(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }

  // ---- WhatsApp links: each can carry its own message in data-msg -------
  function waLink(text) {
    return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);
  }
  var pageMessage = body.getAttribute('data-wa') || DEFAULT_MESSAGE;
  $$('.js-wa').forEach(function (a) {
    a.href = waLink(a.getAttribute('data-msg') || pageMessage);
  });

  $$('.js-year').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  // ---- Entrance door: plays by itself (CSS); a click or key skips it ------
  var door = document.getElementById('door');
  if (door && !root.classList.contains('door-done')) {
    var skipDoor = function () {
      door.classList.add('is-skip');
      root.style.setProperty('--door-delay', '0.35s');
    };
    door.addEventListener('click', skipDoor);
    document.addEventListener('keydown', skipDoor, { once: true });
    door.addEventListener('animationend', function (e) {
      if (e.target === door) root.classList.add('door-done');
    });
  }

  // ---- Scroll: header, progress line, parallax, process line ------------
  var header = document.getElementById('header');
  var progress = document.getElementById('progress');
  var parallaxEls = reduceMotion ? [] : $$('[data-parallax]');
  var steps = document.querySelector('[data-steps]');
  var stepEls = steps ? $$('.step', steps) : [];
  var lastY = window.scrollY;
  var ticking = false;

  function onScroll() {
    ticking = false;
    var y = window.scrollY;
    var vh = window.innerHeight;

    if (header) {
      header.classList.toggle('is-solid', y > 40);
      var goingDown = y > lastY + 4;
      var goingUp = y < lastY - 4;
      if (goingDown && y > vh * 0.7 && !body.classList.contains('menu-open')) {
        header.classList.add('is-hidden');
      } else if (goingUp || y < vh * 0.7) {
        header.classList.remove('is-hidden');
      }
    }
    if (Math.abs(y - lastY) > 4 || y < 10) lastY = y;

    if (progress) {
      var max = document.documentElement.scrollHeight - vh;
      progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    }

    parallaxEls.forEach(function (img) {
      var box = img.closest('section') || img.parentElement;
      var r = box.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var speed = parseFloat(img.getAttribute('data-parallax')) || 0.08;
      var offset = (r.top + r.height / 2 - vh / 2) * -speed;
      img.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0) scale(1.14)';
    });

    if (steps) {
      var sr = steps.getBoundingClientRect();
      var p = (vh * 0.62 - sr.top) / sr.height;
      steps.style.setProperty('--p', String(Math.max(0, Math.min(1, p)).toFixed(3)));
      stepEls.forEach(function (s) {
        s.classList.toggle('is-lit', s.getBoundingClientRect().top < vh * 0.62);
      });
    }
  }
  window.addEventListener(
    'scroll',
    function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(onScroll);
      }
    },
    { passive: true }
  );
  window.addEventListener('resize', onScroll);
  onScroll();

  // ---- Full-screen menu ---------------------------------------------------
  var menu = document.getElementById('menu');
  var toggle = document.getElementById('menuToggle');
  if (menu && toggle) {
    var setMenu = function (open) {
      menu.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      body.classList.toggle('menu-open', open);
      if (open && header) header.classList.remove('is-hidden');
    };
    toggle.addEventListener('click', function () {
      setMenu(menu.hidden);
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) {
        setMenu(false);
        toggle.focus();
      }
    });
  }

  // ---- Reveal on scroll ---------------------------------------------------
  $$('[data-stagger]').forEach(function (group) {
    var mod = parseInt(group.getAttribute('data-stagger'), 10) || 99;
    Array.prototype.forEach.call(group.children, function (child, i) {
      child.style.setProperty('--i', String(i % mod));
    });
  });
  var revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    root.classList.add('reveal-on');
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('is-in');
            io.unobserve(en.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('is-in');
    });
  }

  // ---- Highlight the nav item for the section in view -----------------------
  var navLinks = $$('.nav a[href^="#"]');
  if (navLinks.length && 'IntersectionObserver' in window) {
    var byId = {};
    navLinks.forEach(function (a) {
      byId[a.getAttribute('href').slice(1)] = a;
    });
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          var link = byId[en.target.id];
          if (!link) return;
          if (en.isIntersecting) {
            navLinks.forEach(function (a) {
              a.removeAttribute('aria-current');
            });
            link.setAttribute('aria-current', 'true');
          } else if (link.getAttribute('aria-current')) {
            link.removeAttribute('aria-current');
          }
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    Object.keys(byId).forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) spy.observe(sec);
    });
  }

  // ---- Darshan gallery: more works + lightbox --------------------------------
  var moreBtn = document.getElementById('worksMore');
  if (moreBtn) {
    moreBtn.addEventListener('click', function () {
      $$('.gallery__item.is-extra').forEach(function (el, i) {
        el.style.setProperty('--i', String(i));
        el.classList.add('is-in');
        el.hidden = false;
      });
      moreBtn.parentElement.hidden = true;
    });
  }

  var gallery = document.querySelector('[data-gallery]');
  var lightbox = document.getElementById('lightbox');
  if (gallery && lightbox && typeof lightbox.showModal === 'function') {
    var lbImg = lightbox.querySelector('.lightbox__img');
    var lbCap = lightbox.querySelector('.lightbox__cap');
    var lbCount = lightbox.querySelector('.lightbox__count');
    var current = 0;
    var shown = function () {
      return $$('.gallery__item', gallery).filter(function (it) {
        return !it.hidden;
      });
    };
    var show = function (index) {
      var list = shown();
      current = (index + list.length) % list.length;
      var item = list[current];
      var src = item.getAttribute('data-full');
      lbImg.classList.add('is-swapping');
      var pre = new Image();
      pre.onload = function () {
        lbImg.src = src;
        lbImg.alt = item.querySelector('img').alt;
        lbImg.classList.remove('is-swapping');
      };
      pre.src = src;
      lbCap.textContent = item.getAttribute('data-caption') || '';
      lbCount.textContent = current + 1 + ' / ' + list.length;
    };
    gallery.addEventListener('click', function (e) {
      var item = e.target.closest('.gallery__item');
      if (!item) return;
      show(shown().indexOf(item));
      lightbox.showModal();
      body.classList.add('lb-open');
    });
    lightbox.querySelector('.lightbox__prev').addEventListener('click', function () {
      show(current - 1);
    });
    lightbox.querySelector('.lightbox__next').addEventListener('click', function () {
      show(current + 1);
    });
    lightbox.querySelector('.lightbox__close').addEventListener('click', function () {
      lightbox.close();
    });
    lightbox.addEventListener('close', function () {
      body.classList.remove('lb-open');
    });
    lightbox.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(current - 1);
      if (e.key === 'ArrowRight') show(current + 1);
    });
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox || e.target.classList.contains('lightbox__stage')) {
        lightbox.close();
      }
    });
    var touchX = null;
    lightbox.addEventListener(
      'touchstart',
      function (e) {
        touchX = e.touches[0].clientX;
      },
      { passive: true }
    );
    lightbox.addEventListener('touchend', function (e) {
      if (touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
      touchX = null;
    });
  }

  // ---- Artifacts collection: filter by kind ------------------------------------
  var filterBtns = $$('[data-filter]');
  if (filterBtns.length) {
    var pieces = $$('.piece');
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var kind = btn.getAttribute('data-filter');
        filterBtns.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', String(on));
        });
        var shown = 0;
        pieces.forEach(function (piece) {
          var show = kind === 'all' || piece.getAttribute('data-cat') === kind;
          piece.hidden = !show;
          piece.classList.remove('is-shown');
          if (show) {
            piece.classList.add('is-in');
            piece.style.setProperty('--i', String(shown % 4));
            void piece.offsetWidth; // restart the entrance animation
            piece.classList.add('is-shown');
            shown += 1;
          }
        });
      });
    });
  }

  // ---- Craft: choose a material to see it closer ----------------------------
  var stage = document.querySelector('[data-stage]');
  if (stage) {
    var shots = $$('[data-shot]', stage);
    var materials = $$('[data-material]');
    var caption = document.getElementById('craftCaption');
    var setShot = function (key, text) {
      shots.forEach(function (s) {
        s.classList.toggle('is-active', s.getAttribute('data-shot') === key);
      });
      materials.forEach(function (m) {
        var on = m.getAttribute('data-material') === key;
        m.classList.toggle('is-active', on);
        m.querySelector('button').setAttribute('aria-pressed', String(on));
      });
      if (caption && text) caption.textContent = text;
    };
    materials.forEach(function (m) {
      var key = m.getAttribute('data-material');
      var text = m.getAttribute('data-caption');
      var btn = m.querySelector('button');
      btn.addEventListener('click', function () {
        setShot(key, text);
      });
      btn.addEventListener('focus', function () {
        setShot(key, text);
      });
      if (finePointer) {
        btn.addEventListener('mouseenter', function () {
          setShot(key, text);
        });
      }
    });
  }

  // ---- Tanjore sanctum: the visitor's pointer becomes a lamp -----------------
  if (finePointer && !reduceMotion) {
    $$('[data-lamplight]').forEach(function (section) {
      section.addEventListener('pointermove', function (e) {
        var r = section.getBoundingClientRect();
        section.style.setProperty('--mx', e.clientX - r.left + 'px');
        section.style.setProperty('--my', e.clientY - r.top + 'px');
      });
    });
  }

  // ---- Testimonials ------------------------------------------------------------
  var voices = document.getElementById('voices');
  if (voices && TESTIMONIALS.length) {
    var stageEl = document.getElementById('voicesStage');
    var dotsEl = document.getElementById('voicesDots');
    var figures = [];
    var dots = [];
    var active = 0;
    var timer = null;
    var go = function (i) {
      active = (i + figures.length) % figures.length;
      figures.forEach(function (f, n) {
        f.classList.toggle('is-active', n === active);
        f.setAttribute('aria-hidden', String(n !== active));
      });
      dots.forEach(function (d, n) {
        d.setAttribute('aria-current', String(n === active));
      });
    };
    var play = function () {
      if (reduceMotion || figures.length < 2) return;
      window.clearInterval(timer);
      timer = window.setInterval(function () {
        go(active + 1);
      }, 7000);
    };
    TESTIMONIALS.forEach(function (t, i) {
      var fig = document.createElement('figure');
      fig.className = 'voice';
      var bq = document.createElement('blockquote');
      bq.textContent = '“' + t.quote + '”';
      var cap = document.createElement('figcaption');
      cap.textContent = t.name;
      var meta = document.createElement('span');
      meta.textContent = [t.project, t.place].filter(Boolean).join(' · ');
      cap.appendChild(meta);
      fig.appendChild(bq);
      fig.appendChild(cap);
      stageEl.appendChild(fig);
      figures.push(fig);
      if (TESTIMONIALS.length > 1) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', 'Show words from ' + t.name);
        dot.addEventListener('click', function () {
          go(i);
          play();
        });
        dotsEl.appendChild(dot);
        dots.push(dot);
      }
    });
    voices.addEventListener('mouseenter', function () {
      window.clearInterval(timer);
    });
    voices.addEventListener('mouseleave', play);
    voices.hidden = false;
    go(0);
    play();
  }

  // ---- Callback form: save on our server, then open WhatsApp -------------------
  var form = document.getElementById('leadForm');
  if (form) {
    var error = document.getElementById('formError');
    var done = document.getElementById('formDone');
    var showError = function (text) {
      error.textContent = text;
      error.hidden = false;
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var lead = {
        name: String(d.get('name') || '').trim(),
        phone: String(d.get('phone') || '').trim(),
        city: String(d.get('city') || '').trim(),
        interest: [d.get('role'), d.get('firm'), d.get('interest')]
          .map(function (v) {
            return String(v || '').trim();
          })
          .filter(Boolean)
          .join(' · '),
        message: String(d.get('message') || '').trim()
      };

      if (!lead.name || !lead.phone) return showError('Please share your name and phone number.');
      if (!/^[+\d][\d\s-]{6,17}$/.test(lead.phone)) {
        return showError('Please check the phone number.');
      }
      error.hidden = true;

      fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(lead),
        keepalive: true
      }).catch(function (err) {
        console.warn('Enquiry not saved on server', err);
      });

      var msg = [
        'Namaste. I would like to request a private consultation.',
        'Name: ' + lead.name,
        'Phone: ' + lead.phone,
        lead.city ? 'City: ' + lead.city : '',
        'Interest: ' + lead.interest,
        lead.message ? 'Message: ' + lead.message : ''
      ]
        .filter(Boolean)
        .join('\n');

      // Must open inside the click, or browsers block the new tab
      window.open(waLink(msg), '_blank', 'noopener');

      form.hidden = true;
      done.hidden = false;
    });
  }
})();
