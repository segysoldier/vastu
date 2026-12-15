/* Views, routing, scroll scene and booking flow. Content lives in data.js, pure rules in logic.js. */
(() => {
  const D = window.DATA, L = window.Logic;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const main = $('#main');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const HELLO = L.whatsappUrl('Hello Team Vaastu For Happy Life, please call me back to discuss more.');

  /* ---------- Drawing ---------- */
  const DIRS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const polar = (r, deg) => {
    const a = (deg - 90) * Math.PI / 180;
    return [300 + r * Math.cos(a), 300 + r * Math.sin(a)].map((n) => n.toFixed(1));
  };
  function dial(inner, outer) {
    let s = `<circle cx="300" cy="300" r="${outer}"/><circle cx="300" cy="300" r="${inner}"/>`;
    for (let i = 0; i < 64; i++) {
      if (i % 4 === 0) continue; // a letter sits here
      const a = i * 5.625, len = 6;
      s += `<path d="M${polar(inner, a)}L${polar(inner + len, a)}"/>`;
    }
    DIRS.forEach((d, i) => {
      const a = i * 22.5, mainDir = i % 4 === 0;
      s += `<text class="${mainDir ? 'main' : ''}" transform="rotate(${a} 300 300)" x="300" y="${300 - inner - (mainDir ? 11 : 15)}">${d}</text>`;
    });
    return s + `<path class="north" d="M300 ${300 - outer - 24}l10 19h-20z"/>`;
  }
  const wedge = (i) => {
    const a = i * 22.5 - 11.25;
    return `<path data-zone="${i}" d="M300 300L${polar(250, a)}A250 250 0 0 1 ${polar(250, a + 22.5)}Z"/>`;
  };

  const HERO_DIAL = `
    <div class="compass" id="compass">
      <img src="img/couple.webp" width="608" height="656" alt="Punit Jain and Niisshu Jain" fetchpriority="high" draggable="false">
      <svg viewBox="0 0 600 600" aria-hidden="true"><g id="ring">${dial(244, 284)}</g></svg>
    </div>`;

  const PLAN = `
  <svg class="plan" viewBox="0 0 600 600" role="img" aria-label="A house plan. A compass turns until it finds north, sixteen zones light up, then small remedies appear while the walls stay where they are.">
    <defs><clipPath id="floor"><rect x="130" y="130" width="340" height="340"/></clipPath></defs>
    <g clip-path="url(#floor)"><g class="zones" data-turn>${DIRS.map((_, i) => wedge(i)).join('')}</g></g>
    <g class="dial" data-turn>${dial(250, 284)}</g>
    <g class="walls">
      <path pathLength="1" d="M325 130H470V470H130V130H285"/>
      <path pathLength="1" d="M240 130V180M240 212V230H130"/>
      <path pathLength="1" d="M370 130V165M370 200V230H470"/>
      <path pathLength="1" d="M130 330H250M290 330V375M290 410V470"/>
      <path pathLength="1" d="M470 340H360V385M360 420V470"/>
    </g>
    <g class="fit">
      <path d="M285 130v40a40 40 0 0 0 40-40M240 180h-32a32 32 0 0 0 32 32M370 165h35a35 35 0 0 1-35 35M290 375h-35a35 35 0 0 0 35 35M360 385h35a35 35 0 0 1-35 35"/>
      <path d="M160 126h50M160 134h50M474 265v50M466 265v50M170 474h70M170 466h70M395 474h50M395 466h50"/>
      <text x="184" y="184">Bath</text><text x="422" y="184">Puja</text><text x="252" y="290">Living</text><text x="424" y="370">Kitchen</text><text x="172" y="356">Bed</text>
      <path d="M458 350v30M444 440h22v22h-22z"/>
      <g class="bed"><rect x="165" y="385" width="66" height="52" rx="4"/><path d="M180 385v52"/></g>
    </g>
    <g class="cures">
      <g style="--o:0" class="cure"><path class="wallpaint" d="M134 240V322"/><text x="152" y="254" text-anchor="start">Colour</text></g>
      <g style="--o:1" class="cure"><path class="glow" d="M446 284m-22 0a22 22 0 1 0 44 0a22 22 0 1 0-44 0"/><path class="lamp" d="M437 296c-5-14 2-27 9-29c8 3 14 14 9 29z"/><text x="446" y="322">Lamp</text></g>
      <g style="--o:2" class="cure"><path class="string" d="M305 130v42"/><path class="crystal" d="M305 170l13 14-13 17-13-17zM292 184h26"/><text x="305" y="219">Crystal</text></g>
      <g style="--o:3" class="cure"><circle class="mirror" cx="345" cy="448" r="11"/><text x="326" y="426">Mirror</text></g>
      <g style="--o:4" class="cure"><text x="262" y="436">Bed</text><text x="262" y="451">turned</text></g>
    </g>
  </svg>`;

  /* ---------- Shared pieces ---------- */
  const bookBtn = (label = 'Book a call', service = '', cls = 'gold') =>
    `<button class="btn ${cls}" data-book="${service}">${label}</button>`;
  const waLink = (label = 'WhatsApp us', cls = 'line') =>
    `<a class="btn ${cls}" href="${HELLO}" target="_blank" rel="noopener">${label}</a>`;
  const list = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
  const groups = (gs) => gs.length ? `<div class="groups">${gs.map(([h, items]) => `<section><h2>${h}</h2>${list(items)}</section>`).join('')}</div>` : '';
  const video = ([id, title]) =>
    `<a class="video" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener"><img loading="lazy" src="img/v-${id}.webp" width="480" height="270" alt=""><span>${title}<span class="sr">, opens YouTube</span></span></a>`;
  const photo = ([f, cat, alt]) =>
    `<button class="photo" data-cat="${cat}" data-full="img/g-${f}.webp"><img loading="lazy" src="img/g-${f}.webp" width="640" height="640" alt="${alt}"></button>`;
  const product = ([f, name]) => `
    <article class="product"><img loading="lazy" src="img/p-${f}.webp" width="555" height="457" alt="">
      <h3>${name}</h3>
      <a href="${L.whatsappUrl(`Hello Team Vaastu For Happy Life, I would like to know the price of the ${name}.`)}" target="_blank" rel="noopener">Ask the price<span class="sr"> of the ${name}</span></a></article>`;
  const serviceRows = () => `<ul class="rows">${D.services.map((s) => `
      <li><a href="#consult-${s.slug}"><h3>${s.name}</h3><p>${s.line}</p><p class="bring"><b>You bring</b> ${s.bring}</p></a></li>`).join('')}</ul>`;
  const courseRows = () => `<div class="fees">${D.courses.map((c) => `
      <a href="#course-${c.slug}"><h3>${c.name}</h3><span>${c.length}</span><span>${c.time}</span><strong>${c.fee}</strong></a>`).join('')}</div>`;
  const closing = (title = 'Bring us the room that bothers you.', service = '') => `
    <section class="closing"><div class="wrap"><h2>${title}</h2>
      <p>Pick a time between ${D.hours}. In Delhi or online.</p>
      <div class="acts">${bookBtn('Book a call', service)}${waLink('WhatsApp us', 'line light')}</div></div></section>`;
  const pageHead = (h, p = '', extra = '') => `<section class="head"><div class="wrap"><h1 tabindex="-1">${h}</h1>${p ? `<p>${p}</p>` : ''}${extra}</div></section>`;

  /* ---------- Pages ---------- */
  const home = () => `
    <section class="hero"><div class="wrap">
      <div class="hero-text">
        <h1 tabindex="-1"><span>Fix the Vaastu. </span><span>Keep the walls.</span></h1>
        <p>Niisshu Jain and Punit Jain read your home, shop or factory, then correct it without demolition. 19 years of experience, in Delhi and online.</p>
        <div class="acts">${bookBtn()}${waLink('WhatsApp us', 'line light')}</div>
      </div>${HERO_DIAL}
    </div></section>

    <section class="clients" aria-label="Clients"><div class="wrap"><p>Businesses that have consulted them</p>
      <ul>${D.clients.slice(0, 6).map(([f, n]) => `<li><img src="img/c-${f}.webp" width="230" height="120" alt="${n}"></li>`).join('')}</ul></div></section>

    <section class="scene"><div class="wrap">
      <div class="scene-art">${PLAN}</div>
      <ol class="scene-steps">${D.steps.map(([h, p], i) => `<li><h2>${h}</h2><p>${p}</p>${i === 3 ? bookBtn('Book a call', 'Scientific Vaastu', 'maroon') : ''}</li>`).join('')}</ol>
    </div></section>

    <section class="picker"><div class="wrap">
      <h2>What feels off?</h2>
      <p class="lead">Choose a room, a building or a part of life. Your list comes with you to the call.</p>
      <div class="tabs" role="tablist" aria-label="Areas">${Object.keys(D.areas).map((k, i) => `<button role="tab" id="tab-${i}" aria-controls="chips" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${k}</button>`).join('')}</div>
      <div class="chips" id="chips" role="tabpanel"></div>
      <div class="picked" id="picked" aria-live="polite"></div>
    </div></section>

    <section class="services"><div class="wrap"><h2>Five ways to get an answer</h2>${serviceRows()}</div></section>

    <section class="birth"><div class="wrap">
      <div><h2>Start with your birth number</h2><p>Every digit of your date of birth, added down to one.</p>
        <form id="birth"><label for="dob">Date of birth</label>
          <div><input id="dob" type="date" min="1900-01-01" required aria-describedby="dob-err"><button class="btn gold">Show my number</button></div>
          <p class="err" id="dob-err" role="alert"></p></form></div>
      <div class="number" id="number" aria-live="polite"><p>Your number appears here.</p></div>
    </div></section>

    <section class="couple"><div class="wrap">
      <img loading="lazy" src="img/g-453121.webp" width="640" height="640" alt="Niisshu Jain answering questions from the press">
      <div><h2>A couple who do this together</h2>
        <p>Niisshu Jain and Punit Jain have guided homes and businesses for 19 years. Before they advise on a space, they look at the person’s stars and at what surrounds the building.</p>
        <p>They also teach, through practicals, drawing exercises and real life examples.</p>
        <a class="more" href="#about">Meet Niisshu and Punit</a></div>
      <img loading="lazy" src="img/g-29463aw1.webp" width="640" height="640" alt="Punit Jain checking directions inside a showroom">
    </div></section>

    <section class="reviews"><div class="wrap"><h2>In their clients’ words</h2></div>
      <div class="track" tabindex="0" role="region" aria-label="Client reviews, scroll sideways">${D.reviews.map(([q, n, s]) => `<figure><blockquote>${q}</blockquote><figcaption><b>${n}</b>${s}</figcaption></figure>`).join('')}</div></section>

    <section class="watch"><div class="wrap"><h2>Hear them explain it</h2><div class="videos">${D.videos.slice(0, 3).map(video).join('')}</div></div></section>

    <section class="learn"><div class="wrap"><h2>Learn to do it yourself</h2><p class="lead">Certified courses, taught online.</p>${courseRows()}</div></section>

    <section class="shop"><div class="wrap"><h2>Remedies for the shelf</h2><div class="products">${D.products.slice(0, 4).map(product).join('')}</div><a class="more" href="#products">See all eight products</a></div></section>
    ${closing()}`;

  const consultations = () => pageHead('Consultations', 'Five practices, each available online. Not sure which one? Book a call and describe the problem.') +
    `<section class="services"><div class="wrap">${serviceRows()}</div></section>${closing()}`;

  function service(slug) {
    const s = D.services.find((x) => x.slug === slug);
    if (!s) return missing();
    let extra = '';
    if (slug === 'tarot-reading') extra = `
      <section class="cards"><div class="wrap"><h2>Where is your question?</h2><p class="lead">Turn a card.</p>
        <div class="deck">${['Love', 'Relationships', 'Career', 'Finances'].map((t) => `<button class="card" data-card="${t}" aria-label="Turn this card"><span class="back"></span><span class="face">${t}</span></button>`).join('')}</div>
        <div id="card-out" aria-live="polite"></div></div></section>`;
    if (slug === 'switchwords-magick') extra = `
      <section class="words"><div class="wrap"><h2>Three words to try</h2><dl>${D.switchwords.map(([w, a, b]) => `<div><dt>${w}</dt><dd>${a} to ${b.toLowerCase()}</dd></div>`).join('')}</dl>
        <p>The idea was first researched by James T. Mangan.</p></div></section>`;
    if (slug === 'scientific-vaastu') extra = `
      <section class="areas-all"><div class="wrap"><h2>Vaastu for</h2>${Object.entries(D.areas).map(([k, v]) => `<details><summary>${k} <span>${v.length}</span></summary><p>${v.join(', ')}</p></details>`).join('')}</div></section>`;
    return pageHead(s.name, s.line, `<p class="bring"><b>You bring</b> ${s.bring}</p><div class="acts">${bookBtn('Book a call', s.name)}${waLink('WhatsApp us', 'line light')}</div>`) +
      `<section class="detail"><div class="wrap">${groups(s.groups)}</div></section>${extra}${closing(undefined, s.name)}`;
  }

  const courses = () => pageHead('Courses', 'Certified courses with Niisshu Jain and Punit Jain, taught through practicals, drawing exercises and real life examples.') +
    `<section class="learn"><div class="wrap">${courseRows()}</div></section>
     <section class="strip"><div class="wrap">${['class1', '62164cl1', '1855159'].map((f) => photo(D.gallery.find((g) => g[0] === f))).join('')}</div></section>${closing('Ask about the next batch.', 'A course')}`;

  function course(slug) {
    const c = D.courses.find((x) => x.slug === slug);
    if (!c) return missing();
    return pageHead(`${c.name} course`, c.intro, `
      <dl class="facts"><div><dt>Fee</dt><dd>${c.fee}</dd></div><div><dt>Length</dt><dd>${c.length}</dd></div><div><dt>Class time</dt><dd>${c.time}</dd></div><div><dt>Open to</dt><dd>${c.who}</dd></div><div><dt>You earn</dt><dd>Certification</dd></div></dl>
      <div class="acts">${bookBtn('Ask about this course', `Course: ${c.name}`)}</div>`) +
      `<section class="detail"><div class="wrap">${groups(c.groups)}</div></section>${closing('Ask about the next batch.', `Course: ${c.name}`)}`;
  }

  const products = () => pageHead('Products', 'Lamps, crystals, mirrors and camphor. Ask for a price on WhatsApp.') +
    `<section class="shop"><div class="wrap"><div class="products">${D.products.map(product).join('')}</div></div></section>${closing('Not sure what your home needs?')}`;

  const about = () => pageHead('Niisshu and Punit Jain', 'A couple with 19 years of experience in Scientific Vaastu.') + `
    <section class="story"><div class="wrap"><img src="img/couple.webp" width="608" height="656" alt="Punit Jain and Niisshu Jain">
      <div><p class="big">A person’s stars and a location’s surroundings both affect a place. Advice that skips either has not done justice to this ancient science.</p>
      <p>Vaastu For Happy Life is headed by Dr. Niisshu Jain and Acharya Punit J Jain. Any advice they give is carefully weighed before it is put into practice.</p>
      <p>Their institute teaches Scientific Vaastu and Vedic architecture with content that is modern, logical and still Vedic. Students learn through practicals, drawing exercises, demonstrations and real life examples.</p>${bookBtn('Book a call', '', 'maroon')}</div></div></section>
    <section class="strip"><div class="wrap">${['87581award5', '453121', '87581events5'].map((f) => photo(D.gallery.find((g) => g[0] === f))).join('')}</div></section>
    <section class="clients all"><div class="wrap"><h2>Clients</h2><ul>${D.clients.map(([f, n]) => `<li><img loading="lazy" src="img/c-${f}.webp" width="230" height="120" alt="${n}"></li>`).join('')}</ul></div></section>${closing()}`;

  const gallery = () => pageHead('Gallery', 'Site visits, classes, awards and client videos.') + `
    <section class="gal"><div class="wrap"><div class="filters" role="group" aria-label="Filter">${['All', 'Client visits', 'Classes', 'Awards and events', 'Videos'].map((c, i) => `<button data-filter="${c}" aria-pressed="${!i}">${c}</button>`).join('')}</div>
      <div class="grid" id="grid">${D.gallery.map(photo).join('')}</div>
      <div class="videos" id="vids">${D.videos.map(video).join('')}</div></div></section>${closing()}`;

  const contact = () => pageHead('Contact', `Open ${D.hours}.`) + `
    <section class="contact"><div class="wrap">
      <div><h2>Call</h2>${D.phones.map(([t, h]) => `<a href="tel:${h}">${t}</a>`).join('')}</div>
      <div><h2>Write</h2><a href="${HELLO}" target="_blank" rel="noopener">WhatsApp</a><a href="mailto:${D.email}">${D.email}</a></div>
      <div><h2>Visit</h2><p>${D.address}</p><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Vaastu For Happy Life, ' + D.address)}" target="_blank" rel="noopener">Open in Google Maps</a></div>
    </div></section>${closing()}`;

  const missing = () => pageHead('This page does not exist', 'The link may be old. Start again from the home page.', '<div class="acts"><a class="btn gold" href="#home">Go to the home page</a></div>');

  /* ---------- Router ---------- */
  const ROUTES = { '': home, consultations, courses, products, about, gallery, contact };
  let first = true;
  function render() {
    const name = location.hash.slice(1).replace(/^home$/, '');
    const [, kind, slug] = /^(consult|course)-(.+)$/.exec(name) || [];
    const page = kind ? { consult: 'consultations', course: 'courses' }[kind] : name;
    const view = kind === 'consult' ? () => service(slug) : kind === 'course' ? () => course(slug) : ROUTES[page] || missing;
    main.innerHTML = view();
    const h1 = $('h1', main);
    document.title = page ? `${h1.textContent} | Vaastu For Happy Life` : 'Vaastu For Happy Life | Vaastu without demolition, Delhi and online';
    $$('#nav a').forEach((a) => (page && a.getAttribute('href') === `#${page}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    setMenu(false);
    scrollTo({ top: 0, behavior: 'instant' });
    if (!first) h1.focus({ preventScroll: true });
    first = false;
    mount();
  }

  function mount() {
    scene = $('.scene', main);
    if (scene) scene.parts = {
      steps: $$('.scene-steps li', scene), turn: $$('[data-turn]', scene), walls: $$('.walls path', scene),
      zones: $$('[data-zone]', scene), cures: $$('.cure', scene), fit: $('.fit', scene), dial: $('.dial', scene), bed: $('.bed', scene),
    };
    if ($('#compass')) spinRing();
    if ($('#chips')) showTab(0);
    if ($('#dob')) $('#dob').max = L.isoDate(new Date());
    drawScene();
  }

  /* ---------- Scroll scene: scroll position in, drawing out ---------- */
  let scene = null, queued = false;
  const NORTH = 24; // the plot is inclined: true north sits 24 degrees off the wall
  function drawScene() {
    queued = false;
    if (!scene) return;
    const { steps, turn, walls, zones, cures, fit, dial: ring, bed } = scene.parts;
    const line = innerHeight * 0.72;
    const [a, b, c, d] = steps.map((s) => {
      const r = s.getBoundingClientRect();
      const t = clamp((line - r.top) / (r.height * 0.5));
      return calm.matches ? Number(t > 0.3) : t;
    });
    walls.forEach((w) => { w.style.strokeDashoffset = 1 - ease(a); });
    fit.style.opacity = clamp(a * 2 - 1);
    ring.style.opacity = clamp(b * 4);
    turn.forEach((g) => g.setAttribute('transform', `rotate(${(NORTH - 170 * (1 - ease(b))).toFixed(2)} 300 300)`));
    zones.forEach((z, i) => { z.style.opacity = clamp(c * 18 - i) * (1 - d * 0.55); });
    cures.forEach((g, i) => { const t = clamp(d * 6 - i); g.style.opacity = t; g.style.transform = `scale(${0.6 + 0.4 * ease(t)})`; });
    bed.style.transform = `rotate(${90 * ease(clamp(d * 6 - 4))}deg)`;
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(drawScene); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);

  /* ---------- Hero compass: spin it, and it swings back to north ---------- */
  function spinRing() {
    const box = $('#compass'), ring = $('#ring');
    let angle = calm.matches ? 0 : -150, speed = 0, held = null, raf = 0;
    const draw = () => ring.setAttribute('transform', `rotate(${angle.toFixed(2)} 300 300)`);
    let last = 0;
    const start = () => { last = 0; raf = requestAnimationFrame(swing); };
    const swing = (now) => {
      if (!ring.isConnected) return;
      // Fixed 1/60 s steps, so the swing takes the same time on every screen.
      let ticks = last ? Math.min(60, Math.round((now - last) / 16.67)) : 1;
      if (ticks) last = now;
      while (ticks-- > 0) { speed = (speed - angle * 0.012) * 0.955; angle += speed; } // spring pull, then friction
      if (Math.abs(angle) < 0.05 && Math.abs(speed) < 0.05) { angle = 0; draw(); return; }
      draw();
      raf = requestAnimationFrame(swing);
    };
    const at = (e) => { const r = box.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
    box.addEventListener('pointerdown', (e) => { cancelAnimationFrame(raf); held = at(e); speed = 0; box.setPointerCapture(e.pointerId); });
    box.addEventListener('pointermove', (e) => {
      if (held === null) return;
      const now = at(e); let step = now - held;
      if (step > 180) step -= 360; if (step < -180) step += 360;
      angle += step; held = now; draw();
    });
    const drop = () => {
      if (held === null) return;
      held = null; angle = ((angle + 180) % 360 + 360) % 360 - 180;
      if (calm.matches) { angle = 0; draw(); } else start();
    };
    box.addEventListener('pointerup', drop);
    box.addEventListener('pointercancel', drop);
    draw();
    if (!calm.matches) start();
  }

  /* ---------- Booking state ---------- */
  const blank = () => ({ service: '', topics: [], day: '', hour: null, name: '', phone: '', note: '' });
  let state = blank();
  try { state = { ...blank(), ...JSON.parse(sessionStorage.getItem('booking') || '{}') }; } catch { /* storage blocked or damaged: start empty */ }
  const save = () => { try { sessionStorage.setItem('booking', JSON.stringify(state)); } catch { /* private mode: keep it in memory */ } };
  const toggleTopic = (t) => { state.topics = state.topics.includes(t) ? state.topics.filter((x) => x !== t) : [...state.topics, t]; save(); };

  function showTab(i) {
    $$('[role=tab]').forEach((t, n) => { t.setAttribute('aria-selected', n === i); t.tabIndex = n === i ? 0 : -1; });
    const key = Object.keys(D.areas)[i];
    $('#chips').setAttribute('aria-labelledby', `tab-${i}`);
    $('#chips').innerHTML = D.areas[key].map((t) => `<button class="chip" data-topic="${t}" aria-pressed="${state.topics.includes(t)}">${t}</button>`).join('');
    showPicked();
  }
  function showPicked() {
    const box = $('#picked'); if (!box) return;
    const n = state.topics.length;
    box.classList.toggle('on', n > 0);
    box.innerHTML = n ? `<p><b>${n} chosen</b> <span>${state.topics.join(', ')}</span></p><div><button class="clear" data-clear>Clear</button>${bookBtn('Book a call', 'Scientific Vaastu')}</div>` : '';
  }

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
      foot.innerHTML = `<button type="button" class="btn line" data-back>Back</button><a class="btn gold" id="send" href="${L.whatsappUrl(text)}" target="_blank" rel="noopener">Send on WhatsApp</a>`;
      return;
    }
    foot.innerHTML = `${step > 1 ? '<button type="button" class="btn line" data-back>Back</button>' : `<a class="btn line" href="tel:${D.phones[0][1]}">${D.phones[0][0]}</a>`}<button class="btn gold" data-next>${step === 3 ? 'Review' : 'Continue'}</button>`;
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
    if ((el = hit('[data-topic]'))) { toggleTopic(el.dataset.topic); el.setAttribute('aria-pressed', state.topics.includes(el.dataset.topic)); return showPicked(); }
    if (hit('[data-clear]')) { state.topics = []; save(); $$('.chip').forEach((c) => c.setAttribute('aria-pressed', 'false')); showPicked(); return $('[role=tab][aria-selected=true]').focus(); }
    if ((el = hit('[role=tab]'))) return showTab($$('[role=tab]').indexOf(el));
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
      $('#card-out').innerHTML = `<p>Your question is about ${el.dataset.card.toLowerCase()}. Bring it to a reading.</p>${bookBtn('Book a tarot call', 'Tarot Reading')}`;
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setMenu(false);
    if (e.target.matches('[role=tab]') && /Arrow(Left|Right)/.test(e.key)) {
      const t = $$('[role=tab]'), i = (t.indexOf(e.target) + (e.key === 'ArrowRight' ? 1 : t.length - 1)) % t.length;
      showTab(i); t[i].focus();
    }
  });
  document.addEventListener('submit', (e) => {
    if (e.target.id !== 'birth') return;
    e.preventDefault();
    const steps = L.birthNumberSteps($('#dob').value), out = $('#number');
    $('#dob-err').textContent = steps ? '' : 'Enter a real date of birth, not in the future.';
    if (!steps) return $('#dob').focus();
    const last = steps[steps.length - 1];
    out.innerHTML = `<strong>${last}</strong><p>${$('#dob').value.replace(/\D/g, '').split('').join(' + ')} = ${steps.join(', then ')}</p>
      <p>What does ${last} say about your name, colours, directions and dates? That is what a numerology call is for.</p>${bookBtn('Book a numerology call', 'Numerology')}`;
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
