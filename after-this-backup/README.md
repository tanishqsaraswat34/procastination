# After This

A game about procrastination, made for LARPATHON on December 22, 2026.

[Play](https://tanishqsaraswat34.github.io/procastination/) · [Narrated demo](https://tanishqsaraswat34.github.io/procastination/demo.html)

“I'll start after this.” One scroll becomes another plan. The afternoon slips away and the document is still blank.

You have one assignment and 90 game minutes, compressed into 90 real seconds. The timing challenge represents the effort of making a concrete move. A looming task gives you a narrow target. Breaking it into small steps widens the target and slows the needle.

## Play

1. Face the blank page to start the clock.
2. Choose **Make it tiny** or **I'll do it all at once**.
3. Tap the work button or press Space when the needle is green.
4. Complete twelve moves to finish. In tiny mode, three moves complete each of four steps.
5. A miss costs two minutes and preserves your progress.

The first plan helps a little. Repeated planning spends time without completing work. A scroll costs twelve game minutes, including the short time away from the task. P or the pause button stops the clock.

The small steps are opening the document, writing one rough sentence, adding the next piece, and tidying and sending it.

## Run locally

Open index.html with the rest of the files and assets folder alongside it. No server, external requests, account, or installation is needed to play. Original pixel artwork is drawn in art.js. Optional sound effects are synthesized on the device. The bundled Space Grotesk and IBM Plex Mono fonts include their licenses.

## Tests

With Node.js 20 or later, install the optional testing tools.

```sh
npm ci
npx playwright install chromium webkit
npm test
```

Tests use real browser engines with external requests blocked. They cover desktop and emulated phone input, timing, choices, progress, mistakes, wins, losses, restart, pause, help and rotation.

## Submission

The stated personal problem is procrastination. An assignment deadline is the scenario chosen to make it playable. See DEVPOST.md for the two-sentence description and NARRATION.md for the synthetic narration script.

Focus Firewall is a separate backup project and has not been changed.
