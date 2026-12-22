/* Shared motion and page logic for the v2 prototypes. Plain JavaScript, no libraries.
   Every effect is optional: with reduced motion or no JavaScript the content stays complete. */
(function () {
  document.documentElement.classList.remove('no-js');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const V = window.VAASTU = window.VAASTU || {};
  V.reduced = reduced;

  /* ---------- Contact details (to confirm with the client) ---------- */
  V.phone = '+91 96436 53294';
  V.tel = 'tel:+919643653294';
  V.wa = (msg) => 'https://wa.me/919643653294?text=' + encodeURIComponent(msg || "Hello, I'd like a free first discussion.");

  /* ---------- Split headings into words for a masked reveal ---------- */
  document.querySelectorAll('[data-split]').forEach((el) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement('span'); w.className = 'w';
            const s = document.createElement('span'); s.textContent = part; s.style.setProperty('--i', i++);
            w.appendChild(s); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el); el.classList.add('split');
    if (!el.hasAttribute('data-reveal')) el.setAttribute('data-reveal', '');
  });

  /* ---------- Reveal on view ---------- */
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  const firstScreen = [];
  document.querySelectorAll('[data-reveal]').forEach((el) => {
    // Anything already on the first screen starts at once, so the headline never waits on the observer.
    if (el.getBoundingClientRect().top < innerHeight * 0.95) firstScreen.push(el); else io.observe(el);
  });
  void document.body.offsetWidth; // commit the hidden state so the transition runs
  setTimeout(() => firstScreen.forEach((el) => el.classList.add('in')), 30);

  /* ---------- Scroll-driven values: parallax and scene progress ---------- */
  const para = [...document.querySelectorAll('[data-parallax]')];
  const scenes = [...document.querySelectorAll('[data-scene]')];
  const head = document.querySelector('.site-head');
  const dock = document.querySelector('.dock');
  const float = document.querySelector('.wa-float');
  let lastY = scrollY, ticking = false;
  function onScroll() {
    ticking = false;
    const y = scrollY, vh = innerHeight;
    if (head) {
      head.classList.toggle('solid', y > 40);
      head.classList.toggle('hide', y > 500 && y > lastY + 4);
      if (y < lastY - 4) head.classList.remove('hide');
    }
    if (dock) dock.classList.toggle('show', y > vh * 0.7);
    if (float) float.classList.toggle('show', y > vh * 0.9);
    lastY = y;
    if (!reduced) para.forEach((el) => {
      const r = el.getBoundingClientRect();
      const k = parseFloat(el.dataset.parallax) || 0.1;
      const mid = r.top + r.height / 2 - vh / 2;
      el.style.transform = `translate3d(0,${(-mid * k).toFixed(1)}px,0)`;
    });
    scenes.forEach((el) => {
      const r = el.getBoundingClientRect();
      // "through": progress while the section passes the reading line. Otherwise: progress of a tall sticky scene.
      const total = r.height - vh;
      const raw = el.dataset.scene === 'through' ? (vh * 0.7 - r.top) / r.height : (total > 0 ? -r.top / total : (r.top < vh ? 1 : 0));
      const p = Math.min(1, Math.max(0, raw));
      el.style.setProperty('--p', p.toFixed(4));
      if (el._onProgress) el._onProgress(p);
    });
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  V.refresh = onScroll;
  requestAnimationFrame(onScroll);

  /* ---------- Pointer effects: 3D tilt with glare, magnetic buttons ---------- */
  if (fine && !reduced) {
    document.querySelectorAll('[data-tilt]').forEach((el) => {
      const max = parseFloat(el.dataset.tilt) || 8;
      let raf = 0, tx = 0, ty = 0, cx = 0, cy = 0;
      const loop = () => {
        cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12;
        el.style.transform = `perspective(900px) rotateX(${(-cy * max).toFixed(2)}deg) rotateY(${(cx * max).toFixed(2)}deg)`;
        el.style.setProperty('--gx', (50 + cx * 50) + '%'); el.style.setProperty('--gy', (50 + cy * 50) + '%');
        if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.001) raf = requestAnimationFrame(loop); else raf = 0;
      };
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        tx = (e.clientX - r.left) / r.width * 2 - 1; ty = (e.clientY - r.top) / r.height * 2 - 1;
        if (!raf) raf = requestAnimationFrame(loop);
      });
      el.addEventListener('pointerleave', () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(loop); });
    });
    document.querySelectorAll('.btn').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        b.style.setProperty('--mx', x + 'px'); b.style.setProperty('--my', y + 'px');
        if (b.hasAttribute('data-magnetic')) b.style.transform = `translate(${(x - r.width / 2) * 0.12}px,${(y - r.height / 2) * 0.18}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* ---------- Damped spring (real physics, used for needles and cards) ---------- */
  V.spring = function (opts) {
    const s = { x: opts.from || 0, v: opts.velocity || 0, target: opts.to || 0, k: opts.stiffness || 120, c: opts.damping || 9, m: opts.mass || 1 };
    let raf = 0, last = 0;
    const step = (t) => {
      const dt = Math.min(0.032, (t - last) / 1000 || 0.016); last = t;
      const f = -s.k * (s.x - s.target) - s.c * s.v;
      s.v += (f / s.m) * dt; s.x += s.v * dt;
      opts.onUpdate(s.x);
      if (Math.abs(s.v) < 0.01 && Math.abs(s.x - s.target) < 0.01) { s.x = s.target; opts.onUpdate(s.x); raf = 0; return; }
      raf = requestAnimationFrame(step);
    };
    s.set = (target, kick) => { s.target = target; if (kick) s.v += kick; if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
    if (reduced) { opts.onUpdate(s.target); s.set = (t) => { s.target = s.x = t; opts.onUpdate(t); }; }
    else s.set(s.target);
    return s;
  };

  /* ---------- Brass compass: needle swings and settles on north, wobbles with the pointer ---------- */
  V.compass = function (svg, northDeg) {
    const needle = svg.querySelector('.needle');
    const rose = svg.querySelector('.rose');
    if (!needle) return;
    const north = northDeg || 0;
    const sp = V.spring({ from: north + 140, to: north, stiffness: 38, damping: 3.2, onUpdate: (a) => needle.setAttribute('transform', `rotate(${a} 100 100)`) });
    if (rose && !reduced) {
      const rsp = V.spring({ from: -25, to: 0, stiffness: 14, damping: 5, onUpdate: (a) => rose.setAttribute('transform', `rotate(${a} 100 100)`) });
      svg._rose = rsp;
    }
    if (fine && !reduced) {
      let lastX = null;
      addEventListener('pointermove', (e) => {
        if (lastX !== null) { const dx = e.clientX - lastX; if (Math.abs(dx) > 2) sp.set(north, dx * 0.9); }
        lastX = e.clientX;
      }, { passive: true });
    }
    svg.addEventListener('click', () => sp.set(north, 260 * (Math.random() > .5 ? 1 : -1)));
    return sp;
  };

  /* ---------- Dust drifting through a sunbeam (canvas) ---------- */
  V.dust = function (canvas, opts) {
    if (reduced) return;
    const o = Object.assign({ count: 70, color: '255,236,200', angle: -0.35 }, opts);
    const ctx = canvas.getContext('2d');
    let w, h, dpr, parts = [], on = true;
    const resize = () => {
      dpr = Math.min(2, devicePixelRatio || 1);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize(); addEventListener('resize', resize);
    for (let i = 0; i < o.count; i++) parts.push({ x: Math.random(), y: Math.random(), z: Math.random(), p: Math.random() * 6.28 });
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) requestAnimationFrame(draw); }).observe(canvas);
    function draw(t) {
      if (!on) return;
      ctx.clearRect(0, 0, w, h);
      for (const d of parts) {
        d.p += 0.004 + d.z * 0.004;
        d.x += (0.00012 + d.z * 0.00018) + Math.sin(d.p) * 0.00025;
        d.y += -0.00008 + Math.cos(d.p * 0.7) * 0.0003;
        if (d.x > 1.05) d.x = -0.05; if (d.y < -0.05) d.y = 1.05; if (d.y > 1.05) d.y = -0.05;
        const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(d.p * 1.7));
        const r = 0.6 + d.z * 2.1;
        const g = ctx.createRadialGradient(d.x * w, d.y * h, 0, d.x * w, d.y * h, r * 3);
        g.addColorStop(0, `rgba(${o.color},${(0.55 * twinkle * (0.4 + d.z)).toFixed(3)})`);
        g.addColorStop(1, `rgba(${o.color},0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(d.x * w, d.y * h, r * 3, 0, 6.283); ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  };

  /* ---------- Draw SVG strokes as if a pen is drawing them ---------- */
  V.prepareStrokes = function (root) {
    root.querySelectorAll('[data-draw]').forEach((p) => {
      const len = p.getTotalLength ? p.getTotalLength() : 1000;
      p.style.strokeDasharray = len; p.style.strokeDashoffset = reduced ? 0 : len; p._len = len;
    });
  };
  V.drawStrokes = function (root, delayStep) {
    [...root.querySelectorAll('[data-draw]')].forEach((p, i) => {
      if (reduced) return;
      p.style.transition = `stroke-dashoffset ${p.dataset.dur || 1.6}s cubic-bezier(.6,.1,.2,1) ${(p.dataset.delay ?? i * (delayStep || 0.08))}s`;
      setTimeout(() => { p.style.strokeDashoffset = 0; }, 30);
    });
  };

  /* ---------- Services: render cards with animated pointers ---------- */
  V.services = [
    ['Scientific Vaastu', 'Homes, offices, plots', 'Your space read by direction', 'Keep what works, fix the rest', 'Usually no walls broken'],
    ['Vaastu Interiors', 'Design that also feels right', 'Interior design guided by Vaastu', 'Beautiful rooms that also feel right', 'Normal interiors stop at looks'],
    ['Astrology', 'Your birth chart, personally', 'Your birth chart, read personally', 'Clarity before big life decisions', 'Not a generic daily horoscope'],
    ['Numerology', 'Names, dates and numbers', 'The numbers in name and birth', 'Choose names and dates with reason', 'Your numbers, not lucky guesses'],
    ['Watch Numerology', 'The watch on your wrist', 'Your watch, read through numbers', 'Know why one watch suits you', 'Looks at the watch itself'],
    ['Phone Number Numerology', 'Your mobile number', 'Your mobile number’s digits, studied', 'Know before you change numbers', 'Matched with your birth numbers'],
    ['Tarot Reading', 'One question, 78 cards', 'One question, explored through cards', 'A calm second view on choices', 'A personal reading, not an app'],
    ['Switchwords Magick', 'One word at a time', 'Single words used like affirmations', 'Easy to learn, easy to use', 'One word, no long chants'],
    ['Angel Reading', 'Guidance through angel cards', 'Guidance through angel card imagery', 'A gentle space to reflect', 'Centred on angels and symbols'],
  ];
  V.renderServices = function (host, imgBase) {
    host.innerHTML = V.services.map((s, i) => `
      <div class="svc" data-reveal style="--d:${(i % 3) * 0.08}s">
        <img src="${imgBase}${i}.webp" alt="" loading="lazy" width="1024" height="498">
        <button class="svc-toggle" type="button" aria-expanded="false" aria-controls="svc-${i}">
          <span class="svc-top"><span><span class="svc-name">${s[0]}</span><span class="svc-tag">${s[1]}</span></span><span class="plus" aria-hidden="true"></span></span>
        </button>
        <div class="pointers" id="svc-${i}" role="region" aria-label="${s[0]}">
          <span class="pt-name">${s[0]}</span>
          <span class="pt"><b>What it is</b><span>${s[2]}</span></span>
          <span class="pt"><b>Benefit</b><span>${s[3]}</span></span>
          <span class="pt"><b>Different</b><span>${s[4]}</span></span>
          <a class="ask" href="${V.wa('Hello, I would like to know more about ' + s[0] + '.')}" target="_blank" rel="noopener" tabindex="-1">Ask about this on WhatsApp →</a>
        </div>
      </div>`).join('');
    const setOpen = (card, open) => {
      card.classList.toggle('open', open);
      card.querySelector('.svc-toggle').setAttribute('aria-expanded', open ? 'true' : 'false');
      card.querySelector('.ask').tabIndex = open ? 0 : -1;
    };
    host.querySelectorAll('.svc').forEach((card) => {
      card.querySelector('.svc-toggle').addEventListener('click', () => {
        const open = !card.classList.contains('open');
        host.querySelectorAll('.svc.open').forEach((o) => setOpen(o, false));
        setOpen(card, open);
      });
      card.querySelector('.pointers').addEventListener('click', (e) => { if (!e.target.closest('.ask')) setOpen(card, false); });
      card.addEventListener('keydown', (e) => { if (e.key === 'Escape') { setOpen(card, false); card.querySelector('.svc-toggle').focus(); } });
    });
    host.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
  };

  /* ---------- Demo lead form: validates, never sends ---------- */
  document.querySelectorAll('form.lead-form').forEach((f) => {
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      let first = null;
      f.querySelectorAll('[required]').forEach((inp) => {
        let ok = inp.value.trim() !== '';
        if (ok && inp.type === 'tel') ok = inp.value.replace(/\D/g, '').length >= 10;
        inp.setAttribute('aria-invalid', ok ? 'false' : 'true');
        const err = f.querySelector(`[data-err="${inp.name}"]`);
        if (err) err.textContent = ok ? '' : (inp.type === 'tel' ? 'Please enter a 10-digit mobile number.' : 'Please fill this in.');
        if (!ok && !first) first = inp;
      });
      if (first) { first.focus(); return; }
      f.classList.add('sent');
      const done = f.querySelector('.done'); if (done) { done.setAttribute('tabindex', '-1'); done.focus(); }
    });
  });

  /* ---------- Links with prefilled WhatsApp messages ---------- */
  document.querySelectorAll('[data-wa]').forEach((a) => {
    a.href = V.wa(a.dataset.wa || undefined); a.target = '_blank'; a.rel = 'noopener';
  });
  document.querySelectorAll('[data-tel]').forEach((a) => { a.href = V.tel; });

  /* ---------- Logo marquee: duplicate the track so it loops seamlessly ---------- */
  document.querySelectorAll('.marquee .track').forEach((t) => { t.innerHTML += t.innerHTML; t.querySelectorAll('img').forEach((im, i) => { if (i >= t.children.length / 2) im.alt = ''; }); });
})();
