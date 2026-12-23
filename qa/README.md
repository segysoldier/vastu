# Prototype review

Run `npm run build` then `npm start`. Open [founders](http://127.0.0.1:4176/), [site visit](http://127.0.0.1:4176/visit/) and [life areas](http://127.0.0.1:4176/explore/). The footer switches between them. All share the same content and logic. With the server running, use `npm test` for Chrome checks. The static website is in out. Serve it at the root of a local HTTP server.

## Interactive 3D walkthrough

Open [the six-room tour](http://127.0.0.1:4176/visit/#plan). Hover or focus a room to read its tip. Select it to see the change. Use Before, After and Replay to compare arrangements. Rotate with the two corner buttons. All rooms or Escape returns to the overview. Reduced motion uses immediate comparisons.

The rooms are illustrative models. The compass refers to this example layout. The traditional suggestions are for review with the practice. The scenes do not represent measured client properties.

The WebGL module loads near the viewport. Each rigid group has its own local coordinates, and animation changes its position or rotation. Browsers without WebGL show stills generated from the model. If the model changes, run the following in PowerShell while the local preview serves the updated build.

```powershell
$env:SAVE_EXAMPLES='1'
node qa/three.mjs
Remove-Item Env:SAVE_EXAMPLES
npm.cmd run build
node qa/fallback.mjs
node qa/service-motion.mjs
npm.cmd test
```

## Acceptance against the 12 meeting requirements

| # | Requirement | Status | Evidence or limitation |
|---|---|---|---|
| 1 | Transparent visit story | Partial | Three interactive steps explain an illustrative layout. Replace with an approved real visit. Confirm the five process steps. |
| 2 | Enhancement before solution | Done | Keep, Check, Try in that order. The hero starts with existing strengths. |
| 3 | Immediately discoverable services | Partial | All nine are in the open catalogue. The hero and header link to it. Showing founders, a review and nine pictures together on a small first screen would sacrifice readability. Confirm actual service availability. |
| 4 | No unavailable-service filler | Done | Each service opens a full explanation. Angel Reading carries an availability check for review. |
| 5 | Recognisable service images | Done | Nine custom illustrations including a watch, phone, cards and zodiac. |
| 6 | Animated short points | Done | Each disclosure includes three short lines. Six or five words per line. |
| 7 | Invite without pressure | Done | Free discussion, no forced data collection or outcome claims in the offer. |
| 8 | Life-area navigation | Done | Nine topics including business carry through to the callback form. |
| 9 | Prompt without questionnaire | Done | One optional topic opens a single example. No quiz. |
| 10 | WhatsApp, call, free discussion | Done | Real outgoing links configured for the number in the brief. Confirm number before production. No message or call made by the tests. |
| 11 | No public pricing | Done | No prices in any of the three variants. |
| 12 | One-hour callback | Partial | Demo validation and topic selection only. No personal data sent, no alerts, no booking. See the lead handling section in the [proposal](../research/03-design.md) for future operations. |

## Evidence and boundaries

- The practice [homepage](https://www.vaastuforhappylife.com/) supplied the four attributed review excerpts. Verify publication permission and original Google sources. The client profile supplied the portrait and recognition wall. Award names and founder accounts reflect that document.
- Since 2004 supports the conservative 20+ years label. No unverified counters, celebrity endorsements, client case results, webinar registrations or live tracking.
- The upcoming webinar is a proposal. Production needs confirmed details, real assets with rights, the real domain for social URLs and an explicit release decision. The preview requests no indexing.
- The [media review](../research/media-review.html) and [inventory](../research/media.csv) document the [source gallery](https://vaastuforhappylife.com/gallery.php). Confirm guest names, event captions, photo and testimonial permissions before release. YouTube metadata and watch-page status were checked. The videos still need editorial review.
- Run `node qa/media.mjs` to check topic selection, callback drafts, gallery navigation, video filters and outbound destinations. Run `node research/media-review.mjs` from the project root to rebuild the internal inventory from the saved sources and app/media.json.
- Browser checks use local desktop Chrome with viewport emulation. They do not establish physical device, screen reader, production network or field performance. The metrics in [results.json](results.json) are local observations in milliseconds except for unitless CLS. The interaction figure is the longest recorded interaction event in the script, not a field INP measurement.
