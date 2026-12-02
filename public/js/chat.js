/* Bharatvarsh — lead-collection chat ("Plan your temple")
 *
 * A scripted conversation with fixed questions. No AI: every visitor gets
 * the same questions, and the answers are saved on the server in
 * data/consultations.csv (one column per question) so the team can
 * prepare a plan before calling.
 *
 * To change the questions, edit STEPS below. If you add or rename a `key`,
 * add the same key to CONSULT_FIELDS in server.js.
 */
(function () {
  'use strict';

  var WHATSAPP_NUMBER = '918919915758';

  // ---- The questions --------------------------------------------------
  // type: 'text' | 'tel' | 'choice' (pick one) | 'multi' (pick several)
  var STEPS = [
    {
      key: 'name',
      type: 'text',
      ask: 'Namaste. A few questions, and our architects will prepare initial thoughts for your temple. May I have your name?',
      placeholder: 'Your name'
    },
    {
      key: 'project',
      type: 'choice',
      ask: function (a) {
        return 'Thank you, ' + a.name + '. What would you like us to create?';
      },
      options: [
        'A pooja room',
        'A mandapam',
        'A temple door',
        'A courtyard temple',
        'Tanjore art',
        'Not sure yet'
      ]
    },
    {
      key: 'city',
      type: 'text',
      ask: 'Which city is the home in?',
      placeholder: 'City'
    },
    {
      key: 'home',
      type: 'choice',
      ask: 'What kind of home is it?',
      options: ['Apartment', 'Villa', 'Independent house', 'Farmhouse']
    },
    {
      key: 'stage',
      type: 'choice',
      ask: 'Where is the home today?',
      options: ['Under construction', 'Being renovated', 'Ready, we live here']
    },
    {
      key: 'space',
      type: 'choice',
      ask: 'Roughly how much space is set aside for the temple?',
      options: [
        'A wall or niche',
        'Under 50 sq ft',
        '50–100 sq ft',
        '100+ sq ft or a courtyard',
        'Not sure yet'
      ]
    },
    {
      key: 'style',
      type: 'choice',
      ask: 'Which style speaks to you?',
      options: ['Chettinad', 'Classic Dravidian', 'Contemporary with tradition', 'Show me options']
    },
    {
      key: 'materials',
      type: 'multi',
      ask: 'Which materials would you like? Choose any.',
      options: ['Teak', 'Granite', 'Brass', 'Marble', 'Gold leaf', 'Open to suggestions']
    },
    {
      key: 'deity',
      type: 'text',
      optional: true,
      ask: 'Which deity or tradition is the temple for? (Optional)',
      placeholder: 'e.g. Ganesha, Venkateswara, family deity'
    },
    {
      key: 'timeline',
      type: 'choice',
      ask: 'When would you like it ready?',
      options: ['Within 3 months', '3–6 months', '6–12 months', 'Just planning']
    },
    {
      key: 'budget',
      type: 'choice',
      ask: 'Do you have an investment range in mind?',
      options: ['Prefer to discuss', '₹10–25 lakh', '₹25–50 lakh', '₹50 lakh+']
    },
    {
      key: 'phone',
      type: 'tel',
      ask: 'Where can our architect reach you? Your WhatsApp or phone number, please.',
      placeholder: '+91'
    },
    {
      key: 'callTime',
      type: 'choice',
      ask: 'When is best to call?',
      options: ['Morning', 'Afternoon', 'Evening', 'WhatsApp me first']
    }
  ];

  // Labels used in the summary and the WhatsApp message
  var LABELS = {
    name: 'Name',
    project: 'Looking for',
    city: 'City',
    home: 'Home',
    stage: 'Stage',
    space: 'Space',
    style: 'Style',
    materials: 'Materials',
    deity: 'Deity / tradition',
    timeline: 'Timeline',
    budget: 'Investment',
    phone: 'Phone',
    callTime: 'Best time'
  };

  var PHONE_RE = /^[+\d][\d\s-]{6,17}$/;

  // ---- Small DOM helper (no innerHTML, so visitor text is never treated as HTML) ----
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') node.textContent = attrs[k];
      else if (k === 'class') node.className = attrs[k];
      else if (k.indexOf('on') === 0) node.addEventListener(k.slice(2), attrs[k]);
      else node.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) {
      if (c) node.appendChild(c);
    });
    return node;
  }

  var GOPURAM =
    '<svg class="gopuram" viewBox="0 0 40 46" aria-hidden="true"><circle cx="20" cy="3" r="1.6" /><path d="M20 5v3M15 12h10l-1-4h-8zM12 20h16l-2-8H14zM9 30h22l-3-10H12zM6 42h28l-3-12H9zM3 44h34" /></svg>';

  // ---- Build the launcher + panel ----
  var launcher = el('button', {
    type: 'button',
    class: 'chat-launch',
    'aria-haspopup': 'dialog',
    'aria-controls': 'chatPanel'
  });
  launcher.innerHTML = GOPURAM + '<span>Plan your temple</span>'; // static markup only

  var log = el('div', { class: 'chat__log', 'aria-live': 'polite' });
  var reply = el('div', { class: 'chat__reply' });
  var progress = el('span', { class: 'chat__progress' });
  var progressBar = el('div', { class: 'chat__bar' }, [progress]);

  var closeBtn = el('button', {
    type: 'button',
    class: 'chat__close',
    'aria-label': 'Close',
    text: '×'
  });
  var restartBtn = el('button', {
    type: 'button',
    class: 'chat__restart',
    text: 'Start over'
  });

  var head = el('div', { class: 'chat__head' }, [
    el('div', { class: 'chat__who' }, [
      el('span', { class: 'chat__name', text: 'Bharatvarsh' }),
      el('span', { class: 'chat__sub', text: 'Plan your temple · 2 minutes' })
    ]),
    restartBtn,
    closeBtn
  ]);

  var panel = el(
    'div',
    {
      class: 'chat',
      id: 'chatPanel',
      role: 'dialog',
      'aria-modal': 'false',
      'aria-label': 'Plan your temple',
      hidden: ''
    },
    [head, progressBar, log, reply]
  );

  document.body.appendChild(launcher);
  document.body.appendChild(panel);

  // ---- Conversation state ----
  var answers = {};
  var stepIndex = 0;
  var started = false;
  var finished = false;

  function scrollDown() {
    log.scrollTop = log.scrollHeight;
  }

  function say(text, who) {
    log.appendChild(el('div', { class: 'msg msg--' + (who || 'bot'), text: text }));
    scrollDown();
  }

  function typing(then) {
    var dots = el('div', { class: 'msg msg--bot msg--typing', 'aria-hidden': 'true' }, [
      el('span'),
      el('span'),
      el('span')
    ]);
    log.appendChild(dots);
    scrollDown();
    setTimeout(function () {
      dots.remove();
      then();
    }, 550);
  }

  function setProgress() {
    progress.style.width = Math.round((stepIndex / STEPS.length) * 100) + '%';
  }

  function clearReply() {
    while (reply.firstChild) reply.removeChild(reply.firstChild);
  }

  function ask() {
    setProgress();
    var step = STEPS[stepIndex];
    var q = typeof step.ask === 'function' ? step.ask(answers) : step.ask;
    clearReply();
    typing(function () {
      say(q);
      renderInput(step);
    });
  }

  function answer(value, shown) {
    var step = STEPS[stepIndex];
    answers[step.key] = value;
    say(shown || value || 'Skip', 'me');
    stepIndex += 1;
    if (stepIndex < STEPS.length) ask();
    else finish();
  }

  function renderInput(step) {
    clearReply();

    if (step.type === 'choice') {
      var chips = el('div', { class: 'chips' });
      step.options.forEach(function (opt) {
        chips.appendChild(
          el('button', {
            type: 'button',
            class: 'chip',
            text: opt,
            onclick: function () {
              answer(opt);
            }
          })
        );
      });
      reply.appendChild(chips);
      chips.firstChild.focus({ preventScroll: true });
      return;
    }

    if (step.type === 'multi') {
      var picked = [];
      var multi = el('div', { class: 'chips' });
      var done = el('button', {
        type: 'button',
        class: 'chat__send',
        text: 'Continue',
        disabled: '',
        onclick: function () {
          answer(picked.join(', '));
        }
      });
      step.options.forEach(function (opt) {
        var chip = el('button', {
          type: 'button',
          class: 'chip',
          text: opt,
          'aria-pressed': 'false',
          onclick: function () {
            var i = picked.indexOf(opt);
            if (i === -1) picked.push(opt);
            else picked.splice(i, 1);
            chip.setAttribute('aria-pressed', String(i === -1));
            if (picked.length) done.removeAttribute('disabled');
            else done.setAttribute('disabled', '');
          }
        });
        multi.appendChild(chip);
      });
      reply.appendChild(multi);
      reply.appendChild(done);
      return;
    }

    // text / tel
    var error = el('p', { class: 'chat__error', role: 'alert', hidden: '' });
    var input = el('input', {
      type: step.type === 'tel' ? 'tel' : 'text',
      class: 'chat__input',
      placeholder: step.placeholder || '',
      'aria-label': step.placeholder || 'Your answer',
      autocomplete: step.key === 'name' ? 'name' : step.type === 'tel' ? 'tel' : 'off',
      maxlength: '200'
    });
    var form = el('form', { class: 'chat__form' }, [
      input,
      el('button', { type: 'submit', class: 'chat__send', text: 'Send' })
    ]);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = input.value.trim();
      if (!v && !step.optional) return showErr('Please type your answer.');
      if (step.type === 'tel' && !PHONE_RE.test(v)) return showErr('Please check the number.');
      answer(v);
    });
    function showErr(msg) {
      error.textContent = msg;
      error.hidden = false;
      input.focus();
    }
    reply.appendChild(form);
    if (step.optional) {
      reply.appendChild(
        el('button', {
          type: 'button',
          class: 'chat__skip',
          text: 'Skip',
          onclick: function () {
            answer('', 'Skip');
          }
        })
      );
    }
    reply.appendChild(error);
    input.focus({ preventScroll: true });
  }

  function summaryLines() {
    return STEPS.map(function (s) {
      return answers[s.key] ? LABELS[s.key] + ': ' + answers[s.key] : '';
    }).filter(Boolean);
  }

  function finish() {
    finished = true;
    progress.style.width = '100%';
    clearReply();

    // Save on our server
    var payload = {};
    STEPS.forEach(function (s) {
      payload[s.key] = answers[s.key] || '';
    });
    fetch('/api/consultations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true
    }).catch(function (err) {
      console.warn('Consultation not saved on server', err);
    });

    var when =
      answers.callTime === 'WhatsApp me first'
        ? 'We will message you on WhatsApp first.'
        : 'Our architect will call you in the ' + answers.callTime.toLowerCase() + '.';

    typing(function () {
      say('Thank you, ' + answers.name + '. We have what we need to begin. ' + when);
      var summary = el('div', { class: 'msg msg--bot msg--summary' }, [
        el('strong', { text: 'Your temple brief' })
      ]);
      summaryLines().forEach(function (line) {
        summary.appendChild(el('span', { text: line }));
      });
      log.appendChild(summary);
      scrollDown();

      var text =
        'Namaste. My temple brief from the Bharatvarsh website:\n' + summaryLines().join('\n');
      reply.appendChild(
        el('a', {
          class: 'chat__send chat__send--wa',
          href: 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text),
          target: '_blank',
          rel: 'noopener',
          text: 'Also send on WhatsApp'
        })
      );
    });
  }

  function start() {
    answers = {};
    stepIndex = 0;
    finished = false;
    while (log.firstChild) log.removeChild(log.firstChild);
    ask();
  }

  function open() {
    panel.hidden = false;
    launcher.setAttribute('aria-expanded', 'true');
    document.body.classList.add('chat-open');
    if (!started) {
      started = true;
      start();
    }
  }

  function close() {
    panel.hidden = true;
    launcher.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('chat-open');
    launcher.focus({ preventScroll: true });
  }

  launcher.addEventListener('click', function () {
    if (panel.hidden) open();
    else close();
  });
  closeBtn.addEventListener('click', close);
  restartBtn.addEventListener('click', function () {
    if (
      !finished &&
      stepIndex > 0 &&
      !window.confirm('Start over? Your answers will be cleared.')
    ) {
      return;
    }
    start();
  });
  panel.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') close();
  });
  document.querySelectorAll('.js-open-chat').forEach(function (b) {
    b.addEventListener('click', open);
  });
})();
