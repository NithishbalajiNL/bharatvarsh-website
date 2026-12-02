/* Bharatvarsh Artifacts — page behaviour */
(function () {
  'use strict';

  var WHATSAPP_NUMBER = '918919915758';
  var MESSAGE =
    'Namaste. I would like to know about the artifacts and décor pieces at Bharatvarsh.';

  document.querySelectorAll('.js-wa').forEach(function (a) {
    a.href =
      'https://wa.me/' +
      WHATSAPP_NUMBER +
      '?text=' +
      encodeURIComponent(a.getAttribute('data-msg') || MESSAGE);
  });

  // Each plate's WhatsApp enquiry names the piece
  document.querySelectorAll('.plate').forEach(function (plate) {
    var name = plate.querySelector('.tb__name');
    var no = plate.querySelector('.tb__no');
    if (!name) return;
    plate.style.cursor = 'pointer';
    plate.setAttribute('tabindex', '0');
    plate.setAttribute('role', 'link');
    plate.setAttribute('aria-label', 'Enquire about ' + name.textContent + ' on WhatsApp');
    function go() {
      var text =
        'Namaste. I am interested in the ' +
        name.textContent +
        (no ? ' (' + no.textContent + ')' : '') +
        ' from your Artifacts page.';
      window.open(
        'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text),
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
})();
