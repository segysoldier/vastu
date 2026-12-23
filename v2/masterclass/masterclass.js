/* 03 · Masterclass: a dealt deck of ten questions, a number tool, a live watch, a drawn path. */
(function () {
  const V = window.VAASTU;
  V.renderServices(document.querySelector('[data-services]'), '../img/services/');
  document.querySelectorAll('canvas.dust').forEach((c) => V.dust(c, { count: 60, color: '255,214,150' }));

  /* Ten questions, dealt onto the table like real cards, turned over with a tap. */
  const Q = [
    ['Money', 'Earning well, but it never seems to stay?', 'The home’s money corners and your chart’s timing.'],
    ['Love & marriage', 'Waiting for the right match, or the right time?', 'Charts matched and timing read, gently.'],
    ['Family', 'Small arguments that never quite end?', 'Where each person sleeps, sits and eats.'],
    ['Children', 'A child’s focus, sleep or studies on your mind?', 'Their room, their desk and their numbers.'],
    ['Studies', 'Studying hard, but marks don’t show it?', 'Desk direction, light and the study corner.'],
    ['Career', 'Stuck at the same level for too long?', 'Your chart’s timing and your work seat.'],
    ['Business', 'Effort is high, but growth is slow?', 'Entrance, counter and the owner’s seat.'],
    ['Home', 'Moving, renovating or buying soon?', 'The plot, the plan and the rooms you use most.'],
    ['Peace of mind', 'Restless at home without knowing why?', 'Light, clutter and the centre of the home.'],
    ['A decision', 'A choice you keep putting off?', 'Tarot or your chart, for a calmer second view.'],
  ];
  const deck = document.querySelector('[data-deck]');
  deck.innerHTML = Q.map((q, i) => `
    <button class="flip" type="button" aria-pressed="false" aria-label="${q[0]}: turn the card">
      <span class="inner">
        <span class="face card-back"><span class="no">${String(i + 1).padStart(2, '0')}</span><span class="area">${q[0]}</span></span>
        <span class="face card-front"><span class="area">${q[0]}</span><span class="q">${q[1]}</span><span class="look"><b>What we look at</b>${q[2]}</span><a href="${V.wa('Hello, I have a question about ' + q[0].toLowerCase() + ' for the weekly session.')}" target="_blank" rel="noopener" tabindex="-1">Ask about this →</a></span>
      </span>
    </button>`).join('');
  const cards = [...deck.querySelectorAll('.flip')];
  cards.forEach((c) => c.addEventListener('click', (e) => {
    if (e.target.closest('a')) return;
    const open = !c.classList.contains('open');
    c.classList.toggle('open', open); c.setAttribute('aria-pressed', open);
    c.querySelector('a').tabIndex = open ? 0 : -1;
  }));
  // Deal: every card starts stacked at the centre of the table, then flies to its place.
  if (!V.reduced) {
    const box = deck.getBoundingClientRect();
    cards.forEach((c, i) => {
      const r = c.getBoundingClientRect();
      const dx = box.left + box.width / 2 - (r.left + r.width / 2), dy = box.top + box.height / 2 - (r.top + r.height / 2);
      c.style.transition = 'none';
      c.style.transform = `translate(${dx}px,${dy}px) rotate(${(i % 2 ? 1 : -1) * (4 + i * 1.5)}deg)`;
      c.style.opacity = '0';
    });
    const deal = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; deal.disconnect();
      cards.forEach((c, i) => setTimeout(() => { c.style.transition = ''; c.style.opacity = '1'; c.style.transform = ''; }, 120 + i * 90));
      setTimeout(() => { cards[0].classList.add('open'); cards[0].setAttribute('aria-pressed', 'true'); cards[0].querySelector('a').tabIndex = 0; }, 1500);
    }, { threshold: 0.25 });
    deal.observe(deck);
  }

  /* Mobile number: digits become tiles, then add down to a single number. Stays on this screen. */
  const mob = document.getElementById('mob'), tiles = document.querySelector('.tiles'), sum = document.querySelector('.sum'), ask = document.getElementById('mob-ask');
  let t = 0;
  mob.addEventListener('input', () => {
    const digits = mob.value.replace(/\D/g, '').slice(-10);
    tiles.innerHTML = [...digits].map((d, i) => `<span style="--i:${i}">${d}</span>`).join('');
    clearTimeout(t); sum.innerHTML = ''; ask.hidden = true;
    if (digits.length < 10) { if (digits.length) sum.textContent = `${10 - digits.length} more digit${digits.length === 9 ? '' : 's'}…`; return; }
    t = setTimeout(() => {
      let n = [...digits].reduce((a, d) => a + +d, 0); const chain = [digits.split('').join(' + ') + ' = ' + n];
      while (n > 9) { const s = String(n).split('').reduce((a, d) => a + +d, 0); chain.push(String(n).split('').join(' + ') + ' = ' + s); n = s; }
      sum.innerHTML = `<span class="chain">${chain.join('<br>')}</span><span class="final"><b>${n}</b><span>Your number adds up to <strong>${n}</strong>. What ${n} means for you depends on your birth date.</span></span>`;
      ask.href = V.wa(`Hello, my mobile number adds up to ${n}. What does that mean for me?`);
      ask.hidden = false;
    }, 350);
  });

  /* A watch that keeps real time, with a sweeping seconds hand. */
  const w = document.querySelector('.watch'), marks = w.querySelector('.marks');
  let m = '';
  for (let i = 0; i < 60; i++) {
    const a = i * 6 * Math.PI / 180, big = i % 5 === 0, r1 = 72, r2 = big ? 62 : 68;
    m += `<line x1="${110 + r1 * Math.sin(a)}" y1="${110 - r1 * Math.cos(a)}" x2="${110 + r2 * Math.sin(a)}" y2="${110 - r2 * Math.cos(a)}" stroke="#2a2016" stroke-width="${big ? 2.4 : .8}" stroke-linecap="round"/>`;
  }
  marks.innerHTML = m;
  const H = w.querySelector('.h'), M = w.querySelector('.m'), S = w.querySelector('.s'), now = document.querySelector('.watch-line .now');
  const tick = () => {
    const d = new Date(), ms = d.getMilliseconds(), s = d.getSeconds() + (V.reduced ? 0 : ms / 1000), mi = d.getMinutes() + s / 60, h = (d.getHours() % 12) + mi / 60;
    H.setAttribute('transform', `rotate(${h * 30} 110 110)`); M.setAttribute('transform', `rotate(${mi * 6} 110 110)`); S.setAttribute('transform', `rotate(${s * 6} 110 110)`);
    now.textContent = `${((d.getHours() + 11) % 12) + 1}:${String(d.getMinutes()).padStart(2, '0')}`;
  };
  tick(); setInterval(tick, V.reduced ? 1000 : 250);
  if (!V.reduced) (function loop() { tick(); requestAnimationFrame(loop); })();

  /* The path between the four steps draws itself as you scroll. */
  const path = document.querySelector('.path'), trail = path.querySelector('.trail path');
  const len = trail.getTotalLength();
  trail.style.strokeDasharray = len;
  const draw = (p) => { trail.style.strokeDashoffset = len * (1 - Math.min(1, p * 1.15)); };
  if (V.reduced) draw(1); else { path._onProgress = draw; draw(0); }
})();
