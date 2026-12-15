/* Views, routing and booking. Content lives in data.js, rules in logic.js, the 3D house in house.js. */
(() => {
  const D = window.DATA, L = window.Logic;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const main = $('#main');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const HELLO = L.whatsappUrl('Hello Team Vaastu For Happy Life, please call me back to discuss more.');

  /* ---------- Shared pieces ---------- */
  const bookBtn = (label = 'Book a call', service = '', cls = 'main') =>
    `<button class="btn ${cls}" data-book="${service}">${label}</button>`;
  const waLink = (label = 'WhatsApp us', cls = 'line') =>
    `<a class="btn ${cls}" href="${HELLO}" target="_blank" rel="noopener">${label}</a>`;
  const list = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
  const groups = (gs, tag = 'h2') => gs.length ? `<div class="groups">${gs.map(([h, items]) => `<section><${tag}>${h}</${tag}>${list(items)}</section>`).join('')}</div>` : '';
  const video = ([id, title]) =>
    `<a class="video" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener"><img loading="lazy" src="img/v-${id}.webp" width="480" height="270" alt=""><span>${title}<span class="sr">, opens YouTube</span></span></a>`;
  const photo = ([f, cat, alt]) =>
    `<button class="photo" data-cat="${cat}" data-full="img/g-${f}.webp"><img loading="lazy" src="img/g-${f}.webp" width="640" height="640" alt="${alt}"></button>`;
  const product = ([f, name]) => `
    <a class="product" href="${L.whatsappUrl(`Hello Team Vaastu For Happy Life, I would like to know the price of the ${name}.`)}" target="_blank" rel="noopener">
      <img loading="lazy" src="img/p-${f}.webp" width="555" height="457" alt=""><b>${name}</b><span>Ask the price</span></a>`;
  const courseRows = () => `<div class="fees">${D.courses.map((c) => `
      <a href="#course-${c.slug}"><b>${c.name}</b><strong>${c.fee}</strong><span>${c.length}. ${c.time}.</span></a>`).join('')}</div>`;
  const closing = (title = 'Bring us the room that bothers you.', service = '') => `
    <section class="closing"><div class="wrap"><div><h2>${title}</h2><p>Pick a time between ${D.hours}. In Delhi or online.</p></div>
      <div class="acts">${bookBtn('Book a call', service, 'dark')}${waLink('WhatsApp us', 'line light')}</div></div></section>`;
  const pageHead = (h, p = '', extra = '', tint = '') => `<section class="head ${tint}"><div class="wrap"><div><h1 tabindex="-1">${h}</h1>${p ? `<p>${p}</p>` : ''}</div>${extra ? `<div>${extra}</div>` : ''}</div></section>`;
  const clients = (n) => `<ul class="logos">${D.clients.slice(0, n).map(([f, name]) => `<li><img loading="lazy" src="img/c-${f}.webp" width="230" height="120" alt="${name}"></li>`).join('')}</ul>`;

  /* ---------- One panel per service, each with something to do ---------- */
  const TINT = { 'scientific-vaastu': 't-earth', astrology: 't-space', numerology: 't-air', 'tarot-reading': 't-fire', 'switchwords-magick': 't-water' };
  const areaPicker = () => `<p class="ask">What feels off? Your list comes with you to the call.</p>
      <div class="pills" role="group" aria-label="Kind of place">${Object.keys(D.areas).map((k, i) => `<button data-area="${k}" aria-pressed="${!i}">${k}</button>`).join('')}</div>
      <div class="chips" id="chips"></div>`;
  const birthTool = () => `<div class="two"><div><p class="ask">Start with your birth number. Every digit of your date of birth, added down to one.</p>
        <form id="birth"><label for="dob">Date of birth</label><div><input id="dob" type="date" min="1900-01-01" required aria-describedby="dob-err"><button class="btn main">Show my number</button></div>
        <p class="err" id="dob-err" role="alert"></p></form></div>
      <div class="number" id="number" aria-live="polite"><strong aria-hidden="true">?</strong></div></div>`;
  const deck = () => `<p class="ask">Where is your question? Turn a card.</p>
      <div class="deck">${['Love', 'Relationships', 'Career', 'Finances'].map((t) => `<button class="card" data-card="${t}" aria-label="Turn this card"><span class="back"></span><span class="face">${t}</span></button>`).join('')}</div>
      <p id="card-out" aria-live="polite">78 cards: 22 in the major arcana, the rest in cups, pentacles, swords and wands.</p>`;
  const words = () => `<p class="ask">Three words to try</p>
      <dl class="words">${D.switchwords.map(([w, a, b]) => `<div><dt>${w}</dt><dd>${a} to ${b.toLowerCase()}</dd></div>`).join('')}</dl>
      <p>The idea was first researched by James T. Mangan.</p>`;
  const TOOL = { 'scientific-vaastu': areaPicker, numerology: birthTool, 'tarot-reading': deck, 'switchwords-magick': words };

  const panel = (s) => `<header><p class="say">${s.line}</p><p class="bring"><b>You bring</b> ${s.bring}</p></header>
      <div class="tool">${TOOL[s.slug] ? TOOL[s.slug]() : groups(s.groups, 'h3')}</div>
      <footer><div id="picked" aria-live="polite"></div><a class="more" href="#consult-${s.slug}">Everything included</a>${bookBtn('Book a call', s.name)}</footer>`;
  const hub = (h = 'What do you want to sort out?') => `
    <section class="hub"><div class="wrap">
      <div class="hub-side"><h2>${h}</h2>
        <div class="tabs" role="tablist" aria-label="Consultations">${D.services.map((s, i) => `<button role="tab" id="tab-${i}" aria-controls="panel" class="${TINT[s.slug]}" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${s.name}</button>`).join('')}</div></div>
      <div class="panel" id="panel" role="tabpanel" aria-labelledby="tab-0"></div>
    </div></section>`;

  /* ---------- Pages ---------- */
  const home = () => `
    <section class="hero" id="hero" data-step="0"><div class="wrap">
      <div class="hero-text">
        <h1 tabindex="-1"><span>Fix the Vaastu. </span><span>Keep the walls.</span></h1>
        <p>We read your home, shop or factory, then correct it without demolition. In Delhi and online.</p>
        <div class="acts">${bookBtn()}${waLink()}</div>
        <a class="by" href="#about"><img src="img/couple.webp" width="608" height="656" alt=""><span><b>Niisshu Jain and Punit Jain</b>19 years of experience</span></a>
      </div>
      <div class="stage" id="stage" role="img" aria-label="A 3D model of a house. Its walls rise, a compass under it finds north, sixteen zones light up on the floor, then a lamp, a crystal, a mirror and a coloured wall are added and the bed turns. The walls do not move."></div>
      <ol class="steps">${D.steps.map(([h, p], i) => `<li><button data-step="${i}" aria-current="${i ? 'false' : 'step'}"><b>${h}</b><span>${p}</span></button></li>`).join('')}</ol>
    </div></section>
    ${hub()}
    <section class="people"><div class="wrap">
      <img class="pair" loading="lazy" src="img/couple.webp" width="608" height="656" alt="Punit Jain and Niisshu Jain">
      <div class="meet"><h2>A couple who do this together</h2><p>Before they advise on a space, they look at the person’s stars and at what surrounds the building. They also teach.</p><a class="more" href="#about">Meet Niisshu and Punit</a></div>
      <div class="review" id="review" role="group" aria-label="Client reviews"></div>
      ${D.videos.slice(0, 3).map(video).join('')}
      <div class="trust"><p>Consulted by</p>${clients(8)}</div>
    </div></section>
    <section class="shelf"><div class="wrap">
      <div><h2>Learn it yourself</h2><p>Certified courses, taught online.</p>${courseRows()}</div>
      <div><h2>Remedies for the shelf</h2><p>Ask for any price on WhatsApp.</p><div class="products">${D.products.map(product).join('')}</div></div>
    </div></section>
    ${closing()}`;

  const consultations = () => pageHead('Consultations', 'Five practices, each available online.') + hub('Choose one') + closing();

  function service(slug) {
    const s = D.services.find((x) => x.slug === slug);
    if (!s) return missing();
    const extra = slug === 'scientific-vaastu'
      ? `<section class="plain"><div class="wrap"><h2>Vaastu for</h2><div class="groups">${Object.entries(D.areas).map(([k, v]) => `<section><h3>${k}</h3><p>${v.join(', ')}</p></section>`).join('')}</div></div></section>`
      : TOOL[slug] ? `<section class="plain ${TINT[slug]}"><div class="wrap">${TOOL[slug]()}</div></section>` : '';
    return pageHead(s.name, s.line, `<p class="bring"><b>You bring</b> ${s.bring}</p><div class="acts">${bookBtn('Book a call', s.name)}${waLink()}</div>`, TINT[slug]) +
      `<section class="plain"><div class="wrap">${groups(s.groups)}</div></section>${extra}${closing(undefined, s.name)}`;
  }

  const courses = () => pageHead('Courses', 'Certified courses with Niisshu Jain and Punit Jain, taught through practicals, drawing exercises and real life examples.') +
    `<section class="shelf"><div class="wrap"><div>${courseRows()}</div><div class="strip">${['class1', '62164cl1', '1855159', 'class2'].map((f) => photo(D.gallery.find((g) => g[0] === f))).join('')}</div></div></section>${closing('Ask about the next batch.', 'A course')}`;

  function course(slug) {
    const c = D.courses.find((x) => x.slug === slug);
    if (!c) return missing();
    return pageHead(`${c.name} course`, c.intro, `
      <dl class="facts"><div><dt>Fee</dt><dd>${c.fee}</dd></div><div><dt>Length</dt><dd>${c.length}</dd></div><div><dt>Class time</dt><dd>${c.time}</dd></div><div><dt>Open to</dt><dd>${c.who}</dd></div><div><dt>You earn</dt><dd>Certification</dd></div></dl>
      <div class="acts">${bookBtn('Ask about this course', `Course: ${c.name}`)}</div>`, TINT[slug]) +
      (c.groups.length ? `<section class="plain"><div class="wrap">${groups(c.groups)}</div></section>` : '') + closing('Ask about the next batch.', `Course: ${c.name}`);
  }

  const products = () => pageHead('Products', 'Lamps, crystals, mirrors and camphor. Ask for a price on WhatsApp.') +
    `<section class="plain"><div class="wrap"><div class="products big">${D.products.map(product).join('')}</div></div></section>${closing('Not sure what your home needs?')}`;

  const about = () => `
    <section class="story"><div class="wrap"><img src="img/couple.webp" width="608" height="656" alt="Punit Jain and Niisshu Jain">
      <div><h1 tabindex="-1">Niisshu and Punit Jain</h1><p class="say">A person’s stars and a location’s surroundings both affect a place. Advice that skips either has not done justice to this ancient science.</p>
      <p>Vaastu For Happy Life is headed by Dr. Niisshu Jain and Acharya Punit J Jain, with 19 years of experience. Any advice they give is carefully weighed before it is put into practice.</p>
      <p>Their institute teaches Scientific Vaastu and Vedic architecture with content that is modern, logical and still Vedic. Students learn through practicals, drawing exercises, demonstrations and real life examples.</p>${bookBtn()}</div></div></section>
    <section class="plain"><div class="wrap duo"><div class="strip">${['87581award5', '453121', '87581events5', '29463aw1'].map((f) => photo(D.gallery.find((g) => g[0] === f))).join('')}</div><div><h2>Clients</h2>${clients(99)}</div></div></section>${closing()}`;

  const gallery = () => pageHead('Gallery', 'Site visits, classes, awards and client videos.') + `
    <section class="plain"><div class="wrap"><div class="pills" role="group" aria-label="Filter">${['All', 'Client visits', 'Classes', 'Awards and events', 'Videos'].map((c, i) => `<button data-filter="${c}" aria-pressed="${!i}">${c}</button>`).join('')}</div>
      <div class="grid" id="grid">${D.gallery.map(photo).join('')}</div>
      <div class="videos" id="vids">${D.videos.map(video).join('')}</div></div></section>${closing()}`;

  const contact = () => pageHead('Contact', `Open ${D.hours}.`) + `
    <section class="plain"><div class="wrap contact">
      <div><h2>Call</h2>${D.phones.map(([t, h]) => `<a href="tel:${h}">${t}</a>`).join('')}</div>
      <div><h2>Write</h2><a href="${HELLO}" target="_blank" rel="noopener">WhatsApp</a><a href="mailto:${D.email}">${D.email}</a></div>
      <div><h2>Visit</h2><p>${D.address}</p><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Vaastu For Happy Life, ' + D.address)}" target="_blank" rel="noopener">Open in Google Maps</a></div>
    </div></section>${closing()}`;

  const missing = () => pageHead('This page does not exist', 'The link may be old. Start again from the home page.', '<div class="acts"><a class="btn main" href="#home">Go to the home page</a></div>');

  /* ---------- Router ---------- */
  const ROUTES = { '': home, consultations, courses, products, about, gallery, contact };
  let first = true;
  function render() {
    const name = location.hash.slice(1).replace(/^home$/, '');
    const [, kind, slug] = /^(consult|course)-(.+)$/.exec(name) || [];
    const page = kind ? { consult: 'consultations', course: 'courses' }[kind] : name;
    const view = kind === 'consult' ? () => service(slug) : kind === 'course' ? () => course(slug) : Object.hasOwn(ROUTES, page) ? ROUTES[page] : missing;
    stopHouse();
    main.innerHTML = view();
    const h1 = $('h1', main);
    document.title = page ? `${h1.textContent} | Vaastu For Happy Life` : 'Vaastu For Happy Life | Vaastu without demolition, Delhi and online';
    $$('#nav a').forEach((a) => (page && a.getAttribute('href') === `#${page}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    setMenu(false);
    scrollTo({ top: 0, behavior: 'instant' });
    if (!first) h1.focus({ preventScroll: true });
    first = false;
    if ($('#panel')) showService(0);
    if ($('#review')) showReview(0);
    if ($('#stage')) startHouse();
    readyTools();
  }
  function readyTools() { if ($('#dob')) $('#dob').max = L.isoDate(new Date()); }

  /* ---------- The house: plays its four steps once, then the visitor drives ---------- */
  let house = null, timer = 0, visit = 0, takeOver = () => {};
  const script = (src) => new Promise((ok, no) => { const s = document.createElement('script'); Object.assign(s, { src, onload: ok, onerror: no }); document.head.append(s); });
  let engine = null; // loaded once, and only when the home page is opened
  async function startHouse() {
    const mine = ++visit;
    try { await (engine ||= script('vendor/three.min.js').then(() => script('house.js'))); } catch { engine = null; }
    const stage = $('#stage');
    if (mine !== visit || !stage) return; // the visitor has already left this page
    let auto = !calm.matches; // moves on only when the house has finished the step, so captions never run ahead
    const next = () => { const i = Number($('#hero').dataset.step); if (auto && i < 3) timer = setTimeout(() => { if (auto) showStep(i + 1); }, 1000); };
    takeOver = () => { auto = false; clearTimeout(timer); };
    house = window.House?.mount(stage, next) || null;
    if (!house) { stage.classList.add('flat'); stage.innerHTML = '<img src="img/couple.webp" width="608" height="656" alt="">'; }
    showStep(auto && house ? 0 : 3);
  }
  function stopHouse() { visit++; clearTimeout(timer); house?.destroy(); house = null; }
  function showStep(i) {
    $('#hero').dataset.step = i;
    $$('.steps button').forEach((b, n) => b.setAttribute('aria-current', n === i ? 'step' : 'false'));
    house?.go(i);
  }

  /* ---------- Panels ---------- */
  let area = Object.keys(D.areas)[0];
  function showService(i) {
    const s = D.services[i], p = $('#panel');
    $$('[role=tab]').forEach((t, n) => { t.setAttribute('aria-selected', n === i); t.tabIndex = n === i ? 0 : -1; });
    p.className = `panel ${TINT[s.slug]}`;
    p.setAttribute('aria-labelledby', `tab-${i}`);
    p.innerHTML = panel(s);
    if ($('#chips')) showArea(area);
    readyTools();
  }
  function showArea(name) {
    area = name;
    $$('[data-area]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.area === name));
    $('#chips').innerHTML = D.areas[name].map((t) => `<button class="chip" data-topic="${t}" aria-pressed="${state.topics.includes(t)}">${t}</button>`).join('');
    showPicked();
  }
  function showPicked() {
    const n = state.topics.length;
    $('#picked').innerHTML = n ? `<b>${n} chosen</b> <span>${state.topics.join(', ')}</span> <button class="clear" data-clear>Clear</button>` : '';
  }
  let at = 0;
  function showReview(i) {
    at = (i + D.reviews.length) % D.reviews.length;
    const [q, n, s] = D.reviews[at];
    $('#review').innerHTML = `<figure aria-live="polite"><blockquote>${q}</blockquote><figcaption><b>${n}</b> ${s}</figcaption></figure>
      <div><button data-review="-1" aria-label="Previous review">‹</button><span>${at + 1} of ${D.reviews.length}</span><button data-review="1" aria-label="Next review">›</button></div>`;
  }

  /* ---------- Booking state ---------- */
  const blank = () => ({ service: '', topics: [], day: '', hour: null, name: '', phone: '', note: '' });
  let state = blank();
  try { state = { ...blank(), ...JSON.parse(sessionStorage.getItem('booking') || '{}') }; } catch { /* storage blocked or damaged: start empty */ }
  const save = () => { try { sessionStorage.setItem('booking', JSON.stringify(state)); } catch { /* private mode: keep it in memory */ } };
  const toggleTopic = (t) => { state.topics = state.topics.includes(t) ? state.topics.filter((x) => x !== t) : [...state.topics, t]; save(); };


  /* ---------- Booking dialog ---------- */
  const dlg = $('#book'), body = $('#book-body'), foot = $('#book-foot'), err = $('#book-err');
  let step = 1;
  const dayText = (d, o = { weekday: 'long', day: 'numeric', month: 'long' }) => d.toLocaleDateString('en-IN', o);
  const parseDay = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

  function openBook(serviceName) {
    if (serviceName) state.service = serviceName;
    step = 1; save(); drawBook();
    if (!dlg.open) dlg.showModal();
    $('#book-title').focus();
  }
  function drawBook() {
    err.textContent = '';
    $('.book-bar i').style.transform = `scaleX(${step / 4})`;
    $('#book-step').textContent = step < 4 ? `Step ${step} of 3` : 'Ready to send';
    if (step === 1) {
      const names = D.services.map((s) => s.name).concat('A course', 'I am not sure yet');
      if (state.service && !names.includes(state.service)) names.unshift(state.service);
      body.innerHTML = `<fieldset><legend>What is the call about?</legend><div class="opts">${names.map((n) => `<label><input type="radio" name="service" value="${n}" ${n === state.service ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset>
        ${state.topics.length ? `<p class="with"><b>With your list:</b> ${state.topics.join(', ')}</p>` : ''}`;
    }
    if (step === 2) {
      const days = L.nextDays(14);
      if (!days.some((d) => L.isoDate(d) === state.day)) { state.day = L.isoDate(days[0]); state.hour = null; }
      const hours = L.slotsFor(parseDay(state.day));
      if (!hours.includes(state.hour)) state.hour = null;
      body.innerHTML = `<fieldset><legend>Which day?</legend><div class="days">${days.map((d) => { const iso = L.isoDate(d); return `<label><input type="radio" name="day" value="${iso}" ${iso === state.day ? 'checked' : ''}><span><small>${dayText(d, { weekday: 'short' })}</small>${d.getDate()}<small>${dayText(d, { month: 'short' })}</small></span></label>`; }).join('')}</div></fieldset>
        <fieldset><legend>What time? <small>India time</small></legend><div class="opts hours">${hours.map((h) => `<label><input type="radio" name="hour" value="${h}" ${h === state.hour ? 'checked' : ''}><span>${L.hourLabel(h)}</span></label>`).join('')}</div></fieldset>`;
    }
    if (step === 3) body.innerHTML = `
        <div class="field"><label for="f-name">Your name</label><input id="f-name" name="name" autocomplete="name" value="${esc(state.name)}" aria-describedby="book-err"></div>
        <div class="field"><label for="f-phone">Phone number</label><input id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" value="${esc(state.phone)}" aria-describedby="book-err"></div>
        <div class="field"><label for="f-note">Anything we should know? <small>Optional</small></label><textarea id="f-note" name="note" rows="3">${esc(state.note)}</textarea></div>`;
    if (step === 4) {
      const when = `${dayText(parseDay(state.day))}, ${L.hourLabel(state.hour)}`;
      const text = L.bookingMessage({ ...state, when });
      body.innerHTML = `<p class="ready">Send this on WhatsApp and the team will confirm your time.</p>
        <dl class="sum"><div><dt>About</dt><dd>${esc(state.service)}</dd></div>${state.topics.length ? `<div><dt>Areas</dt><dd>${state.topics.join(', ')}</dd></div>` : ''}<div><dt>Preferred time</dt><dd>${when}</dd></div><div><dt>Name</dt><dd>${esc(state.name)}</dd></div><div><dt>Phone</dt><dd>${esc(state.phone)}</dd></div></dl>`;
      foot.innerHTML = `<button type="button" class="btn line" data-back>Back</button><a class="btn main" id="send" href="${L.whatsappUrl(text)}" target="_blank" rel="noopener">Send on WhatsApp</a>`;
      return;
    }
    foot.innerHTML = `${step > 1 ? '<button type="button" class="btn line" data-back>Back</button>' : `<a class="btn line" href="tel:${D.phones[0][1]}">${D.phones[0][0]}</a>`}<button class="btn main" data-next>${step === 3 ? 'Review' : 'Continue'}</button>`;
  }
  function fail(msg, field) { err.textContent = msg; if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); } }
  function next() {
    if (step === 1 && !state.service) return fail('Choose what the call is about.');
    if (step === 2 && state.hour === null) return fail('Choose a time.');
    if (step === 3) {
      if (!state.name.trim()) return fail('Enter your name.', $('#f-name'));
      const phone = L.cleanPhone(state.phone);
      if (!phone) return fail('Enter a 10-digit mobile number. Outside India, start with + and your country code.', $('#f-phone'));
      state.phone = phone;
    }
    step++; save(); drawBook(); $('#book-title').focus();
  }
  $('form', dlg).addEventListener('submit', (e) => { e.preventDefault(); if (step < 4) next(); });
  body.addEventListener('input', (e) => {
    const { name, value } = e.target;
    if (!(name in state)) return;
    state[name] = name === 'hour' ? Number(value) : value;
    e.target.removeAttribute('aria-invalid'); err.textContent = ''; save();
    if (name === 'day') { const x = $('.days').scrollLeft; drawBook(); $('.days').scrollLeft = x; $('.days input:checked').focus({ preventScroll: true }); }
  });

  /* ---------- Clicks, one listener for every page ---------- */
  function setMenu(open) { $('#nav').classList.toggle('open', open); $('.menu-btn').setAttribute('aria-expanded', open); }
  document.addEventListener('click', (e) => {
    const hit = (s) => e.target.closest(s);
    let el;
    if ((el = hit('[data-book]'))) return openBook(el.dataset.book);
    if (hit('[data-back]')) { step--; drawBook(); return $('#book-title').focus(); }
    if ((el = hit('[data-close]'))) return el.closest('dialog').close();
    if (e.target.matches('dialog')) return e.target.close(); // click on the backdrop
    if (hit('.menu-btn')) return setMenu(!$('#nav').classList.contains('open'));
    if ((el = hit('.steps [data-step]'))) { takeOver(); return showStep(Number(el.dataset.step)); }
    if ((el = hit('[data-area]'))) return showArea(el.dataset.area);
    if ((el = hit('[data-review]'))) { const d = el.dataset.review; showReview(at + Number(d)); return $(`[data-review="${d}"]`).focus(); }
    if ((el = hit('[data-topic]'))) { toggleTopic(el.dataset.topic); el.setAttribute('aria-pressed', state.topics.includes(el.dataset.topic)); return showPicked(); }
    if (hit('[data-clear]')) { state.topics = []; save(); showArea(area); return $('[data-area][aria-pressed=true]').focus(); }
    if ((el = hit('[role=tab]'))) return showService($$('[role=tab]').indexOf(el));
    if ((el = hit('[data-full]'))) { const l = $('#light'), alt = $('img', el).alt; $('img', l).src = el.dataset.full; $('img', l).alt = alt; $('p', l).textContent = alt; return l.showModal(); }
    if ((el = hit('[data-filter]'))) {
      const f = el.dataset.filter;
      $$('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', b === el));
      $$('#grid .photo').forEach((p) => { p.hidden = f !== 'All' && p.dataset.cat !== f; });
      $('#vids').hidden = f !== 'All' && f !== 'Videos';
      return;
    }
    if ((el = hit('[data-card]'))) {
      $$('.card').forEach((c) => { const on = c === el; c.classList.toggle('up', on); c.setAttribute('aria-label', on ? c.dataset.card : 'Turn this card'); });
$('#card-out').textContent = `Your question is about ${el.dataset.card.toLowerCase()}. Bring it to a reading.`;
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setMenu(false);
    if (e.target.matches('[role=tab]') && /^Arrow/.test(e.key)) {
      const t = $$('[role=tab]'), i = (t.indexOf(e.target) + (/Right|Down/.test(e.key) ? 1 : t.length - 1)) % t.length;
      e.preventDefault(); showService(i); t[i].focus();
    }
  });
  document.addEventListener('submit', (e) => {
    if (e.target.id !== 'birth') return;
    e.preventDefault();
    const steps = L.birthNumberSteps($('#dob').value), out = $('#number');
    $('#dob-err').textContent = steps ? '' : 'Enter a real date of birth, not in the future.';
    if (!steps) return $('#dob').focus();
    const last = steps[steps.length - 1];
    out.innerHTML = `<strong>${last}</strong><p>${$('#dob').value.replace(/\D/g, '').split('').join(' + ')} = ${steps.join(', then ')}. What does ${last} say about your name, colours, directions and dates? That is what a numerology call is for.</p>`;
  });

  /* ---------- Footer and start ---------- */
  $('#dock-wa').href = HELLO;
  $('#foot').innerHTML = `<div class="wrap"><div><img src="img/logo.webp" width="520" height="331" alt="" loading="lazy"><p>${D.address}</p></div>
    <div>${D.phones.map(([t, h]) => `<a href="tel:${h}">${t}</a>`).join('')}<a href="mailto:${D.email}">${D.email}</a><p>${D.hours}</p></div>
    <div>${D.services.map((s) => `<a href="#consult-${s.slug}">${s.name}</a>`).join('')}</div>
    <div>${D.social.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('')}</div></div>`;
  $('.skip').addEventListener('click', (e) => { e.preventDefault(); main.focus(); }); // the hash belongs to the router
  addEventListener('hashchange', render);
  render();
})();
