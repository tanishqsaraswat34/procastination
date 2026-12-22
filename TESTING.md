# Verification

## Final submission pass, version 1.0.1

Two fresh automated playthroughs ran with real elapsed time, without the controlled game clock. Desktop Chromium at 1366 × 768 and phone-sized WebKit at 390 × 844 both completed the full story through actual mouse, keyboard or touch input. The runs explored the rooms, submitted wrong puzzle answers, solved all three puzzles, triggered a reset through distractions, recovered the remembered discoveries, delivered the draft and saved a real-task plan. Both finished with no uncaught page errors.

This pass reproduced and fixed one keyboard bug. Pressing Space on a focused interface button was swallowed by the movement handler. Focused buttons now retain native keyboard activation. The Notebook button is covered by a regression check.

Held directional-pad movement and release, portrait/landscape rotation, native demo playback and the After This backup also passed the release smoke suite in desktop, phone, tablet and small landscape configurations.

Run `npm run test:real` to repeat the real-time walkthroughs. They take a few minutes. The existing `npm test` command retains the faster controlled-clock walkthroughs.

The Later Loop was tested in real headless browser engines using local release files with external network requests blocked.

| Engine | Viewport | Input | Result |
| --- | --- | --- | --- |
| Chromium | 1366 × 900 | Mouse | Full walkthrough passed |
| WebKit | 390 × 844 | Emulated touch | Full walkthrough passed |
| Chromium | 320 × 568 | Emulated touch | Full walkthrough passed |

## Walkthrough coverage

The browser suite walks to the objects through the actual click/tap interface. On narrow screens it follows visible route waypoints without tapping through the touch controls.

It verifies that object targets are reachable and route nodes avoid furniture, then tests the task-ordering puzzle, an incorrect order, the fridge clue, an incorrect lock code, the correct lock code, inventory collection, distraction costs, the six-o'clock reset, persistent discoveries, reset physical items, the drafting puzzle, a failed draft attempt, the working route, the final outbox delivery and a saved real-world task.

Reading a dialog for three simulated seconds must not change the remaining time. The three profiles report no uncaught page errors during the walkthrough.

## Fixes found during testing

- Object interaction now uses a completed click. Opening a dialog on touch-down could let the release accidentally press a dialog button.
- Resetting an afternoon redraws the camera immediately, so phone players return to the study with the correct view.
- The simulation uses fixed steps and preserves the afternoon on long browser stalls.
- Puzzle tiles keep their SVG artwork inside their bounds.
- The local task field distinguishes a successful save from unavailable browser storage.

## Recording

The narrated demo is a 90-second automated real-time recording of the browser game. It shows the fridge clue, four phone distractions, a reset, the board puzzle, the remembered trunk code, a completed draft route, the outbox and a real-task plan. The recorded run wins in afternoon two with no page errors.

Narration uses synthetic Microsoft Andrew Neural speech. The original instrumental is mixed below it, with burned-in captions and a separate VTT track.

## Reproduce

With Node.js 20 or later, run from the repository root.

```sh
npm ci
npx playwright install chromium webkit
npm test
```

Set GAME_TEST_SHOTS to an output folder for screenshots. The tests use a controlled clock to exercise the full story without waiting for two real minutes each time.

These results describe real browser engines with emulated phone viewports. Physical phones, hardware speaker output and the public hosting environment are not certified by the local suite. The game is an original metaphor for procrastination and does not claim clinical effectiveness.

## Additional release smoke checks

Native video playback, pause controls, puzzle tile bounds and the After This backup were also checked in Chromium at 1366 × 768, WebKit at 390 × 844 and 1024 × 768, and Chromium at 568 × 320. All four profiles passed. Run npm run test:release to repeat these checks.
