/* Vaastu For Happy Life, v6. No libraries.
   Every part checks that its markup is on the page, so one file serves the home page and the inner pages. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const WA = 'https://wa.me/' + document.body.dataset.wa + '?text=';

  /* ---------- Call note: what the visitor picked, kept in this browser only.
     Never holds a name, a phone number or a birth date. ---------- */
  const KEY = 'vfhl-note';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  let note = read().filter((x) => typeof x === 'string').slice(0, 12);
  const toast = $('.toast');
  let toastT;
  const say = (t) => { if (!toast) return; toast.textContent = t; toast.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('on'), 2200); };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(note)); } catch { /* private window: the note lasts for this page */ } paintNote(); };
  const add = (t, quiet) => { if (!note.includes(t)) { note.push(t); save(); if (!quiet) say('Added to your call note'); } };
  const drop = (t) => { note = note.filter((x) => x !== t); save(); };

  /* Health stays out of any message we prepare. The visitor can add it in their own words. */
  const safe = () => note.filter((t) => !/health/i.test(t));
  const message = (when) => {
    const about = safe();
    return ['Hello, I’d like to book a free call.', about.length ? 'About: ' + about.join(', ') + '.' : '', when ? 'Preferred time: ' + when + '.' : ''].filter(Boolean).join(' ');
  };

  function paintNote() {
    $$('.dock .count').forEach((n) => { n.textContent = note.length ? note.length + (note.length === 1 ? ' thing' : ' things') + ' on your note' : 'Pick a day and time'; });
    $$('.add').forEach((b) => {
      const on = note.includes(b.dataset.add);
      b.setAttribute('aria-pressed', String(on));
      b.textContent = on ? 'Added to my call' : (b.dataset.say || 'Add this to my call');
    });
    const ul = $('.note');
    if (ul) {
      ul.replaceChildren(...note.map((t) => {
        const li = document.createElement('li'); li.append(t);
        const x = document.createElement('button'); x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', 'Remove ' + t);
        x.addEventListener('click', () => { drop(t); ($('.note button') || $('.quick button')).focus(); });
        li.append(x); return li;
      }));
      $('.note-empty').hidden = note.length > 0;
      $$('.quick button').forEach((b) => { b.hidden = note.includes(b.dataset.quick); });
    }
    $$('a[data-chat]').forEach((a) => { a.href = WA + encodeURIComponent(message()); });
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.add');
    if (b) { const t = b.dataset.add; if (note.includes(t)) drop(t); else { add(t); fly(b); } }
    const a = e.target.closest('[data-pick]');
    if (a) add(a.dataset.pick, true);
  });

  /* ---------- Menu on small screens ---------- */
  const menu = $('.menu-btn'), nav = $('.head nav');
  if (menu) {
    const set = (on) => { nav.classList.toggle('open', on); menu.setAttribute('aria-expanded', String(on)); menu.textContent = on ? 'Close' : 'Menu'; document.documentElement.style.overflow = on ? 'hidden' : ''; };
    menu.addEventListener('click', () => set(!nav.classList.contains('open')));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); menu.focus(); } });
  }

  /* ---------- Hero lotus. The page head works out where the sun is (vfhlSun) and picks the sky (vfhlSky).
     Here the sun moves round the ring, the petal it shines on lights up, and the shadow falls the other way. ---------- */
  const dial = $('.hero .dial');
  if (dial) {
    const NAMES = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
    const sun = $('.sun'), line = $('.sun-line'), hours = $('.hours'), petals = $$('.petal', dial);
    const IST = 198e5, dayStart = () => Math.floor((Date.now() + IST) / 864e5) * 864e5 - IST;
    let live = true;
    const place = () => {
      if (live) hours.value = Math.floor((Date.now() - dayStart()) / 6e4);
      const at = new Date(live ? Date.now() : dayStart() + hours.value * 6e4), s = vfhlSun(at), up = s.alt > -0.8, high = s.alt > 80, a = s.az * Math.PI / 180;
      const len = up ? Math.min(34, 13 / Math.tan(Math.max(s.alt, 12) * Math.PI / 180)) : 10, r = dial.offsetWidth * 330 / 720, side = Math.round(s.az / 45) % 8;
      $('.cast', dial).style.transform = `translate(${(-Math.sin(a) * len).toFixed(1)}px, ${(Math.cos(a) * len).toFixed(1)}px)`;
      sun.style.transform = `translate(${(Math.sin(a) * r).toFixed(1)}px, ${(-Math.cos(a) * r).toFixed(1)}px)`;
      sun.classList.toggle('down', !up);
      petals.forEach((p) => p.classList.toggle('sunny', up && !high && Number(p.dataset.az) === side * 45));
      vfhlSky(s.alt);
      const time = at.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });
      line.textContent = `${live ? 'It’s ' : 'At '}${time}${live ? '. The' : ', the'} sun is ` + (high ? 'almost overhead, so no one side of a home gets more of it.' : up ? `in the ${NAMES[side].replace('-', '-\u2060')}. That’s the side of a home it lights.` : 'down. Slide to see which side of a home it lights, hour by hour.');
      hours.setAttribute('aria-valuetext', time + (high ? ', sun almost overhead' : up ? ', sun in the ' + NAMES[side] : ', sun is down'));
    };
    hours.addEventListener('input', () => { live = false; place(); });
    place(); setInterval(() => live && place(), 60000); addEventListener('resize', place);
  }

  /* ---------- Motion. Drawings start when they are first seen; loops rest while their room is off screen. ---------- */
  const seen1 = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); seen1.unobserve(e.target); } }), { rootMargin: '0px 0px -18% 0px' });
  $$('[data-see]').forEach((x) => seen1.observe(x));
  const loops = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('live', e.isIntersecting)));
  $$('.room').forEach((x) => loops.observe(x));
  const calm = $('.calm-btn');
  const setCalm = (on) => { document.documentElement.classList.toggle('calm', on); calm.setAttribute('aria-pressed', String(on)); try { localStorage.setItem('vfhl-calm', on ? '1' : ''); } catch { /* private window */ } };
  let wasCalm = ''; try { wasCalm = localStorage.getItem('vfhl-calm'); } catch { /* private window */ }
  if (wasCalm) setCalm(true);
  calm.addEventListener('click', () => setCalm(!document.documentElement.classList.contains('calm')));
  const moving = () => !still.matches && !document.documentElement.classList.contains('calm');
  const PAINT = ['--c', '--se', '--s', '--n', '--w', '--e'];
  const petal = (i, frames, opts) => {
    const p = document.createElement('i'); p.className = 'petal-fall'; p.style.setProperty('--pc', `var(${PAINT[i % 6]})`); document.body.append(p);
    p.animate(frames, { fill: 'both', ...opts }).finished.then(() => p.remove());
  };
  /* A petal carries what was added to the call note down to the booking button */
  const fly = (from) => {
    const to = $('.dock:not(.away) .go') || $('.note'); if (!moving() || !to) return;
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), x = a.left + a.width / 2, y = a.top, u = b.left + b.width / 2, v = Math.min(Math.max(b.top, 0), innerHeight);
    petal(note.length, [
      { transform: `translate(${x}px, ${y}px) scale(.6)`, opacity: 0 },
      { transform: `translate(${(x + u) / 2}px, ${Math.min(y, v) - 90}px) rotate(200deg) scale(1.5)`, opacity: 1, offset: .45 },
      { transform: `translate(${u}px, ${v}px) rotate(420deg) scale(.7)`, opacity: .2 }], { duration: 900, easing: 'cubic-bezier(.45, .05, .35, 1)' });
  };
  const shower = () => { if (moving()) for (let i = 0; i < 26; i++) {
    const x = Math.random() * innerWidth, turn = 200 + Math.random() * 500;
    petal(i, [{ transform: `translate(${x}px, -40px)` }, { transform: `translate(${x + 60 - Math.random() * 120}px, ${innerHeight + 40}px) rotate(${turn}deg)` }], { duration: 2400 + Math.random() * 1600, delay: Math.random() * 700, easing: 'cubic-bezier(.3, .3, .7, 1)' });
  } };

  /* ---------- The dock stays out of the way while the page already shows a booking button or the form ---------- */
  const bar = $('.dock');
  if (bar) {
    const own = [$('.hero .btn') || $('.top .btn'), $('.slip')].filter(Boolean), on = new Set();
    const io = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? on.add(e.target) : on.delete(e.target))); bar.classList.toggle('away', on.size > 0); bar.classList.add('ready'); });
    own.forEach((x) => io.observe(x)); if (!own.length) bar.classList.add('ready');
  }

  /* ---------- The walk: rooms fill in on the small plan as they are visited ---------- */
  const rooms = $$('.room[id]'), dock = $('.dock'), dlg = $('.rooms-menu');
  if (rooms.length && dock) {
    const seen = new Set(), rects = Object.fromEntries($$('.dock .mini [data-room]').map((r) => [r.dataset.room, r]));
    let now = '';
    const enter = (id) => {
      if (id === now) return; now = id; seen.add(id);
      rooms.forEach((r) => { rects[r.id].classList.toggle('on', seen.has(r.id)); rects[r.id].classList.toggle('now', r.id === id); });
      $$('.rooms-menu .petal').forEach((c) => c.classList.toggle('seen', seen.has(c.dataset.room)));
      $('.dock .where').firstChild.textContent = $('#' + id).dataset.dir;
      $('.dock .where small').textContent = seen.size === rooms.length ? 'All nine rooms seen' : `${seen.size} of ${rooms.length} rooms seen`;
    };
    /* The current room is the one crossing the middle of the screen */
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) enter(e.target.id); }), { rootMargin: '-50% 0px -50% 0px' });
    rooms.forEach((r) => io.observe(r));
    $('.dock .plan-btn').addEventListener('click', () => dlg.showModal());
    dlg.addEventListener('click', (e) => { if (e.target.closest('a, .close')) dlg.close(); });
  }

  /* ---------- Room 2: six doors ---------- */
  const doors = $$('.dr');
  if (doors.length) {
    const data = JSON.parse($('#needs-data').textContent);
    let mode = 'better', cur = 0;
    const show = () => {
      const n = data[cur], [q, look] = n[mode];
      doors.forEach((d, i) => d.setAttribute('aria-pressed', String(i === cur)));
      $$('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
      $('.answer q').textContent = q; $('.answer .look').textContent = look;
      $('.answer .see').replaceChildren(...n.links.flatMap((l, i) => {
        const a = document.createElement('a'); a.href = l.href; a.textContent = l.name;
        return i ? [' and ', a] : ['Read more: ', a];
      }), '.');
      $('.answer .add').dataset.add = n.name;
      paintNote();
    };
    doors.forEach((d, i) => d.addEventListener('click', () => { cur = i; show(); }));
    $$('[data-mode]').forEach((b) => b.addEventListener('click', () => { mode = b.dataset.mode; show(); }));
    show();
  }

  /* ---------- Room 3: services. Tabs on wide screens, each panel under its own name on phones ---------- */
  const list = $('.svc-list');
  if (list) {
    const tabs = $$('[role="tab"]', list), panels = tabs.map((t) => $('#' + t.getAttribute('aria-controls'))), side = $('.svc-side');
    const narrow = matchMedia('(max-width: 1080px)');
    const pick = (i, focus) => {
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; panels[k].hidden = k !== i; panels[k].classList.toggle('play', k === i); });
      if (focus) tabs[i].focus();
    };
    const lay = () => panels.forEach((p, i) => (narrow.matches ? tabs[i].parentElement : side).append(p));
    narrow.addEventListener('change', lay); lay();
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => pick(i));
      t.addEventListener('keydown', (e) => {
        const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (to !== undefined) { e.preventDefault(); pick((to + tabs.length) % tabs.length, true); }
      });
    });
    pick(0);
  }

  /* ---------- Room 4: photo wall ---------- */
  const frames = $('.frames');
  if (frames) $$('.frame-tools button').forEach((b) => b.addEventListener('click', () => frames.scrollBy({ left: Number(b.dataset.by) * frames.clientWidth * 0.7, behavior: still.matches ? 'auto' : 'smooth' })));

  /* ---------- Room 7: keep, enhance, correct ---------- */
  $$('.demo').forEach((d) => {
    const g = $('.plan', d), bs = $$('.steps3 button', d);
    let timers = [];
    const step = (i) => { g.dataset.step = i; bs.forEach((x, k) => x.setAttribute('aria-pressed', String(k === i))); };
    const stop = () => { timers.forEach(clearTimeout); timers = []; };
    bs.forEach((b, i) => b.addEventListener('click', () => { stop(); step(i); }));
    /* It plays through once by itself, then waits for the visitor. Touching anything stops it. */
    const io = new IntersectionObserver((es) => { if (!es[0].isIntersecting) return; io.disconnect(); if (moving() && g.dataset.step === '0') timers = [setTimeout(step, 2200, 1), setTimeout(step, 4800, 2)]; }, { threshold: .6 });
    io.observe(g); d.addEventListener('pointerdown', stop); d.addEventListener('focusin', stop);
  });

  /* ---------- How it works: online or a visit ---------- */
  $$('.ways').forEach((w) => $$('[data-way]', w).forEach((b) => b.addEventListener('click', () => {
    $$('[data-way]', w).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    $$('[data-list]', w).forEach((l) => { l.hidden = l.dataset.list !== b.dataset.way; l.classList.add('now'); });
  })));

  /* ---------- Numbers. Root: digits of the day added to one digit. Destiny: every digit of the date.
     The grid holds the digits of the date (zeros left out) plus those two numbers. ---------- */
  const PLANET = ['', 'the Sun', 'the Moon', 'Jupiter', 'Rahu', 'Mercury', 'Venus', 'Ketu', 'Saturn', 'Mars'];
  const one = (s) => { let n = [...String(s)].reduce((a, c) => a + Number(c), 0); while (n > 9) n = [...String(n)].reduce((a, c) => a + Number(c), 0); return n; };
  const words = (a) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
  const dob = $('.dob:not(.mob)');
  if (dob) {
    const [dI, mI, yI] = $$('input', dob), err = $('.dob-err');
    /* Two digits typed: move on to the next box */
    [[dI, mI], [mI, yI]].forEach(([f, to]) => f.addEventListener('input', () => { if (/^\d\d$/.test(f.value)) to.focus(); }));
    dob.addEventListener('submit', (e) => {
      e.preventDefault();
      const [d, m, y] = [dI, mI, yI].map((i) => (/^\d+$/.test(i.value.trim()) ? Number(i.value) : 0)), at = new Date(y, m - 1, d);
      /* new Date(1990, 1, 31) quietly becomes 3 March, so check that the parts come back unchanged */
      const real = y >= 1900 && at.getFullYear() === y && at.getMonth() === m - 1 && at.getDate() === d && at < new Date();
      [dI, mI, yI].forEach((i) => (real ? i.removeAttribute('aria-invalid') : i.setAttribute('aria-invalid', 'true')));
      err.textContent = real ? '' : 'Type your full date of birth, for example 24, 8 and 1990.';
      if (!real) { (d < 1 || d > 31 ? dI : m < 1 || m > 12 ? mI : y < 1900 ? yI : dI).focus(); return; }
      const [yy, mm, dd] = [String(y), String(m).padStart(2, '0'), String(d).padStart(2, '0')], root = one(dd), dest = one(dd + mm + yy);
      const digits = [...(dd + mm + yy)].filter((c) => c !== '0').map(Number).concat(root, dest);
      const missing = [];
      $$('.grid9 span').forEach((c) => {
        const n = Number(c.dataset.n), k = digits.filter((x) => x === n).length;
        c.classList.toggle('has', k > 0); c.textContent = k ? String(n).repeat(Math.min(k, 4)) : n;
        c.style.fontSize = k > 2 ? '1.35rem' : k > 1 ? '1.9rem' : ''; c.style.setProperty('--k', n); if (!k) missing.push(n);
      });
      $('.nres .res-h').textContent = `Root number ${root}, destiny number ${dest}`;
      $('.nres .n1').textContent = root === dest ? `In Indian numerology, ${root} goes with ${PLANET[root]}. Your two numbers are the same, which is one of the first things a numerologist would talk about.`
        : `In Indian numerology, ${root} goes with ${PLANET[root]} and ${dest} goes with ${PLANET[dest]}.`;
      $('.nres .n2').textContent = missing.length ? `Your grid has no ${words(missing)}. That isn’t bad news. It’s where the conversation usually starts.` : 'Every number is present in your grid, which is unusual.';
      note = note.filter((t) => !t.startsWith('My numbers'));
      const b = $('.nres .add'); b.dataset.add = `My numbers, ${root} and ${dest}`;
      const g9 = $('.grid9'); g9.classList.remove('told'); void g9.offsetWidth; g9.classList.add('told');
      $('.nres').hidden = false; $('.nums-wait')?.setAttribute('hidden', '');
      paintNote(); ask(0);
    });
    /* After the date, four short taps. Each answer goes on the call note. */
    const QA = [
      ['What would you like to talk about?', ['Love', 'Money', 'Family', 'Education', 'Home interiors', 'Just curious']],
      ['How do things feel today?', ['Good, I want better', 'Something feels stuck']],
      ['Where should we look first?', ['My home', 'My business', 'My numbers and chart']],
      ['Which language is easier on a call?', ['Hindi', 'English']],
    ];
    const box = $('.qa');
    const ask = (i) => {
      if (!box) return;
      box.hidden = false;
      const [q, opts] = QA[i] || [];
      const p = document.createElement('p'), c = document.createElement('div'); c.className = 'chips';
      if (!q) {
        p.textContent = 'That’s all we need. It’s on your call note.';
        const a = document.createElement('a'); a.className = 'btn'; a.href = box.dataset.book; a.textContent = 'Book my free call'; c.append(a);
      } else {
        p.textContent = `${q} (${i + 1} of ${QA.length})`;
        opts.forEach((o) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = o; b.addEventListener('click', () => {
          note = note.filter((t) => !opts.includes(t)); if (o !== 'Just curious') note.push(o); save(); ask(i + 1); $('button, a', box).focus({ preventScroll: true });
        }); c.append(b); });
      }
      box.replaceChildren(p, c);
    };
  }

  /* ---------- Mobile number total, worked out here and nowhere else ---------- */
  const mob = $('.mob');
  if (mob) mob.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $('input', mob), err = $('.mob-err'), n = input.value.replace(/\D/g, '').replace(/^(?:91|0)(?=\d{10}$)/, '');
    if (!/^[6-9]\d{9}$/.test(n)) { err.textContent = 'Type a 10-digit Indian mobile number. It should start with 6, 7, 8 or 9.'; input.setAttribute('aria-invalid', 'true'); input.focus(); return; }
    err.textContent = ''; input.removeAttribute('aria-invalid');
    const sum = [...n].reduce((a, c) => a + Number(c), 0), single = one(n), rep = [], miss = [];
    for (let d = 1; d < 10; d++) { const k = n.split(d).length - 1; if (k > 1) rep.push(`${d} (${k} times)`); if (!k) miss.push(d); }
    $('.mob-out').hidden = false; $('.mob-out .big-n').textContent = single;
    $('.mob-out .m1').textContent = `The ten digits add up to ${sum}, which comes down to ${single}. In Indian numerology, ${single} goes with ${PLANET[single]}.`;
    $('.mob-out .m2').textContent = `${rep.length ? 'Digits that repeat: ' + words(rep) + '.' : 'No digit repeats.'} ${miss.length ? 'Digits that are missing: ' + words(miss) + '.' : 'No digit from 1 to 9 is missing.'}`;
  });

  /* ---------- Booking. A prototype: it checks the form and shows the result, and sends nothing. ---------- */
  const form = $('.slip form');
  if (form) {
    const days = $('.days');
    const today = new Date();
    for (let i = 1; i <= 7; i++) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i), id = 'day' + i;
      const v = d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
      const inp = document.createElement('input'); inp.type = 'radio'; inp.name = 'day'; inp.id = id; inp.value = v;
      const l = document.createElement('label'); l.htmlFor = id; l.textContent = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
      days.append(inp, l);
    }
    $$('.quick button').forEach((b) => b.addEventListener('click', () => { add(b.dataset.quick, true); ($$('.quick button').find((x) => !x.hidden) || $('.note button')).focus({ preventScroll: true }); }));
    const fail = (name, text) => { const el = $('.err-' + name, form); el.textContent = text || ''; const f = form.elements[name]; if (f && f.setAttribute) text ? f.setAttribute('aria-invalid', 'true') : f.removeAttribute('aria-invalid'); return Boolean(text); };
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = new FormData(form), name = String(f.get('name')).trim(), phone = String(f.get('phone')).replace(/\D/g, '');
      const bad = [
        ['when', fail('when', f.get('day') && f.get('time') ? '' : 'Pick a day and a time that suit you.')],
        ['name', fail('name', name.length > 1 ? '' : 'Tell us what to call you.')],
        ['phone', fail('phone', /^(91|0)?[6-9]\d{9}$/.test(phone) || (phone.length >= 8 && phone.length <= 15 && String(f.get('phone')).trim().startsWith('+')) ? '' : 'Type a 10-digit mobile number, or start with + for a number outside India.')],
      ].find((x) => x[1]);
      if (bad) { (bad[0] === 'when' ? $('.days input') : form.elements[bad[0]]).focus(); return; }
      const when = `${f.get('day')}, ${String(f.get('time')).toLowerCase()}`;
      const done = $('.done');
      $('.res-h', done).textContent = `${name}, that’s your call request.`;
      $('.d1', done).textContent = `${when} Indian time, in ${f.get('lang')}. ${(f.get('city') || '').trim() ? `You’re in ${f.get('city').trim()}. ` : ''}${note.length ? 'You’d like to talk about: ' + note.join(', ') + '.' : 'You can decide on the call what to talk about.'}`;
      $('.d-wa', done).href = WA + encodeURIComponent(message(when)); // no name or number in the link
      form.hidden = true; done.hidden = false; $('.res-h', done).focus(); shower();
    });
    $('.again').addEventListener('click', () => { $('.done').hidden = true; form.hidden = false; form.elements.name.focus(); });
  }

  paintNote();
})();
