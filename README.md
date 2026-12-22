# The Later Loop

[Play the game](https://tanishqsaraswat34.github.io/procastination/) · [Watch the narrated demo](https://tanishqsaraswat34.github.io/procastination/demo.html)

![The Later Loop](cover.png)

“I'll start after this.” Six o'clock arrives. The afternoon resets. What you learn stays.

An original top-down exploration puzzle game about procrastination, built for LARPATHON on December 22, 2026.

## Explore the apartment

The study has a blank project. The studio has a task board. The kitchen holds a clue you left yourself. The living room has a very convincing phone.

Find a smaller way to begin, recover your old notebook, and build a rough draft. Deliver it to the outbox before six to break the loop.

Three different puzzles ask you to order useful actions, read an environmental clue, and connect a single working route. You can inspect the little plant, have another cup of tea, find a perfect template, or watch a cat video. Some of those choices make the afternoon shorter without making a draft.

Discoveries persist across loops and refreshes. Physical items return to their rooms. A faint echo follows your previous route.

## Controls

| Action | Keyboard | Pointer or touch |
| --- | --- | --- |
| Walk | WASD or arrows | Click or tap open floor |
| Inspect | E or Space near an object | Click or tap an object |
| Notebook | J | Notebook button |
| Pause | P | Pause button |
| Sound | Speaker button | Speaker button |

On phones, the camera follows you, a minimap shows the whole apartment, and a directional pad provides another way to move. Tapping an object automatically walks around walls and furniture to reach it.

Two game hours take two real minutes. Dialogs and puzzles pause the clock, so reading is never a race. Distractions visibly spend game minutes.

After winning, enter one real task you're avoiding. You can use a built-in local starter plan, or explicitly choose **Generate AI plan** to send the task to the optional Gemini backend. The task is saved in browser localStorage on your device. The local-plan option does not send the task anywhere.

## Run locally

The core game can still be opened directly as `index.html` and played offline. The optional Gemini task coach requires the Node server so the API key stays on the server and is never exposed in browser JavaScript.

1. Install Node.js 20 or later.
2. Copy `.env.example` to `.env` and add a **new** Google AI Studio Gemini API key as `GEMINI_API_KEY`.
3. Run `npm start` and open `http://localhost:4173`.

The player chooses **Generate AI plan** to send the task text to Gemini and receive exactly three small actions. Choosing **Use a simple plan instead** keeps task processing local. The task is stored in browser localStorage either way. Never put the API key in `loop.js`, HTML, a public repository, or frontend hosting settings. The public GitHub Pages build is static, so its task-plan button falls back to the local plan unless the API is deployed on a Node-capable host and the frontend is configured to use that backend.

For a live Gemini feature, deploy the Node server on a Node-capable host (for example Render) and configure `GEMINI_API_KEY` as a private environment variable in the host dashboard. GitHub Pages is static hosting and cannot run this API route by itself. The included `render.yaml` is a deployment starting point; a deployment and a live Gemini response have not been verified as part of this package. Pixel art and sounds are created in code. Font licenses are included in assets.

## Test

Node.js 20 or later is needed for the optional Playwright checks.

```sh
npm ci
npx playwright install chromium webkit
npm test
```

The browser suite uses local release files with external connections blocked. It plays through the rooms, puzzles, failed attempts, a reset, the final delivery and the real-task field. See TESTING.md.

## Backups

- [After This, playable backup](https://tanishqsaraswat34.github.io/procastination/after-this-backup/) is preserved in the after-this-backup folder and the backup/after-this-2026-12-22 branch.
- [Focus Firewall](https://tanishqsaraswat34.github.io/focus-firewall/) remains in its separate repository.

## Demo

The 90-second demo records the actual game in a browser. It includes synthetic Microsoft Andrew Neural narration, low-volume original music and burned-in captions. A separate captions.vtt file is included.

The personal problem is procrastination. A project deadline is the representative scenario used to make it playable. Devpost submission is still pending.
