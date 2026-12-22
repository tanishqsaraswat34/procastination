# The Later Loop — copy-ready LARPATHON submission

**Project name**
The Later Loop

**Tagline**
“I’ll start after this.” Six o’clock arrives. The afternoon resets. What you learn stays.

**Short description**
A browser-based exploration puzzle game about procrastination. Explore a four-room apartment, solve environmental puzzles, resist distractions, and deliver an imperfect draft before the afternoon resets. Your discoveries carry across loops.

**Elevator pitch**
The Later Loop turns procrastination into a playable time loop. In a four-room apartment, players can scroll, make tea, or chase the perfect plan while the clock runs down—or explore, solve three puzzles, recover clues, and send an imperfect draft. When the afternoon resets, the room resets too, but what the player learned stays.

## Inspiration
Procrastination often looks like doing everything except the task itself: researching the perfect method, checking the phone, making another cup of tea, or waiting for motivation. We wanted to turn that familiar pattern into something players could feel rather than simply read about.

## What it does
Players explore a small apartment during a repeating afternoon. Three connected puzzles reveal clues needed to create and deliver a rough project draft. Distractions consume in-game time without advancing the work. When the afternoon resets, physical objects return to their places, but discoveries persist. The experience ends by inviting players to name one real task they have been avoiding and choose a small starter plan.

## How we built it
The game is built with HTML, CSS, and vanilla JavaScript. Canvas renders the apartment and player; Web Audio API provides sound; localStorage preserves progress and the player’s optional task entry. The game includes keyboard, pointer, and touch controls, collision-aware movement, click-to-move navigation, a two-minute loop, and pauseable puzzle dialogs. The 90-second narrated demo records the playable game.

## Challenges
The central design challenge was making the time loop feel meaningful rather than punitive. The solution was to reset the physical apartment while preserving the player’s discoveries. We also had to balance time pressure with accessible puzzle reading and reliable movement across desktop and mobile layouts.

## Accomplishments
A complete, playable apartment-scale puzzle game; three connected environmental puzzles; persistent discoveries across repeated afternoons; keyboard, pointer, and touch controls; original programmatic art and sound; and a narrated 90-second demo.

## What we learned
A game mechanic can communicate an emotional experience more effectively than a lecture. Small interaction details—clear clues, pausable dialogs, touch controls, and persistent progress—make a puzzle feel inviting instead of punishing.

## What’s next
Add an optional AI challenge companion that uses the avoided task to generate a short quiz, riddle, or guiding question, then recommends one concrete first step. This is planned work and is not included as a live feature in the currently hosted demo.

## Links
- **Live game:** https://tanishqsaraswat34.github.io/procastination/
- **90-second demo:** https://tanishqsaraswat34.github.io/procastination/demo.html
- **Source code:** https://github.com/tanishqsaraswat34/procastination

## Built with / tags
JavaScript, HTML5, CSS3, HTML Canvas, Web Audio API, localStorage, Node.js (optional backend source), Gemini Developer API (optional backend source), Playwright (test tooling), browser game, exploration, puzzle game.

## Important AI disclosure
The public GitHub Pages demo is static and does not call an AI model. The source package includes an optional Node.js endpoint for a Gemini-generated three-step task plan, but the backend is not deployed or live-tested with a key in this package. The proposed task-specific quizzes and riddles are future work. Do not claim they are already working.
