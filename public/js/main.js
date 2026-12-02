/* Bharatvarsh — site behaviour */
(function () {
  'use strict';

  // ---- Settings ----
  var WHATSAPP_NUMBER = '918919915758';
  var DEFAULT_MESSAGE = 'Namaste. I would like to discuss a commission with Bharatvarsh.';
  var DOOR_DELAY_MS = 1400; // how long the closed door is shown before it opens

  function waLink(text) {
    return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);
  }

  document.querySelectorAll('.js-wa').forEach(function (a) {
    a.href = waLink(a.getAttribute('data-msg') || DEFAULT_MESSAGE);
  });

  // ---- Entrance door: opens by itself, or on any click / key ----
  var door = document.getElementById('door');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var seen = false;
  try {
    seen = sessionStorage.getItem('bv-entered') === '1';
  } catch {
    /* storage unavailable */
  }

  function openDoor() {
    if (door.classList.contains('is-open')) return;
    door.classList.add('is-open');
    document.body.classList.remove('is-entering');
    try {
      sessionStorage.setItem('bv-entered', '1');
    } catch {
      /* storage unavailable */
    }
    setTimeout(function () {
      door.classList.add('is-gone');
    }, 2600);
  }

  if (seen || reduceMotion) {
    door.classList.add('is-gone');
    document.body.classList.remove('is-entering');
  } else {
    setTimeout(openDoor, DOOR_DELAY_MS);
    door.addEventListener('click', openDoor);
    document.addEventListener('keydown', openDoor, { once: true });
  }

  // ---- Full-screen menu (tablet + mobile) ----
  var menu = document.getElementById('menu');
  var toggle = document.getElementById('menuToggle');
  function setMenu(open) {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('menu-open', open);
  }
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

  // ---- Header turns solid after the hero ----
  var header = document.getElementById('header');
  function onScroll() {
    header.classList.toggle('is-solid', window.scrollY > window.innerHeight * 0.75);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---- Testimonials ----
  // Add REAL client words here. The section stays hidden while this list is empty.
  // Example:
  //   { quote: 'Their words...', name: 'Client name', place: 'Jubilee Hills, Hyderabad' },
  var TESTIMONIALS = [];

  var quotesBox = document.getElementById('quotes');
  if (quotesBox && TESTIMONIALS.length) {
    TESTIMONIALS.forEach(function (t) {
      var fig = document.createElement('figure');
      fig.className = 'quote reveal';
      var bq = document.createElement('blockquote');
      bq.textContent = '\u201C' + t.quote + '\u201D';
      var cap = document.createElement('figcaption');
      var nm = document.createElement('strong');
      nm.textContent = t.name;
      cap.appendChild(nm);
      cap.appendChild(document.createTextNode(t.place || ''));
      fig.appendChild(bq);
      fig.appendChild(cap);
      quotesBox.appendChild(fig);
    });
    document.getElementById('testimonials').hidden = false;
  }

  // ---- Reveal on scroll ----
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('is-visible');
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach(function (el) {
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  // ---- Enquiry form: save on server, then open WhatsApp ----
  var form = document.getElementById('leadForm');
  var error = document.getElementById('formError');
  var done = document.getElementById('formDone');

  function showError(text) {
    error.textContent = text;
    error.hidden = false;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(form);
    var lead = {
      name: String(d.get('name') || '').trim(),
      phone: String(d.get('phone') || '').trim(),
      city: String(d.get('city') || '').trim(),
      interest: String(d.get('interest') || ''),
      message: String(d.get('message') || '').trim()
    };

    if (!lead.name || !lead.phone) return showError('Please share your name and phone number.');
    if (!/^[+\d][\d\s-]{6,17}$/.test(lead.phone))
      return showError('Please check the phone number.');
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
})();
