/* Bharatvarsh Artifacts — page behaviour */
(function () {
  'use strict';

  var WHATSAPP_NUMBER = '918919915758';
  var MESSAGE = 'Namaste. I would like to know about the artifacts at Bharatvarsh.';

  function wa(text) {
    return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);
  }

  document.querySelectorAll('.js-wa').forEach(function (a) {
    a.href = wa(a.getAttribute('data-msg') || MESSAGE);
  });

  // Tapping a piece opens WhatsApp with that piece named
  document.querySelectorAll('.plates .plate').forEach(function (plate) {
    var name = plate.querySelector('.tb__name');
    var no = plate.querySelector('.tb__no');
    if (!name) return;
    plate.setAttribute('tabindex', '0');
    plate.setAttribute('role', 'link');
    plate.setAttribute('aria-label', 'Ask about ' + name.textContent + ' on WhatsApp');
    function go() {
      window.open(
        wa(
          'Namaste. I am interested in the ' +
            name.textContent +
            (no ? ' (' + no.textContent + ')' : '') +
            ' from your Artifacts page.'
        ),
        '_blank',
        'noopener'
      );
    }
    plate.addEventListener('click', go);
    plate.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') go();
    });
  });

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
      { threshold: 0.1 }
    );
    reveals.forEach(function (el) {
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }
})();
