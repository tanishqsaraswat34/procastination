# The Later Loop — LARPATHON submission

**Tagline:** “I’ll start after this.” Six o’clock arrives. The afternoon resets. What you learn stays.

**Play:** https://tanishqsaraswat34.github.io/procastination/  
**Demo:** https://tanishqsaraswat34.github.io/procastination/demo.html  
**Source:** https://github.com/tanishqsaraswat34/procastination

## Short description

The Later Loop is a browser-based exploration puzzle game about procrastination. Explore a four-room apartment, solve environmental puzzles, resist distractions, and deliver an imperfect draft before the afternoon resets. Your discoveries carry across loops, teaching a simple idea: starting imperfectly beats waiting to feel ready.

## Inspiration

Procrastination often looks like doing everything except the task itself: researching the perfect method, checking the phone, making another cup of tea, or waiting for motivation. We wanted to turn that familiar pattern into something players could feel rather than simply read about.

## What it does

Players explore a small apartment in a repeating afternoon. Three puzzles reveal clues needed to create and deliver a rough project draft. Distractions consume in-game time without advancing the work. When the afternoon resets, physical objects return to their places, but discoveries persist. A successful run ends with an optional real-world task prompt and a small starter plan.

## How we built it

The game uses HTML, CSS, vanilla JavaScript, Canvas rendering, and the Web Audio API. It has keyboard, pointer, and touch controls, click-to-move navigation, collision handling, a two-minute time loop, persistent discoveries, and browser-local storage. The included 90-second narrated demo records the game itself.

## Challenges we ran into

The main challenge was making a time-loop mechanic feel fair rather than frustrating. We separated knowledge from physical state: the afternoon and objects reset, while clues and discoveries remain. We also had to make movement and interaction work across desktop and narrow touch screens without letting the clock punish players for reading puzzle text.

## Accomplishments

We built a complete, playable apartment-scale puzzle experience with three connected puzzles, a repeatable time-loop mechanic, persistent discoveries, original programmatic art and sound, and a narrated 90-second demo.

## What we learned

A game mechanic can communicate an emotional experience more effectively than a lecture. We also learned how small interaction details—clear clues, pausable dialogs, touch controls, and persistent progress—shape whether a puzzle feels inviting.

## What’s next

We would like to add optional task-specific AI challenges: a short quiz, riddle, or guiding question generated from the task a player says they are avoiding, followed by one concrete first step. This is a planned extension, not a feature of the currently hosted GitHub Pages demo.

## Privacy and AI/API disclosure

The hosted game is a static browser game and its puzzles are hand-authored; the hosted demo does not call an AI model. The source package also contains an optional Node.js/Gemini task-plan endpoint. That endpoint requires a separately deployed backend and a fresh server-side `GEMINI_API_KEY`; neither a live backend deployment nor a live Gemini response is included in this submission package. The local-plan path stores the task only in the browser. Do not describe the hosted demo as having live Gemini-powered quizzes, riddles, or task generation.

## Built with

HTML5, CSS3, JavaScript, HTML Canvas, Web Audio API, localStorage, Node.js (optional task-plan backend), Gemini Developer API (optional backend source only), Playwright (test tooling).
