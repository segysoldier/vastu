/* 01 · Private: compass, dust, the sun moving across a home, reviews. */
(function () {
  const V = window.VAASTU;
  document.querySelectorAll('.compass').forEach((svg) => V.compass(svg, 0));
  document.querySelectorAll('canvas.dust').forEach((c) => V.dust(c, { count: c.closest('.hero') ? 80 : 50 }));
  V.renderServices(document.querySelector('[data-services]'), '../img/services/');

  /* The sun travels east to west as the visitor scrolls. Light, shade and notes follow it. */
  const sun = document.querySelector('.sun');
  const stage = sun.querySelector('.plan');
  const ball = sun.querySelector('.sunball');
  const clock = sun.querySelector('.clock');
  const steps = [...sun.querySelectorAll('.st')];
  const pins = [...sun.querySelectorAll('.pin')];
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const morning = [255, 226, 170], noon = [255, 248, 230], evening = [255, 160, 90];
  const show = (p) => {
    const sky = ball.parentElement.getBoundingClientRect();
    const x = 1 - p;
    const lift = Math.sin(Math.PI * p);
    ball.style.setProperty('--sx', (x * 100).toFixed(2) + '%');
    ball.style.setProperty('--sy', (sky.height - 10 - lift * (sky.height - 22)).toFixed(1) + 'px');
    const minutes = 7 * 60 + Math.round(p * 11 * 60 / 15) * 15;
    const h = Math.floor(minutes / 60), m = minutes % 60;
    clock.textContent = `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
    const c = p < .5 ? mix(morning, noon, p * 2) : mix(noon, evening, (p - .5) * 2);
    stage.style.setProperty('--lc', c.join(','));
    stage.style.setProperty('--lx', (x * 110 - 5).toFixed(1) + '%');
    stage.style.setProperty('--ly', (40 - lift * 30).toFixed(1) + '%');
    stage.style.setProperty('--ang', (270 - 180 * p).toFixed(1) + 'deg');
    stage.style.setProperty('--sd', (0.42 - lift * 0.28).toFixed(3));
    stage.style.setProperty('--beam', (215 + 110 * p).toFixed(1) + 'deg');
    stage.style.setProperty('--ba', (0.04 + (1 - lift) * 0.16).toFixed(3));
    const active = p < 0.36 ? 0 : p < 0.68 ? 1 : 2;
    steps.forEach((s, i) => s.classList.toggle('on', i === active));
    [0.04, 0.36, 0.68].forEach((t, i) => pins[i].classList.toggle('show', p >= t));
  };
  if (V.reduced) { steps.forEach((s) => s.classList.add('on')); pins.forEach((p) => p.classList.add('show')); }
  else { sun._onProgress = show; show(0); }

  /* Reviews: one at a time, with dots; pauses while the visitor is reading. */
  const quotes = [...document.querySelectorAll('.q')];
  const dots = document.querySelector('.q-dots');
  let at = 0, timer = 0;
  quotes.forEach((q, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Review ' + (i + 1));
    b.addEventListener('click', () => { go(i); restart(); }); dots.appendChild(b);
  });
  const go = (i) => {
    at = i; quotes.forEach((q, j) => { q.classList.toggle('on', j === i); q.setAttribute('aria-hidden', j === i ? 'false' : 'true'); });
    [...dots.children].forEach((b, j) => b.setAttribute('aria-pressed', j === i ? 'true' : 'false'));
  };
  const restart = () => { clearInterval(timer); if (!V.reduced) timer = setInterval(() => go((at + 1) % quotes.length), 6500); };
  const stageEl = document.querySelector('.quote-stage');
  stageEl.addEventListener('pointerenter', () => clearInterval(timer));
  stageEl.addEventListener('pointerleave', restart);
  go(0); restart();
})();
