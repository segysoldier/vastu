/* 02 · Business: live compass reading, 16-direction overlay, a showroom plan drawn as you scroll. */
(function () {
  const V = window.VAASTU;
  V.renderServices(document.querySelector('[data-services]'), '../img/services/');
  const D16 = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent && parent.appendChild(n); return n; };

  /* Hero compass shows its live reading while the needle settles. */
  const svg = document.querySelector('.hero-compass .compass');
  const needle = svg.querySelector('.needle');
  const deg = document.querySelector('.reading .deg');
  const label = document.querySelector('.reading span');
  const sp = V.spring({ from: 128, to: 0, stiffness: 30, damping: 3, onUpdate: (a) => {
    needle.setAttribute('transform', `rotate(${a} 100 100)`);
    const d = Math.round(((a % 360) + 360) % 360);
    deg.textContent = d + '°';
    label.textContent = Math.abs(a) < 1.5 ? 'Reading · North' : 'Reading · ' + D16[Math.round(d / 22.5) % 16];
  } });
  svg.addEventListener('click', () => sp.set(0, 240));

  /* The 16 directions fan out over the real site photo. */
  const ov = document.querySelector('.overlay');
  const grid = ov.querySelector('.grid16'), labels = ov.querySelector('.labels');
  D16.forEach((d, i) => {
    const a = (i * 22.5 - 90) * Math.PI / 180;
    el('line', { x1: 200, y1: 200, x2: 200 + 150 * Math.cos(a), y2: 200 + 150 * Math.sin(a), 'data-draw': '', 'data-delay': (0.4 + i * 0.06).toFixed(2), 'data-dur': '1' }, grid);
    if (i % 2 === 0) { const t = el('text', { x: 200 + 172 * Math.cos(a), y: 204 + 172 * Math.sin(a), 'text-anchor': 'middle' }, labels); t.textContent = d; }
  });
  V.prepareStrokes(ov);
  V.drawStrokes(ov, 0.06); setTimeout(() => ov.classList.add('on'), V.reduced ? 0 : 1400);

  /* The showroom plan is drawn by the scroll: walls, then 16 zones, then the red-pen notes. */
  const read = document.querySelector('.read');
  const plan = read.querySelector('.plan');
  const paths = [...plan.querySelectorAll('.walls [data-draw], .fittings [data-draw]')];
  const lens = paths.map((p) => p.getTotalLength());
  const total = lens.reduce((a, b) => a + b, 0);
  paths.forEach((p, i) => { if (!p.getAttribute('stroke-dasharray')) { p.style.strokeDasharray = lens[i]; } p._dash = !!p.getAttribute('stroke-dasharray'); });
  const zones = plan.querySelector('.zones'), zl = plan.querySelector('.zone-labels');
  const cx = 300, cy = 220;
  D16.forEach((d, i) => {
    const a = (i * 22.5 - 90) * Math.PI / 180;
    // Stretch each ray to the drawing's outer wall.
    const dx = Math.cos(a), dy = Math.sin(a);
    const tx = dx > 0 ? (540 - cx) / dx : dx < 0 ? (60 - cx) / dx : Infinity;
    const ty = dy > 0 ? (400 - cy) / dy : dy < 0 ? (40 - cy) / dy : Infinity;
    const r = Math.min(tx, ty);
    el('line', { x1: cx, y1: cy, x2: cx + r * dx, y2: cy + r * dy }, zones);
    const t = el('text', { x: cx + (r - 22) * dx, y: cy + (r - 22) * dy + 4, 'text-anchor': 'middle' }, zl); t.textContent = d;
  });
  const pen = plan.querySelector('.pen');
  const marks = [...plan.querySelectorAll('.mk')];
  const steps = [...read.querySelectorAll('.rs')];
  const draw = (t) => {
    let left = t * total, penAt = null;
    paths.forEach((p, i) => {
      const drawn = Math.max(0, Math.min(lens[i], left)); left -= lens[i];
      if (!p._dash) p.style.strokeDashoffset = lens[i] - drawn;
      else p.style.opacity = drawn > 0 ? 1 : 0;
      if (drawn > 0 && drawn < lens[i]) penAt = p.getPointAtLength(drawn);
    });
    if (penAt) { pen.setAttribute('cx', penAt.x); pen.setAttribute('cy', penAt.y); pen.style.opacity = 1; } else pen.style.opacity = t > 0 && t < 1 ? 1 : 0;
  };
  const show = (p) => {
    draw(Math.min(1, p / 0.34));
    const z = Math.max(0, Math.min(1, (p - 0.36) / 0.2));
    zones.querySelectorAll('line').forEach((l, i) => { l.style.opacity = z * 16 > i ? 0.8 : 0; });
    zones.classList.toggle('on', z > 0); zl.classList.toggle('on', z > 0.95);
    [0.6, 0.72, 0.84].forEach((th, i) => marks[i].classList.toggle('on', p >= th));
    const active = p < 0.35 ? 0 : p < 0.58 ? 1 : 2;
    steps.forEach((s, i) => s.classList.toggle('on', i === active));
  };
  if (V.reduced) { draw(1); zones.classList.add('on'); zl.classList.add('on'); zones.querySelectorAll('line').forEach((l) => l.style.opacity = .8); marks.forEach((m) => m.classList.add('on')); steps.forEach((s) => s.classList.add('on')); pen.style.opacity = 0; }
  else { read._onProgress = show; show(0); }
})();
