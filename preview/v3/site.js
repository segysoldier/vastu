/* v3 page script: hosts the plot figure, keeps the zone panel in step with it,
   runs the one reveal, and the call-back form that is not connected yet. */
(() => {
  const WA = 'https://wa.me/919643653294?text=';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (id) => document.getElementById(id);

  /* Same order as plot.js: k = row * 3 + column, north row first, west column first.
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

  /* The zone panel. A pick by button shows at once; a zone under a moving pointer waits a moment,
     so sweeping across the drawing does not flicker the text. */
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

  /* The Hairline host: one figure, mounted into #plot, its read-out wired to the panel. */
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

  /* The one reveal: each block rises 8px once as it arrives. Without script it is already in place. */
  const blocks = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -10% 0px' });
    blocks.forEach((el) => io.observe(el));
  } else blocks.forEach((el) => el.classList.add('is-in'));

  /* The call-back form posts nowhere yet, and says so. It never shows a success it did not have. */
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
