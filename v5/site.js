/* v5 page script: the page presents itself.
   One small engine, player(), runs every part that moves by itself. A part plays only while it is on screen,
   the tab is visible and motion is on; it waits while a mouse rests on it or keyboard focus is inside it;
   a tap stops that part until the reader leaves it and comes back. On top of the engine: the motion switch
   in the header, the page tour, the example chat, and the parts kept from v4 (the chat itself, the plot
   panel, the floating link and the call-back form that is not connected yet). */
(() => {
  const WA = 'https://wa.me/919643653294?text=';
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (id) => document.getElementById(id);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const later = (fn, ms) => (reduce.matches ? fn() : setTimeout(fn, ms));
  /* Restart a CSS animation: drop the class, force a layout, add it back */
  const restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  /* The thin timing line of a part: it fills over the part's wait, and only while the part is playing */
  const timing = (el) => (on, ms) => {
    el.style.setProperty('--t', ms + 'ms');
    if (on) restart(el, 'is-timing'); else el.classList.remove('is-timing');
  };

  /* ---------- Motion: one switch for every moving part. Off under reduced motion; remembered on this device. ---------- */
  let saved = null;
  try { saved = localStorage.getItem('vfhl-motion'); } catch (e) { /* storage blocked: start from the default */ }
  const Motion = { on: !reduce.matches && saved !== 'off', touring: false, tourPaused: false, players: new Set() };
  /* While the tour runs, its own pause button decides; otherwise the switch in the header does */
  const live = () => (Motion.touring ? !Motion.tourPaused : Motion.on);
  const motionBtn = $('motion');
  let wakeDemo = () => {};
  function syncMotion() {
    root.classList.toggle('is-still', !live());
    if (motionBtn) motionBtn.setAttribute('aria-pressed', String(!Motion.on));
    Motion.players.forEach((p) => p.run());
    wakeDemo();
  }
  if (motionBtn) motionBtn.addEventListener('click', () => {
    Motion.on = !Motion.on;
    try { localStorage.setItem('vfhl-motion', Motion.on ? 'on' : 'off'); } catch (e) { /* not remembered, still works */ }
    syncMotion();
  });

  /* ---------- player(): the engine. step() runs every ms while the part is on screen and free to play. ---------- */
  function player(el, { ms, step, onTiming, band = '-20% 0px -20% 0px' }) {
    let timer = 0, seen = false, held = false, soft = false, hard = false;
    const p = {
      ms,
      busy: () => seen && !hard && !soft && (!held || Motion.touring) && !document.hidden && live(),
      run() {
        clearTimeout(timer);
        const go = p.busy();
        if (onTiming) onTiming(go, p.ms);
        if (go) timer = setTimeout(() => { step(); p.run(); }, p.ms);
      },
      /* stop(): a tap stops the part until the reader comes back to it; stop(true) is a pause button, kept until play */
      stop(forGood) { if (forGood) hard = true; else soft = true; p.run(); },
      free(all) { soft = false; if (all) hard = false; p.run(); },
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => {
        if (seen && !e.isIntersecting) soft = false;
        seen = e.isIntersecting;
        p.run();
      }, { rootMargin: band }).observe(el);
    }
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { held = true; p.run(); } });
    el.addEventListener('pointerleave', () => { if (held) { held = false; p.run(); } });
    el.addEventListener('focusin', () => { held = true; p.run(); });
    el.addEventListener('focusout', (e) => { if (!el.contains(e.relatedTarget)) { held = false; p.run(); } });
    Motion.players.add(p);
    return p;
  }
  document.addEventListener('visibilitychange', () => Motion.players.forEach((p) => p.run()));

  /* Split a heading into words, so each can rise from behind its own line */
  function splitWords(el, cls) {
    const words = el.textContent.trim().split(/\s+/);
    const parts = [];
    words.forEach((w, i) => {
      if (i) parts.push(document.createTextNode(' '));
      const s = document.createElement('span');
      if (cls) { s.className = cls; s.textContent = w; s.style.setProperty('--w', i); }
      else {
        s.className = 'w';
        const inner = document.createElement('span');
        inner.textContent = w; inner.style.setProperty('--w', i);
        s.appendChild(inner);
      }
      parts.push(s);
    });
    el.replaceChildren(...parts);
  }
  document.querySelectorAll('[data-split]').forEach((h) => splitWords(h));

  /* ---------- Carousel: one photo at a time; its dot fills while it waits; the pause button holds it ---------- */
  const car = document.querySelector('.carousel');
  if (car) {
    const slides = [...car.querySelectorAll('.slide')];
    const dots = [...car.querySelectorAll('.dots button')];
    const pause = car.querySelector('.car-pause');
    const strip = $('slides');
    let at = 0;
    const go = (n, byUser) => {
      at = (n + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('is-on', i === at));
      dots.forEach((d, i) => (i === at ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
      strip.setAttribute('aria-live', byUser ? 'polite' : 'off');
      if (byUser) P.stop();
    };
    const P = player(car, { ms: 6000, step: () => go(at + 1), onTiming: timing(car), band: '0px' });
    car.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => go(at + Number(b.dataset.step), true)));
    dots.forEach((d, i) => d.addEventListener('click', () => go(i, true)));
    pause.addEventListener('click', () => {
      const paused = pause.getAttribute('aria-pressed') !== 'true';
      pause.setAttribute('aria-pressed', String(paused));
      if (paused) P.stop(true); else P.free(true);
    });
    car.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(at + (e.key === 'ArrowRight' ? 1 : -1), true); }
    });
    let x0 = null;
    strip.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') x0 = e.clientX; });
    strip.addEventListener('pointerup', (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) go(at + (dx < 0 ? 1 : -1), true);
    });
    slides.forEach((s) => s.querySelector('img').setAttribute('draggable', 'false'));
  }

  /* ---------- What brings you here: the switch flips by itself; the six lines change one after another ---------- */
  const areasShow = document.querySelector('.areas-show');
  if (areasShow) {
    const areas = areasShow.querySelector('.areas');
    const seg = areasShow.querySelector('.seg');
    const segs = [...seg.querySelectorAll('button')];
    [...areas.children].forEach((li, i) => li.style.setProperty('--k', i));
    let swapT = 0;
    const setMode = (mode) => {
      segs.forEach((s) => s.setAttribute('aria-pressed', String(s.dataset.mode === mode)));
      if (areas.dataset.mode === mode) return;
      clearTimeout(swapT);
      areas.classList.add('is-swapping');
      swapT = later(() => { areas.dataset.mode = mode; areas.classList.remove('is-swapping'); }, 280);
    };
    const AP = player(areasShow, { ms: 4500, step: () => setMode(areas.dataset.mode === 'better' ? 'stuck' : 'better'), onTiming: timing(seg) });
    segs.forEach((b) => b.addEventListener('click', () => { setMode(b.dataset.mode); AP.stop(); }));
  }

  /* ---------- Services: tabs that play in turn. Arrow keys, Home and End move between them. ---------- */
  const svcShow = document.querySelector('.svc-show');
  if (svcShow) {
    const list = svcShow.querySelector('.svc-list');
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const panels = tabs.map((t) => $(t.getAttribute('aria-controls')));
    let cur = 0;
    const pick = (n, byUser, focus) => {
      cur = (n + tabs.length) % tabs.length;
      tabs.forEach((t, i) => { t.setAttribute('aria-selected', String(i === cur)); t.tabIndex = i === cur ? 0 : -1; });
      panels.forEach((p, i) => p.classList.toggle('is-on', i === cur));
      /* On phones the names scroll sideways: bring the chosen one to the middle without moving the page */
      if (list.scrollWidth > list.clientWidth + 1) {
        const t = tabs[cur];
        list.scrollTo({ left: t.offsetLeft - (list.clientWidth - t.offsetWidth) / 2, behavior: reduce.matches ? 'auto' : 'smooth' });
      }
      if (focus) tabs[cur].focus();
      if (byUser) SP.stop();
    };
    const SP = player(svcShow, { ms: 5000, step: () => pick(cur + 1), onTiming: timing(svcShow) });
    tabs.forEach((t, i) => t.addEventListener('click', () => pick(i, true)));
    list.addEventListener('keydown', (e) => {
      const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (k) { e.preventDefault(); pick(cur + k, true, true); }
      else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); pick(e.key === 'Home' ? 0 : tabs.length - 1, true, true); }
    });
  }

  /* ---------- The birth-date chat. The date never leaves the page: only the two numbers
     and the tapped answers go into the WhatsApp text, which the visitor can edit before sending.
     Root number: digits of the day, added until one digit. Destiny number: every digit of the date.
     Planets follow the usual Indian numerology table; the client is to confirm the wording. ---------- */
  const chatBox = $('chat-box'), log = $('chat-log'), dateForm = $('chat-date'), dob = $('dob'), chips = $('chat-chips'), chatHelp = $('chat-help');
  const demoTag = $('demo-tag'), demoTry = $('demo-try');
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
  const numsOf = (v) => { const [yy, mm, dd] = v.split('-'); return { root: digitSum(dd), destiny: digitSum(dd + mm + yy) }; };
  const numbersLine = (n) => ['Your root number is ' + n.root + ' and your destiny number is ' + n.destiny + '.',
    'In Indian numerology, ' + n.root + ' is linked with ' + PLANET[n.root] + '. The Jains read it with your full chart.'];
  function messageText(n, a) {
    const parts = ['Hello, I would like a free first discussion.', 'Root number ' + n.root + ', destiny number ' + n.destiny + '.'];
    /* Health stays out of the prefilled text, the same as the health link above; the visitor can add it. */
    if (a.topic !== 'Just curious' && a.topic !== 'Health and calm') parts.push('Topic: ' + a.topic.toLowerCase() + '.');
    parts.push('For: ' + a.for.toLowerCase() + '.', 'From: ' + a.place + '.', a.how === 'A phone call' ? 'Please call me.' : 'WhatsApp is fine.');
    return parts.join(' ');
  }
  let answers = {}, nums = null, session = 0;
  /* The chat has a fixed height: each new message scrolls its own list to the bottom, never the page */
  const toEnd = () => { log.scrollTop = log.scrollHeight; };

  function add(who, text, small) {
    const li = document.createElement('li');
    li.className = 'msg is-new ' + who;
    li.textContent = text;
    if (small) { const s = document.createElement('small'); s.textContent = small; li.appendChild(s); }
    log.appendChild(li); toEnd();
    return li;
  }
  /* Three dots while the reply is being "written"; hidden from screen readers, which hear the reply itself */
  function typing() {
    const li = document.createElement('li');
    li.className = 'msg bot typing is-new';
    li.setAttribute('aria-hidden', 'true');
    for (let d = 0; d < 3; d++) { const i = document.createElement('i'); i.style.setProperty('--d', d); li.appendChild(i); }
    log.appendChild(li); toEnd();
    return li;
  }
  function botSay(text, small, then) {
    const s = session;
    if (reduce.matches) { add('bot', text, small); if (then) then(); return; }
    const t = typing();
    setTimeout(() => { t.remove(); if (s !== session) return; add('bot', text, small); if (then) then(); }, 700);
  }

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
      chips.hidden = false; toEnd();
      chips.firstElementChild.focus({ preventScroll: true });
    });
  }

  function finish() {
    const text = messageText(nums, answers);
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
      again.addEventListener('click', restartChat);
      end.appendChild(again);
      log.after(end); toEnd();
      wa.focus({ preventScroll: true });
    });
  }

  function clearChat() {
    session++;
    answers = {}; nums = null;
    const end = chatBox.querySelector('.chat-end'); if (end) end.remove();
    chips.hidden = true; chips.replaceChildren();
    log.replaceChildren();
  }
  function restartChat() {
    clearChat();
    add('bot', 'Hello. What is your date of birth?').classList.remove('is-new');
    dob.value = ''; dateForm.hidden = false; dob.focus();
  }

  /* The example: on first arrival the chat plays one made-up visitor, marked as an example, then hands over.
     A tap anywhere in the chat, or the button, hands over at once. The tour may play it again. */
  const EXAMPLE = { date: '1990-03-12', shown: '12 March 1990', a: { topic: 'Money and career', for: 'My business', place: 'Delhi NCR', how: 'WhatsApp' } };
  let demo = 'idle', demoRun = 0, chatSeen = false;
  const chatFree = () => chatSeen && !document.hidden && live();
  async function gate(run) { while (run === demoRun && !chatFree()) await sleep(250); return run === demoRun; }
  async function say(run, who, text, small, pause) {
    if (!(await gate(run))) return false;
    if (who === 'bot' && !reduce.matches) {
      const t = typing(); await sleep(800); t.remove();
      if (run !== demoRun) return false;
    }
    add(who, text, small);
    await sleep(pause);
    return run === demoRun;
  }
  async function playDemo() {
    if (demo !== 'idle' || !chatBox) return;
    demo = 'playing';
    const run = ++demoRun;
    clearChat();
    demoTag.hidden = false; demoTry.hidden = false; dateForm.hidden = true; chatHelp.textContent = '';
    log.setAttribute('aria-live', 'off');
    add('bot', 'Hello. What is your date of birth?').classList.remove('is-new');
    const n = numsOf(EXAMPLE.date), a = EXAMPLE.a, [line, note] = numbersLine(n);
    if (!(await say(run, 'me', EXAMPLE.shown, 'An example date', 900))) return;
    if (!(await say(run, 'bot', line, note, 1400))) return;
    for (const s of STEPS) {
      if (!(await say(run, 'bot', s.q, null, 300))) return;
      chips.classList.add('is-demo');
      chips.setAttribute('aria-hidden', 'true');
      chips.replaceChildren(...s.options.map((o) => { const c = document.createElement('span'); c.className = 'chip'; c.textContent = o; return c; }));
      chips.hidden = false; toEnd();
      if (!(await gate(run))) return;
      await sleep(1000); if (run !== demoRun) return;
      const chosen = [...chips.children].find((c) => c.textContent === a[s.key]);
      if (chosen) chosen.classList.add('is-pick');
      await sleep(500); if (run !== demoRun) return;
      chips.hidden = true; chips.replaceChildren();
      if (!(await say(run, 'me', a[s.key], null, 400))) return;
    }
    if (!(await say(run, 'bot', 'Thank you. The first discussion is free. Here is your message:', messageText(n, a), 4000))) return;
    endDemo(false);
  }
  function endDemo(byUser) {
    demoRun++;
    demo = byUser ? 'off' : 'done';
    clearChat();
    demoTag.hidden = true; demoTry.hidden = true;
    chips.classList.remove('is-demo'); chips.removeAttribute('aria-hidden');
    add('bot', byUser ? 'Hello. What is your date of birth?' : 'That was an example. Now yours: what is your date of birth?').classList.toggle('is-new', !byUser);
    log.setAttribute('aria-live', 'polite');
    dateForm.hidden = false;
  }
  wakeDemo = () => { if (chatSeen && demo === 'idle' && live()) playDemo(); };

  if (chatBox && dateForm) {
    const takeOver = () => { if (demo !== 'playing') return; endDemo(true); dob.focus({ preventScroll: true }); };
    chatBox.addEventListener('pointerdown', takeOver);
    demoTry.addEventListener('click', takeOver);
    dob.addEventListener('focus', () => { if (demo === 'idle') demo = 'off'; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => { chatSeen = e.isIntersecting; wakeDemo(); }, { rootMargin: '-20% 0px -20% 0px' }).observe(chatBox);
    }

    const today = new Date();
    dob.max = today.toISOString().slice(0, 10);
    dateForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (demo === 'idle') demo = 'off';
      const v = dob.value;
      const y = Number(v.slice(0, 4));
      const bad = !v ? 'Please pick your date of birth.' : new Date(v + 'T00:00') > today ? 'That date is in the future.' : y < 1920 ? 'Please check the year.' : '';
      dob.toggleAttribute('aria-invalid', !!bad);
      chatHelp.textContent = bad;
      chatHelp.classList.toggle('is-error', !!bad);
      if (bad) { dob.focus(); return; }
      nums = numsOf(v);
      dateForm.hidden = true;
      add('me', new Date(v + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }));
      const [line, note] = numbersLine(nums);
      botSay(line, note, () => ask(0));
    });
  }

  /* ---------- The plot: zone panel kept in step with the Hairline figure; it walks the zones by itself ----------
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
  const zoneBox = document.querySelector('.zone');
  let shown = -1, wait = 0, swap = 0, handle = null;

  function fill(k) {
    const [key, name, text] = ZONES[k];
    $('zone-name').textContent = name;
    $('zone-text').textContent = text;
    const askLink = $('zone-ask');
    askLink.textContent = 'Ask about the ' + key + ' of my home';
    askLink.href = WA + encodeURIComponent('Hello, I have a question about the ' + key + ' of my home.');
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
  /* The walk: north-east first, round the plot clockwise, the centre last */
  const WALK = [2, 5, 8, 7, 6, 3, 0, 1, 4];
  let wi = -1;
  const plotCard = document.querySelector('.plot-card');
  const ZP = plotCard && player(plotCard, {
    ms: 3200,
    step: () => {
      wi = (wi + 1) % WALK.length;
      const k = WALK[wi];
      zoneBox.setAttribute('aria-live', 'off');
      show(k);
      if (handle && handle.pick) handle.pick(k);
    },
  });
  buttons.forEach((b) => b.addEventListener('click', () => {
    const k = Number(b.dataset.k);
    zoneBox.setAttribute('aria-live', 'polite');
    if (ZP) ZP.stop();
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

  /* ---------- A visit, step by step: the line beside the step fills, the photograph follows ---------- */
  const visit = document.querySelector('.visit');
  if (visit) {
    const steps = [...visit.querySelectorAll('.steps li')];
    const figs = [...visit.querySelectorAll('.visit-photos figure')];
    let vi = 0;
    const vgo = (n, byUser) => {
      vi = (n + steps.length) % steps.length;
      steps.forEach((s, i) => (i === vi ? s.setAttribute('aria-current', 'step') : s.removeAttribute('aria-current')));
      figs.forEach((f, i) => f.classList.toggle('is-on', i === vi));
      if (byUser) VP.stop();
    };
    const VP = player(visit, { ms: 3200, step: () => vgo(vi + 1), onTiming: timing(visit) });
    steps.forEach((s, i) => s.querySelector('.step-btn').addEventListener('click', () => vgo(i, true)));
    vgo(0);
  }

  /* ---------- The logos: a slow band, built only when motion is allowed; the copy is hidden from screen readers ---------- */
  const logos = document.querySelector('.logos');
  if (logos && !reduce.matches) {
    const band = document.createElement('div');
    band.className = 'marquee';
    logos.before(band);
    band.appendChild(logos);
    const twin = logos.cloneNode(true);
    twin.setAttribute('aria-hidden', 'true');
    twin.querySelectorAll('img').forEach((im) => { im.alt = ''; });
    band.appendChild(twin);
  }

  /* ---------- Reviews: one quote at a time, word by word ---------- */
  const qShow = document.querySelector('.quote-show');
  if (qShow) {
    const quotes = [...qShow.querySelectorAll('.quote')];
    const names = [...qShow.querySelectorAll('.quote-bar button')];
    quotes.forEach((q) => splitWords(q.querySelector('p'), 'qw'));
    let qi = 0;
    const qgo = (n, byUser) => {
      qi = (n + quotes.length) % quotes.length;
      quotes.forEach((q, i) => q.classList.toggle('is-on', i === qi));
      names.forEach((b, i) => (i === qi ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
      if (byUser) QP.stop();
    };
    const QP = player(qShow, { ms: 7000, step: () => qgo(qi + 1), onTiming: timing(qShow) });
    names.forEach((b, i) => b.addEventListener('click', () => qgo(i, true)));
  }

  /* ---------- Arrivals: blocks rise once, headings rise word by word ---------- */
  const blocks = document.querySelectorAll('[data-reveal], [data-split]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -10% 0px' });
    blocks.forEach((el) => io.observe(el));
  } else blocks.forEach((el) => el.classList.add('is-in'));

  /* ---------- The header: the anchor for the section under the middle of the screen, and a reading line ---------- */
  const navLinks = [...document.querySelectorAll('.nav a')];
  if (navLinks.length && 'IntersectionObserver' in window) {
    const byId = new Map(navLinks.map((a) => [a.hash.slice(1), a]));
    const spy = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      navLinks.forEach((a) => a.removeAttribute('aria-current'));
      const a = byId.get(e.target.id);
      if (a) a.setAttribute('aria-current', 'true');
    }), { rootMargin: '-45% 0px -54% 0px' });
    document.querySelectorAll('main > section').forEach((s) => spy.observe(s));
  }
  const head = document.querySelector('.head');
  let ticking = false;
  const reading = () => {
    ticking = false;
    const max = root.scrollHeight - innerHeight;
    head.style.setProperty('--p', max > 0 ? Math.min(1, scrollY / max).toFixed(4) : '0');
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(reading); } }, { passive: true });
  addEventListener('resize', reading);
  reading();

  /* ---------- Chat with us: shows once the first screen is passed, steps aside at the chat and the contact block ---------- */
  const float = document.querySelector('.wa-float');
  const hero = document.querySelector('.hero');
  const asides = [$('chat'), $('contact')].filter(Boolean);
  if (float && hero && 'IntersectionObserver' in window) {
    let past = false;
    const near = new Set();
    const upd = () => float.classList.toggle('is-shown', past && near.size === 0);
    new IntersectionObserver(([e]) => { past = !e.isIntersecting && e.boundingClientRect.top < 0; upd(); }, { rootMargin: '-80px 0px 0px 0px' }).observe(hero);
    const io2 = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? near.add(e.target) : near.delete(e.target))); upd(); }, { rootMargin: '-80px 0px -25% 0px' });
    asides.forEach((el) => io2.observe(el));
  } else if (float) float.classList.add('is-shown');

  /* ---------- The page tour: scrolls from block to block and lets each one play.
     Any wheel, touch, click or key outside the tour bar hands the page back; Escape ends it too. ---------- */
  const STOPS = [
    ['top', 'The first screen', 6000],
    ['areas', 'What brings you here', 9500],
    ['services', 'Services, one at a time', 11000],
    ['chat', 'An example of the birth-date chat', 19000],
    ['zones', 'Your home, zone by zone', 10500],
    ['visit', 'How a visit goes', 13500],
    ['work', 'Homes, offices and showrooms', 6000],
    ['reviews', 'What clients wrote on Google', 8000],
    ['jains', 'Who reads your home', 6000],
    ['start', 'Smaller ways to begin', 5000],
    ['contact', 'The first discussion is free', 6000],
  ];
  const bar = $('tour'), tourBtn = $('tour-start'), tourPause = $('tour-pause'), tourEnd = $('tour-end'), tourFill = $('tour-fill');
  const T = { i: -1, timer: 0, until: 0, left: 0, hide: 0, done: false };

  function scrollToStop(id) {
    const sec = $(id);
    if (!sec) return;
    const headH = head ? head.offsetHeight : 0;
    let y = id === 'top' ? 0 : sec.getBoundingClientRect().top + scrollY - headH;
    /* If the part that plays sits below the fold, scroll a little further so it is in view above the tour bar */
    const part = sec.querySelector('[data-stage]');
    if (part && id !== 'top') {
      const r = part.getBoundingClientRect(), top = r.top + scrollY, bottom = r.bottom + scrollY, room = innerHeight - 96;
      if (bottom - y > room) y = Math.min(top - headH - 16, bottom - room);
    }
    scrollTo({ top: Math.max(0, y), behavior: reduce.matches ? 'auto' : 'smooth' });
  }
  function setFill(from, to, ms) {
    tourFill.style.setProperty('--tt', '0ms');
    tourFill.style.setProperty('--tp', String(from));
    void tourFill.offsetWidth;
    tourFill.style.setProperty('--tt', ms + 'ms');
    tourFill.style.setProperty('--tp', String(to));
  }
  function tourStep(i) {
    clearTimeout(T.timer);
    if (i >= STOPS.length) return tourStop(true);
    T.i = i;
    const [id, name, ms] = STOPS[i];
    $('tour-n').textContent = 'Tour, ' + (i + 1) + ' of ' + STOPS.length;
    $('tour-name').textContent = name;
    scrollToStop(id);
    setFill(i / STOPS.length, (i + 1) / STOPS.length, ms);
    T.until = performance.now() + ms;
    T.timer = setTimeout(() => tourStep(i + 1), ms);
  }
  function tourHold(paused) {
    Motion.tourPaused = paused;
    tourPause.setAttribute('aria-pressed', String(paused));
    if (paused) {
      clearTimeout(T.timer);
      T.left = Math.max(0, T.until - performance.now());
      const m = getComputedStyle(tourFill).transform;
      const sx = m && m !== 'none' ? new DOMMatrixReadOnly(m).a : 0;
      tourFill.style.setProperty('--tt', '0ms');
      tourFill.style.setProperty('--tp', String(sx));
    } else {
      T.until = performance.now() + T.left;
      tourFill.style.setProperty('--tt', T.left + 'ms');
      tourFill.style.setProperty('--tp', String((T.i + 1) / STOPS.length));
      T.timer = setTimeout(() => tourStep(T.i + 1), T.left);
    }
    syncMotion();
  }
  function tourGo() {
    if (Motion.touring || !bar) return;
    clearTimeout(T.hide);
    Motion.touring = true; Motion.tourPaused = false; T.done = false;
    root.classList.add('is-touring');
    tourPause.hidden = false; tourPause.setAttribute('aria-pressed', 'false');
    tourEnd.textContent = 'End tour';
    bar.hidden = false;
    Motion.players.forEach((p) => p.free(false));
    if (demo === 'done') demo = 'idle';
    syncMotion();
    tourStep(0);
    tourPause.focus({ preventScroll: true });
  }
  function hideBar() {
    clearTimeout(T.hide);
    const hadFocus = bar.contains(document.activeElement);
    bar.hidden = true;
    if (hadFocus) {
      const sec = $(STOPS[Math.max(0, T.i)][0]);
      const h = sec && sec.querySelector('h1, h2');
      if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
    }
  }
  function tourStop(finished) {
    if (!Motion.touring) return;
    clearTimeout(T.timer);
    Motion.touring = false; Motion.tourPaused = false;
    root.classList.remove('is-touring');
    syncMotion();
    if (finished) {
      T.done = true;
      $('tour-n').textContent = 'Tour finished';
      $('tour-name').textContent = 'The first discussion is free.';
      setFill(1, 1, 0);
      tourPause.hidden = true;
      tourEnd.textContent = 'Close';
      T.hide = setTimeout(hideBar, 5000);
    } else hideBar();
  }
  if (bar && tourBtn) {
    tourBtn.addEventListener('click', tourGo);
    tourPause.addEventListener('click', () => tourHold(tourPause.getAttribute('aria-pressed') !== 'true'));
    tourEnd.addEventListener('click', () => (T.done ? hideBar() : tourStop(false)));
    const takeBack = (e) => {
      if (!Motion.touring) return;
      if (e.target instanceof Node && bar.contains(e.target)) return;
      tourStop(false);
    };
    addEventListener('wheel', takeBack, { passive: true });
    addEventListener('touchstart', takeBack, { passive: true });
    addEventListener('pointerdown', takeBack);
    addEventListener('keydown', (e) => {
      if (!Motion.touring) return;
      if (e.key === 'Escape') { tourStop(false); return; }
      if (e.key === 'Tab' || e.key === 'Shift') return;
      takeBack(e);
    });
  }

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

  syncMotion();
})();
