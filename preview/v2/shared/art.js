/* Drawn objects shared by the prototypes: a brass compass and small icons. */
(function () {
  const V = window.VAASTU = window.VAASTU || {};

  V.compassSVG = function (id, label) {
    let ticks = '';
    for (let i = 0; i < 72; i++) {
      const a = i * 5, major = a % 45 === 0, mid = a % 15 === 0;
      const r1 = 84, r2 = major ? 72 : mid ? 76 : 79;
      const rad = (a - 90) * Math.PI / 180;
      ticks += `<line x1="${(100 + r1 * Math.cos(rad)).toFixed(2)}" y1="${(100 + r1 * Math.sin(rad)).toFixed(2)}" x2="${(100 + r2 * Math.cos(rad)).toFixed(2)}" y2="${(100 + r2 * Math.sin(rad)).toFixed(2)}" stroke="#3b2a12" stroke-width="${major ? 1.4 : .6}" opacity="${major ? .9 : .55}"/>`;
    }
    const letters = [['N', 0, 15, '#8e1426'], ['E', 90, 13, '#2b2016'], ['S', 180, 13, '#2b2016'], ['W', 270, 13, '#2b2016'], ['NE', 45, 7.5, '#5a4630'], ['SE', 135, 7.5, '#5a4630'], ['SW', 225, 7.5, '#5a4630'], ['NW', 315, 7.5, '#5a4630']]
      .map(([t, a, s, c]) => { const rad = (a - 90) * Math.PI / 180, r = s > 10 ? 60 : 63; return `<text x="${(100 + r * Math.cos(rad)).toFixed(2)}" y="${(100 + r * Math.sin(rad) + s * .36).toFixed(2)}" text-anchor="middle" font-family="Cormorant,Georgia,serif" font-weight="600" font-size="${s}" fill="${c}">${t}</text>`; }).join('');
    const star = (r, w, rot, fill) => { let d = ''; for (let i = 0; i < 4; i++) { const a = (i * 90 + rot - 90) * Math.PI / 180, b = (i * 90 + rot - 90 + 45) * Math.PI / 180, c = (i * 90 + rot - 90 - 45) * Math.PI / 180; d += `<path d="M100 100 L${100 + r * Math.cos(a)} ${100 + r * Math.sin(a)} L${100 + w * Math.cos(b)} ${100 + w * Math.sin(b)} Z" fill="${fill[0]}"/><path d="M100 100 L${100 + r * Math.cos(a)} ${100 + r * Math.sin(a)} L${100 + w * Math.cos(c)} ${100 + w * Math.sin(c)} Z" fill="${fill[1]}"/>`; } return d; };
    return `<svg viewBox="0 0 200 200" class="compass" role="img" aria-label="${label || 'A brass compass settling on north'}">
<defs>
 <linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e0a3"/><stop offset=".3" stop-color="#cf9d48"/><stop offset=".55" stop-color="#7c5419"/><stop offset=".78" stop-color="#e8c577"/><stop offset="1" stop-color="#8f611f"/></linearGradient>
 <radialGradient id="${id}f" cx=".4" cy=".36" r=".8"><stop offset="0" stop-color="#fffbf1"/><stop offset=".65" stop-color="#f0e4c8"/><stop offset="1" stop-color="#c9b48a"/></radialGradient>
 <radialGradient id="${id}g" cx=".32" cy=".24" r=".62"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".5" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
 <radialGradient id="${id}h" cx=".5" cy=".5" r=".5"><stop offset=".82" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>
 <filter id="${id}s" x="-25%" y="-25%" width="150%" height="150%"><feDropShadow dx="0" dy="8" stdDeviation="7" flood-color="#000" flood-opacity=".5"/></filter>
 <filter id="${id}ns" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="1.5" dy="3" stdDeviation="1.6" flood-color="#000" flood-opacity=".45"/></filter>
</defs>
<circle cx="100" cy="100" r="98" fill="url(#${id}b)" filter="url(#${id}s)"/>
<circle cx="100" cy="100" r="91" fill="none" stroke="#fff3cf" stroke-opacity=".5" stroke-width="1"/>
<circle cx="100" cy="100" r="88.5" fill="#4a300c"/>
<circle cx="100" cy="100" r="86.5" fill="url(#${id}f)"/>
<g class="rose">${ticks}${star(48, 9, 45, ['#c9b48a', '#a89068'])}${star(56, 10, 0, ['#3a2b18', '#6b5536'])}<circle cx="100" cy="100" r="34" fill="none" stroke="#3b2a12" stroke-opacity=".25"/>${letters}</g>
<circle cx="100" cy="100" r="86.5" fill="url(#${id}h)"/>
<g class="needle" filter="url(#${id}ns)">
 <path d="M100 22 L108 100 L100 100 Z" fill="#a81b30"/><path d="M100 22 L92 100 L100 100 Z" fill="#6e0d1d"/>
 <path d="M100 178 L108 100 L100 100 Z" fill="#2c2c2c"/><path d="M100 178 L92 100 L100 100 Z" fill="#111"/>
 <circle cx="100" cy="100" r="7.5" fill="url(#${id}b)"/><circle cx="100" cy="100" r="2.6" fill="#4a300c"/>
</g>
<circle cx="100" cy="100" r="86.5" fill="url(#${id}g)"/>
<path d="M40 62 A70 70 0 0 1 120 30" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round"/>
</svg>`;
  };

  V.icon = {
    wa: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.4 5 5.1-1.3A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3a8.2 8.2 0 1 1 6.9 3.8Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.5-.3Z"/></svg>',
    phone: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
  };
  document.querySelectorAll('[data-icon]').forEach((el) => { el.insertAdjacentHTML('afterbegin', V.icon[el.dataset.icon] || ''); });
  document.querySelectorAll('[data-compass]').forEach((el, i) => { el.innerHTML = V.compassSVG('cmp' + i, el.dataset.label); });
})();
