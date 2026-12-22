/* v4 page script: the hero carousel, the "how things feel" switch, the service pointers,
   the birth-date chat, the plot figure and its panel, the one reveal, the floating chat link,
   and the call-back form that is not connected yet. */
(() => {
  const WA = 'https://wa.me/919643653294?text=';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (id) => document.getElementById(id);
  const later = (fn, ms) => (reduce.matches ? fn() : setTimeout(fn, ms));

  /* ---------- Carousel: one photo at a time. Auto-advance waits for hover or focus, stops for good
     after any tap, sleeps while off screen or in a hidden tab, and is off under reduced motion. ---------- */
  const car = document.querySelector('.carousel');
  if (car) {
    const slides = [...car.querySelectorAll('.slide')];
    const dots = [...car.querySelectorAll('.dots button')];
    const pause = car.querySelector('.car-pause');
    const live = $('slides');
    let at = 0, timer = 0, stopped = reduce.matches, hold = false, seen = true;

    const setPaused = (p) => {
      stopped = p;
      pause.setAttribute('aria-pressed', String(p));
      pause.setAttribute('aria-label', p ? 'Play the photos' : 'Pause the photos');
      tick();
    };
    const go = (n, byUser) => {
      at = (n + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('is-on', i === at));
      dots.forEach((d, i) => (i === at ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
      live.setAttribute('aria-live', byUser ? 'polite' : 'off');
      if (byUser) setPaused(true);
    };
    function tick() {
      clearTimeout(timer);
      if (stopped || hold || !seen || document.hidden) return;
      timer = setTimeout(() => { go(at + 1, false); tick(); }, 6000);
    }

    car.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => go(at + Number(b.dataset.step), true)));
    dots.forEach((d, i) => d.addEventListener('click', () => go(i, true)));
    pause.addEventListener('click', () => setPaused(!stopped));
    car.addEventListener('pointerenter', () => { hold = true; tick(); });
    car.addEventListener('pointerleave', () => { hold = false; tick(); });
    car.addEventListener('focusin', () => { hold = true; tick(); });
    car.addEventListener('focusout', () => { hold = false; tick(); });
    car.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(at + (e.key === 'ArrowRight' ? 1 : -1), true); }
    });
    /* A swipe on a touch screen moves one photo */
    let x0 = null;
    live.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') x0 = e.clientX; });
    live.addEventListener('pointerup', (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) go(at + (dx < 0 ? 1 : -1), true);
    });
    slides.forEach((s) => s.querySelector('img').setAttribute('draggable', 'false'));
    document.addEventListener('visibilitychange', tick);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => { seen = e.isIntersecting; tick(); }).observe(car);
    }
    setPaused(stopped);
  }

  /* ---------- What brings you here: the switch swaps six short lines with a quick fade ---------- */
  const areas = document.querySelector('.areas');
  const segs = [...document.querySelectorAll('.seg button')];
  segs.forEach((b) => b.addEventListener('click', () => {
    const mode = b.dataset.mode;
    segs.forEach((s) => s.setAttribute('aria-pressed', String(s === b)));
    if (!areas || areas.dataset.mode === mode) return;
    areas.classList.add('is-swapping');
    later(() => { areas.dataset.mode = mode; areas.classList.remove('is-swapping'); }, 90);
  }));

  /* ---------- Services: one card open at a time; Escape closes it ---------- */
  const cards = [...document.querySelectorAll('.svc')];
  const setOpen = (card, open) => {
    card.classList.toggle('is-open', open);
    card.querySelector('.svc-toggle').setAttribute('aria-expanded', String(open));
  };
  cards.forEach((card) => {
    const btn = card.querySelector('.svc-toggle');
    btn.addEventListener('click', () => {
      const open = !card.classList.contains('is-open');
      cards.forEach((c) => c !== card && c.classList.contains('is-open') && setOpen(c, false));
      setOpen(card, open);
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && card.classList.contains('is-open')) { setOpen(card, false); btn.focus(); }
    });
  });

  /* ---------- The birth-date chat. The date never leaves the page: only the two numbers
     and the tapped answers go into the WhatsApp text, which the visitor can edit before sending.
     Root number: digits of the day, added until one digit. Destiny number: every digit of the date.
     Planets follow the usual Indian numerology table; the client is to confirm the wording. ---------- */
  const log = $('chat-log'), dateForm = $('chat-date'), dob = $('dob'), chips = $('chat-chips'), chatHelp = $('chat-help');
  const PLANET = ['', 'the Sun', 'the Moon', 'Jupiter', 'Rahu', 'Mercury', 'Venus', 'Ketu', 'Saturn', 'Mars'];
  const STEPS = [
    { key: 'topic', q: 'What would you like guidance on?', options: ['Love and marriage', 'Money and career', 'Family and children', 'Studies', 'Health and calm', 'Home and property', 'Just curious'] },
    { key: 'for', q: 'Is it about your home, your business, or you?', options: ['My home', 'My business', 'Me'] },
    { key: 'place', q: 'Where are you?', options: ['Delhi NCR', 'Elsewhere in India', 'Outside India'] },
    { key: 'how', q: 'How would you like to talk?', options: ['WhatsApp', 'A phone call'] },
  ];
  const digitSum = (s) => {
    let n = [...String(s)].reduce((a, c) => a + Number(c), 0);
    while (n > 9) n = [...String(n)].reduce((a, c) => a + Number(c), 0);
    return n;
  };
  let answers = {}, nums = null;

  function add(who, text, small) {
    const li = document.createElement('li');
    li.className = 'msg is-new ' + who;
    li.textContent = text;
    if (small) { const s = document.createElement('small'); s.textContent = small; li.appendChild(s); }
    log.appendChild(li);
    return li;
  }
  const botSay = (text, small, then) => later(() => { add('bot', text, small); if (then) then(); }, 450);

  function ask(i) {
    const s = STEPS[i];
    botSay(s.q, null, () => {
      chips.replaceChildren(...s.options.map((o) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'chip'; b.textContent = o;
        b.addEventListener('click', () => {
          answers[s.key] = o;
          chips.hidden = true; chips.replaceChildren();
          add('me', o);
          if (i + 1 < STEPS.length) ask(i + 1); else finish();
        });
        return b;
      }));
      chips.setAttribute('aria-label', s.q);
      chips.hidden = false;
      chips.firstElementChild.focus({ preventScroll: true });
    });
  }

  function finish() {
    const parts = ['Hello, I would like a free first discussion.', 'Root number ' + nums.root + ', destiny number ' + nums.destiny + '.'];
    /* Health stays out of the prefilled text, the same as the health link above; the visitor can add it. */
    if (answers.topic !== 'Just curious' && answers.topic !== 'Health and calm') parts.push('Topic: ' + answers.topic.toLowerCase() + '.');
    parts.push('For: ' + answers.for.toLowerCase() + '.', 'From: ' + answers.place + '.', answers.how === 'A phone call' ? 'Please call me.' : 'WhatsApp is fine.');
    const text = parts.join(' ');
    botSay('Thank you. The first discussion is free. Here is your message:', text, () => {
      const end = document.createElement('div');
      end.className = 'chat-end';
      const wa = document.createElement('a');
      wa.className = 'btn'; wa.href = WA + encodeURIComponent(text); wa.target = '_blank'; wa.rel = 'noopener';
      wa.textContent = 'Open WhatsApp';
      end.appendChild(wa);
      if (answers.how === 'A phone call') {
        const call = document.createElement('a');
        call.className = 'btn btn--quiet'; call.href = 'tel:+919643653294'; call.textContent = 'Call now';
        end.appendChild(call);
      }
      const again = document.createElement('button');
      again.type = 'button'; again.className = 'link'; again.textContent = 'Start again';
      again.addEventListener('click', restart);
      end.appendChild(again);
      log.after(end);
      wa.focus({ preventScroll: true });
    });
  }

  function restart() {
    answers = {}; nums = null;
    const end = document.querySelector('.chat-end'); if (end) end.remove();
    log.replaceChildren();
    add('bot', 'Hello. What is your date of birth?').classList.remove('is-new');
    dob.value = ''; dateForm.hidden = false; dob.focus();
  }

  if (dateForm) {
    const today = new Date();
    dob.max = today.toISOString().slice(0, 10);
    dateForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = dob.value;
      const y = Number(v.slice(0, 4));
      const bad = !v ? 'Please pick your date of birth.' : new Date(v + 'T00:00') > today ? 'That date is in the future.' : y < 1920 ? 'Please check the year.' : '';
      dob.toggleAttribute('aria-invalid', !!bad);
      chatHelp.textContent = bad;
      chatHelp.classList.toggle('is-error', !!bad);
      if (bad) { dob.focus(); return; }
      const [yy, mm, dd] = v.split('-');
      nums = { root: digitSum(dd), destiny: digitSum(dd + mm + yy) };
      dateForm.hidden = true;
      add('me', new Date(v + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }));
      botSay('Your root number is ' + nums.root + ' and your destiny number is ' + nums.destiny + '.',
        'In Indian numerology, ' + nums.root + ' is linked with ' + PLANET[nums.root] + '. The Jains read it with your full chart.',
        () => ask(0));
    });
  }

  /* ---------- The plot: zone panel kept in step with the Hairline figure ----------
     Same order as plot.js: k = row * 3 + column, north row first, west column first.
     Traditional general guidance; the client is to confirm the wording. */
  const ZONES = [
    ['north-west', 'North-west', 'The zone of air and movement. Guest rooms, and storage that comes and goes.'],
    ['north', 'North', 'Kept light and uncluttered. Traditionally linked with work and new openings.'],
    ['north-east', 'North-east', 'Kept open, low and light. The traditional place for prayer or water.'],
    ['west', 'West', 'A steady zone. Children’s rooms, study or dining.'],
    ['centre', 'Centre', 'The brahmasthan. Kept open, light and free of heavy loads.'],
    ['east', 'East', 'Where the morning sun enters. Kept open for light and air.'],
    ['south-west', 'South-west', 'Kept heaviest and highest. The master bedroom, the owner’s seat.'],
    ['south', 'South', 'Kept solid and heavier. Bedrooms and storage.'],
    ['south-east', 'South-east', 'The zone of fire. The traditional place for the kitchen.'],
  ];
  const buttons = [...document.querySelectorAll('.picker button')];
  const body = document.querySelector('.zone-body');
  let shown = -1, wait = 0, swap = 0, handle = null;

  function fill(k) {
    const [key, name, text] = ZONES[k];
    $('zone-name').textContent = name;
    $('zone-text').textContent = text;
    const ask = $('zone-ask');
    ask.textContent = 'Ask about the ' + key + ' of my home';
    ask.href = WA + encodeURIComponent('Hello, I have a question about the ' + key + ' of my home.');
    body.classList.remove('is-swapping');
  }
  function show(k) {
    clearTimeout(wait);
    if (k < 0 || k === shown) return;
    shown = k;
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === k)));
    clearTimeout(swap);
    if (reduce.matches) return fill(k);
    body.classList.add('is-swapping');
    swap = setTimeout(() => fill(k), 80);
  }
  buttons.forEach((b) => b.addEventListener('click', () => {
    const k = Number(b.dataset.k);
    if (handle && handle.pick) handle.pick(k);
    show(k);
  }));

  const stage = $('plot');
  window.hairline = (figure) => {
    if (!stage || !window.HL || handle) return;
    HL.inject(document);
    stage.setAttribute('data-hairline', figure.name);
    stage.setAttribute('role', 'img');
    stage.setAttribute('aria-label', figure.means);
    const svg = HL.mk('svg', { viewBox: '0 0 400 320', 'aria-hidden': 'true' }, stage);
    let text = '';
    const read = {
      get textContent() { return text; },
      set textContent(v) {
        text = v == null ? '' : String(v);
        const k = ZONES.findIndex((z) => z[0] === text);
        clearTimeout(wait);
        if (k >= 0) wait = setTimeout(() => show(k), 140);
      },
    };
    handle = figure.mount({ stage, svg, read }, figure.range[1]);
  };

  /* ---------- The one reveal: each block rises 8px once as it arrives ---------- */
  const blocks = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -10% 0px' });
    blocks.forEach((el) => io.observe(el));
  } else blocks.forEach((el) => el.classList.add('is-in'));

  /* ---------- Chat with us: shows once the first screen is passed, steps aside at the contact block ---------- */
  const float = document.querySelector('.wa-float');
  const hero = document.querySelector('.hero');
  const asides = [$('chat'), $('contact')].filter(Boolean);
  if (float && hero && 'IntersectionObserver' in window) {
    let past = false;
    const near = new Set();
    const upd = () => float.classList.toggle('is-shown', past && near.size === 0);
    new IntersectionObserver(([e]) => { past = !e.isIntersecting && e.boundingClientRect.top < 0; upd(); }, { rootMargin: '-80px 0px 0px 0px' }).observe(hero);
    /* The chat and the contact block are lead tools of their own, so the pill steps aside while either is on screen */
    const io2 = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? near.add(e.target) : near.delete(e.target))); upd(); }, { rootMargin: '-80px 0px -25% 0px' });
    asides.forEach((el) => io2.observe(el));
  } else if (float) float.classList.add('is-shown');

  /* ---------- The call-back form posts nowhere yet, and says so ---------- */
  document.querySelectorAll('form[data-endpoint]').forEach((form) => {
    const help = form.querySelector('.help');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let bad = null;
      form.querySelectorAll('input').forEach((f) => {
        f.value = f.type === 'tel' ? f.value.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '') : f.value.trim();
        const ok = f.checkValidity();
        f.toggleAttribute('aria-invalid', !ok);
        if (ok) f.removeAttribute('aria-describedby');
        else { f.setAttribute('aria-describedby', help.id); bad = bad || f; }
      });
      help.classList.toggle('is-error', !!bad);
      if (bad) {
        help.textContent = bad.type === 'tel' ? 'Write the mobile number as 10 digits.' : 'Please write your name.';
        bad.focus();
        return;
      }
      if (!form.dataset.endpoint) {
        help.textContent = 'Nothing was sent: this preview form is not connected yet. Please WhatsApp or call instead.';
        return;
      }
      fetch(form.dataset.endpoint, { method: 'POST', body: new FormData(form) })
        .then((r) => { help.textContent = r.ok ? 'Thank you. Your request was sent.' : 'That did not go through. Please WhatsApp or call instead.'; })
        .catch(() => { help.textContent = 'That did not go through. Please WhatsApp or call instead.'; });
    });
  });
})();
