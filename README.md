# Vaastu For Happy Life: website work

Source copy of the redesign work for Vaastu For Happy Life, Delhi. Saved 23 Dec 2026.
This branch is a backup. It is not served by GitHub Pages.

## Folders

| Folder | What it is | Live preview |
|---|---|---|
| `app/`, `public/`, `qa/` | First prototype (Next.js): founders, visit, explore | https://segysoldier.github.io/vastu/preview/ |
| `v2/` | Strategy page and three prototypes | https://segysoldier.github.io/vastu/preview/v2/ |
| `v3/` | One redesign with natural motion | https://segysoldier.github.io/vastu/preview/v3/ |
| `v4/` | Update after the client meeting | https://segysoldier.github.io/vastu/preview/v4/ |
| `v5/` | A page that presents itself: every section plays by itself, plus a page tour and one switch that pauses all motion | not published yet |

v2 to v5 are plain HTML, CSS and JavaScript with no build step.
`vendor/hairline-kernel.js` comes from lucasmarkes/hairline (MIT licence, kept unchanged).

## Run locally

From this folder:

```
python -m http.server 8792 --bind 127.0.0.1
```

Then open http://127.0.0.1:8792/v5/

For the Next.js prototype: `npm install`, `npm run build`, then `npm start`.

## Notes

- Forms are demo only. Nothing is sent anywhere.
- No prices, no invented reviews or numbers, no outcome promises.
- The live client site, vaastuforhappylife.com, is not changed by anything here.
