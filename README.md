# Vaastu For Happy Life: website prototype

Plain HTML, CSS and JavaScript. No build step and no packages.

**Open it:** double-click `index.html`, or run `python -m http.server 8790` in this folder and visit http://localhost:8790.
Videos open on YouTube.

| File | What it holds |
|---|---|
| `data.js` | All text: services, courses, fees, reviews, products. Edit this to change content. |
| `app.js` | Pages, service panels, booking window |
| `house.js` | The 3D house on the home page |
| `vendor/` | three.js r160 (MIT licence), used by `house.js` |
| `logic.js` | Rules only: time slots, phone check, birth number, WhatsApp message |
| `styles.css` | Colours (top of the file), type, layout, phone view |
| `img/` | Photos from the current site, converted to WebP |
| `tests/` | `node --test tests/logic.test.js` |

## Before going live

- Confirm the years of experience, course fees and astrology course length with the owners.
- Remove `<meta name="robots" content="noindex">` from `index.html`.
- Give each page a real address (it uses `#courses` style links now) and redirect the old addresses.
- Bookings open WhatsApp with the details filled in. There is no calendar, database or payment yet, so two people can ask for the same slot.
