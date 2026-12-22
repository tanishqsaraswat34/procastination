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

After winning, enter one real task you're avoiding. The game turns it into three small actions and saves it on your device. The text never goes to a server.

## Run locally

Open index.html with loop.js, loop-art.js, loop-sound.js, loop.css and assets alongside it. No server or network is needed to play. Pixel art and sounds are created in code. Font licenses are included in assets.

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

