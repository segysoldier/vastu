/* Pure functions only: no DOM access, so Node can test this file directly. */
(function (root) {
  const WHATSAPP = '919643653294';
  const OPEN = 10, CLOSE = 20; // 10:00 AM to 08:00 PM, as on the current site

  const pad = (n) => String(n).padStart(2, '0');
  const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  /* Returns every step of the sum, e.g. "1990-08-29" -> [38, 11, 2]. null if the date is not real. */
  function birthNumberSteps(iso, today = new Date()) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!m) return null;
    const d = new Date(+m[1], +m[2] - 1, +m[3]);
    if (isoDate(d) !== iso || d > today || +m[1] < 1900) return null;
    const sum = (s) => [...s].reduce((a, c) => a + Number(c), 0);
    const steps = [sum(m[1] + m[2] + m[3])];
    while (steps[steps.length - 1] > 9) steps.push(sum(String(steps[steps.length - 1])));
    return steps;
  }

  function nextDays(count, now = new Date()) {
    const first = now.getHours() >= CLOSE - 1 ? 1 : 0; // today is over once the last slot has started
    return Array.from({ length: count }, (_, i) =>
      new Date(now.getFullYear(), now.getMonth(), now.getDate() + first + i));
  }

  function slotsFor(day, now = new Date()) {
    const today = isoDate(day) === isoDate(now);
    const out = [];
    for (let h = OPEN; h < CLOSE; h++) if (!today || h > now.getHours()) out.push(h);
    return out;
  }

  const hourLabel = (h) => `${h % 12 || 12}:00 ${h < 12 ? 'AM' : 'PM'}`;

  /* Indian mobile numbers, with or without +91 or 0. Other countries need a leading +. */
  function cleanPhone(raw) {
    const s = String(raw || '').replace(/[\s()-]/g, '');
    const local = /^(?:\+?91|0)?([6-9]\d{9})$/.exec(s);
    if (local) return '+91' + local[1];
    return /^\+(?!91)\d{8,15}$/.test(s) ? s : null;
  }

  function bookingMessage(b) {
    return [
      'Hello Team Vaastu For Happy Life, I would like to book a call.',
      '',
      `Name: ${b.name}`,
      `Phone: ${b.phone}`,
      `About: ${b.service}`,
      b.topics && b.topics.length ? `Areas: ${b.topics.join(', ')}` : null,
      `Preferred time: ${b.when}`,
      b.note ? `Note: ${b.note}` : null,
    ].filter((l) => l !== null).join('\n');
  }

  const whatsappUrl = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

  const api = { birthNumberSteps, nextDays, slotsFor, hourLabel, cleanPhone, bookingMessage, whatsappUrl, isoDate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Logic = api;
})(typeof window !== 'undefined' ? window : globalThis);
