"use strict";
const $ = (id) => document.getElementById(id),
  canvas = $("world"),
  ctx = canvas.getContext("2d"),
  key = new Set();
const SIZE = 16,
  COLS = 60,
  ROWS = 40;
const WALLS = [
  [0, 0, 960, 32],
  [0, 608, 960, 32],
  [0, 0, 32, 640],
  [928, 0, 32, 640],
  [432, 32, 12, 104],
  [432, 200, 12, 82],
  [516, 32, 12, 104],
  [516, 200, 12, 82],
  [432, 358, 12, 80],
  [432, 502, 12, 106],
  [516, 358, 12, 80],
  [516, 502, 12, 106],
  [32, 282, 168, 12],
  [264, 282, 168, 12],
  [528, 282, 176, 12],
  [768, 282, 160, 12],
  [32, 346, 168, 12],
  [264, 346, 168, 12],
  [528, 346, 176, 12],
  [768, 346, 160, 12],
];
const FURNITURE = [
  [80, 60, 144, 64],
  [44, 40, 24, 110],
  [137, 129, 30, 20],
  [65, 191, 112, 60],
  [332, 80, 64, 48],
  [618, 32, 204, 32],
  [616, 151, 172, 66],
  [860, 54, 40, 45],
  [47, 380, 66, 115],
  [153, 367, 235, 48],
  [290, 451, 96, 64],
  [321, 430, 30, 15],
  [321, 520, 30, 15],
  [50, 550, 42, 35],
  [814, 423, 74, 142],
  [655, 462, 95, 62],
  [585, 371, 143, 45],
  [452, 588, 56, 28],
];
const colliders = [...WALLS, ...FURNITURE];
const OBJECTS = [
  {
    id: "desk",
    name: "The blank project",
    x: 152,
    y: 168,
    mx: 152,
    my: 94,
    icon: "◆",
    color: "#ffd085",
  },
  {
    id: "board",
    name: "The task board",
    x: 720,
    y: 96,
    mx: 720,
    my: 47,
    icon: "!",
    color: "#9fefc1",
  },
  {
    id: "trunk",
    name: "The locked trunk",
    x: 364,
    y: 152,
    mx: 364,
    my: 100,
    icon: "?",
    color: "#ffd085",
  },
  {
    id: "fridge",
    name: "A note on the fridge",
    x: 136,
    y: 426,
    mx: 78,
    my: 406,
    icon: "!",
    color: "#9fefc1",
  },
  {
    id: "kettle",
    name: "The kettle",
    x: 264,
    y: 440,
    mx: 263,
    my: 392,
    icon: "…",
    color: "#cfb4dc",
  },
  {
    id: "phone",
    name: "The phone",
    x: 700,
    y: 550,
    mx: 702,
    my: 484,
    icon: "…",
    color: "#cfb4dc",
  },
  {
    id: "bed",
    name: "The bed",
    x: 198,
    y: 222,
    mx: 121,
    my: 215,
    icon: "…",
    color: "#cfb4dc",
  },
  {
    id: "plant",
    name: "The little plant",
    x: 110,
    y: 547,
    mx: 73,
    my: 552,
    icon: "♡",
    color: "#9fefc1",
  },
  {
    id: "outbox",
    name: "The outbox",
    x: 480,
    y: 558,
    mx: 480,
    my: 591,
    icon: "↑",
    color: "#ffd085",
  },
];
let phase = "intro",
  time = 120,
  loop = 1,
  x = 248,
  y = 232,
  moving = false,
  elapsed = 0,
  elapsedAll = 0,
  avoided = 0,
  last = 0,
  raf = 0;
let memory = { clue: false, route: false, trunk: false },
  bag = { notebook: false, draft: false },
  path = [],
  destination = null;
let trail = [],
  echo = [],
  trailTimer = 0,
  toastTimer = 0,
  view = { x: 0, w: 960, h: 640 },
  sceneTime = 0,
  rotation = [],
  potted = false,
  savedTask = "",
  dialogReturn = "play";
const reduced = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
try {
  const m = JSON.parse(localStorage.getItem("later-loop-memory-v1") || "{}");
  for (const k of Object.keys(memory)) memory[k] = m[k] === true;
  savedTask = localStorage.getItem("later-loop-task") || "";
} catch {}
function persist() {
  try {
    localStorage.setItem("later-loop-memory-v1", JSON.stringify(memory));
  } catch {}
}
function countMemory() {
  return Number(memory.clue) + Number(memory.route) + Number(memory.trunk);
}
function walkable(px, py, r = 9) {
  return !colliders.some(
    ([a, b, w, h]) =>
      px + r > a && px - r < a + w && py + r > b && py - r < b + h,
  );
}
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function nodeNear(px, py) {
  const cx = Math.max(0, Math.min(59, Math.floor(px / 16))),
    cy = Math.max(0, Math.min(39, Math.floor(py / 16)));
  for (let r = 0; r < 8; r++)
    for (let oy = -r; oy <= r; oy++)
      for (let ox = -r; ox <= r; ox++) {
        if (Math.abs(ox) !== r && Math.abs(oy) !== r) continue;
        const a = cx + ox,
          b = cy + oy;
        if (a < 0 || b < 0 || a >= 60 || b >= 40) continue;
        if (walkable(a * 16 + 8, b * 16 + 8)) return b * 60 + a;
      }
  return null;
}
function findPath(px, py, tx, ty) {
  const start = nodeNear(px, py),
    end = nodeNear(tx, ty);
  if (start === null || end === null) return [];
  const queue = [start],
    prev = new Int32Array(2400);
  prev.fill(-1);
  prev[start] = start;
  let head = 0;
  while (head < queue.length) {
    const n = queue[head++];
    if (n === end) break;
    const cx = n % 60,
      cy = (n / 60) | 0;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const a = cx + dx,
        b = cy + dy,
        next = b * 60 + a;
      if (
        a < 0 ||
        b < 0 ||
        a >= 60 ||
        b >= 40 ||
        prev[next] !== -1 ||
        !walkable(a * 16 + 8, b * 16 + 8)
      )
        continue;
      prev[next] = n;
      queue.push(next);
    }
  }
  if (prev[end] === -1) return [];
  const route = [];
  let n = end;
  while (n !== start) {
    route.push({ x: (n % 60) * 16 + 8, y: ((n / 60) | 0) * 16 + 8 });
    n = prev[n];
  }
  return route.reverse();
}
function lineClear(a, b) {
  const steps = Math.max(1, Math.ceil(distance(a, b) / 5));
  for (let n = 1; n <= steps; n++)
    if (
      !walkable(
        a.x + ((b.x - a.x) * n) / steps,
        a.y + ((b.y - a.y) * n) / steps,
        2,
      )
    )
      return false;
  return true;
}
function nearest() {
  return OBJECTS.filter(
    (o) => distance({ x, y }, o) < 68 && lineClear({ x, y }, o),
  ).sort((a, b) => distance({ x, y }, a) - distance({ x, y }, b))[0];
}
function goal() {
  if (bag.draft) return "Take your draft to the outbox ↓";
  if (!memory.route) return "Explore the studio noticeboard →";
  if (!memory.clue && !memory.trunk)
    return "Find a clue on the kitchen fridge ↓";
  if (!bag.notebook) return "Open the study trunk with your clue.";
  return "Return to the desk. Build one rough route.";
}
function roomName() {
  if (x < 444 && y < 294) return "THE STUDY";
  if (x > 516 && y < 294) return "THE STUDIO";
  if (x < 444 && y > 346) return "THE KITCHEN";
  if (x > 516 && y > 346) return "THE LIVING ROOM";
  return "THE HALLWAY";
}
function sync() {
  $("loopLabel").textContent = "AFTERNOON " + String(loop).padStart(2, "0");
  const min = Math.min(120, Math.max(0, Math.floor(120 - time + 1e-7))),
    hour = 16 + ((min / 60) | 0);
  $("clock").textContent =
    (hour % 12) + ":" + String(min % 60).padStart(2, "0");
  $("timebar").style.width = Math.max(0, (time / 120) * 100) + "%";
  $("timebar").style.background = time <= 25 ? "#ff929a" : "#ffd085";
  $("memories").textContent = countMemory() + "/3";
  $("goal").textContent = goal();
  $("objective").hidden = phase === "intro";
  $("touchControls").hidden = phase !== "play";
  $("mapHint").hidden = phase !== "play" || elapsed > 10;
  $("pause").disabled = phase === "intro" || phase === "won";
  const n = nearest();
  $("roomName").textContent = roomName();
  $("prompt").textContent =
    phase === "intro"
      ? "Move with WASD / arrows, or tap a destination."
      : phase === "won"
        ? "You broke the loop. Starting imperfectly was enough."
        : n
          ? n.name +
            " · " +
            (n.id === "outbox" && bag.draft
              ? "send your draft"
              : "E / tap to inspect")
          : "Explore. Glowing objects can be inspected.";
  $("interact").disabled = $("touchAction").disabled = phase !== "play" || !n;
}
function toast(msg) {
  $("toast").textContent = msg;
  toastTimer = 4;
}
function element(tag, attrs = {}, text = "") {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") e.className = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  if (text) e.textContent = text;
  return e;
}
const paragraph = (text) => element("p", {}, text);
const action = (text, fn, primary = false) =>
  element("button", { class: primary ? "primary" : "", onclick: fn }, text);
function show(label, title, build, kind = "dialog") {
  if (phase === "won" && kind !== "won") return;
  dialogReturn = phase === "intro" ? "intro" : phase === "won" ? "won" : "play";
  phase = kind;
  path = [];
  destination = null;
  key.clear();
  moving = false;
  $("dialogLabel").textContent = label;
  $("dialogTitle").textContent = title;
  $("dialogBody").replaceChildren();
  build($("dialogBody"));
  if (!$("dialog").open) $("dialog").showModal();
  $("closeDialog").hidden = kind === "won";
  sync();
  draw();
}
function close() {
  if (!$("dialog").open) return;
  $("dialog").close();
  if (phase === "won") return;
  if (phase === "rewind") {
    beginNext();
    return;
  }
  phase = dialogReturn;
  key.clear();
  sync();
  canvas.focus({ preventScroll: true });
}
function remember(name, msg) {
  memory[name] = true;
  persist();
  SFX.play("solve");
  toast(msg);
  sync();
}
function spend(n) {
  time = Math.max(0, time - n);
  avoided += n;
  if (time <= 0) {
    rewind();
    return false;
  }
  sync();
  return true;
}
function inspect(id) {
  if (phase !== "play") return;
  path = [];
  destination = null;
  SFX.play("open");
  if (id === "board") {
    boardPuzzle();
    return;
  }
  if (id === "fridge") {
    if (!memory.clue)
      remember("clue", "A clue remembered. It will survive the loop.");
    show("KITCHEN / FRIDGE NOTE", "A reminder from yesterday", (b) => {
      b.append(
        paragraph("A note under a tomato magnet looks like your handwriting."),
      );
      const n = element("div", { class: "note" });
      n.append(
        document.createTextNode("2 minutes to begin."),
        element("br"),
        document.createTextNode("1 rough first draft."),
        element("br"),
        document.createTextNode("0 perfect excuses."),
        paragraph("“The study trunk uses these three numbers, top to bottom.”"),
      );
      b.append(
        n,
        paragraph(
          "You copy the digits into your notebook. They will stay with you even when the afternoon resets.",
        ),
        action("Keep exploring →", close, true),
      );
    });
    return;
  }
  if (id === "trunk") {
    if (bag.notebook) {
      simple(
        "STUDY / TRUNK",
        "Already in your pocket",
        "You have the rough notebook. There is nothing else you need to prepare.",
      );
      return;
    }
    if (memory.trunk) {
      collectNotebook();
      return;
    }
    lockPuzzle();
    return;
  }
  if (id === "desk") {
    if (bag.draft) {
      simple(
        "STUDY / DESK",
        "It’s ready to leave the room",
        "A draft exists. You could polish it forever. The outbox at the bottom of the hallway is waiting.",
      );
      return;
    }
    if (!memory.route || !bag.notebook) {
      show("STUDY / DESK", "“Finish the whole project.”", (b) => {
        b.append(
          paragraph(
            "The document is blank. The task feels huge, so your brain keeps offering things to do before you begin.",
          ),
          paragraph(
            !memory.route
              ? "The studio noticeboard might help you turn this into smaller steps."
              : "You know the steps. Find your old notebook in the study trunk.",
          ),
        );
        const a = element("div", { class: "actions" });
        a.append(
          action("I’ll start smaller", close, true),
          action("Find a perfect template · −18 min", () => {
            if (spend(18)) {
              close();
              toast("18 minutes on templates. Still no draft.");
            }
          }),
        );
        b.append(a);
      });
      return;
    }
    pipePuzzle();
    return;
  }
  if (id === "outbox") {
    if (bag.draft) {
      win();
      return;
    }
    simple(
      "HALLWAY / OUTBOX",
      "The exit is a send button",
      "You don’t need to feel ready. You do need something to send. Build a rough draft at the desk first.",
    );
    return;
  }
  if (id === "phone") {
    temptation(
      "LIVING ROOM / PHONE",
      "Just one quick scroll?",
      "A friend sent a very good cat video. Under it are six more very good cat videos. Your thumb already knows what to do.",
      28,
      "Watch just one",
      "A tiny reward. Twenty-eight minutes. The project has not changed.",
    );
    return;
  }
  if (id === "kettle") {
    temptation(
      "KITCHEN / KETTLE",
      "Tea first. Then work?",
      "The tea is warm. The mug is perfect. Nothing about the project has changed.",
      12,
      "Make another cup",
      "You made excellent tea. You still haven’t made a draft.",
    );
    return;
  }
  if (id === "bed") {
    temptation(
      "STUDY / BED",
      "A very convincing duvet",
      "You could lie down and wait to feel more motivated. You also could do one small step while you feel like this.",
      22,
      "Lie down for a moment",
      "The bed was comfortable. The deadline moved closer.",
    );
    return;
  }
  if (id === "plant") {
    potted = true;
    show("KITCHEN / LITTLE PLANT", "It didn’t grow all at once", (b) =>
      b.append(
        paragraph(
          "A note on the pot reads, “A little, most days.” The plant doesn’t seem worried about making a perfect leaf.",
        ),
        element(
          "span",
          { class: "badge" },
          "Optional discovery · A little, most days",
        ),
        action("Thanks, little plant", close, true),
      ),
    );
  }
}
function simple(label, title, msg) {
  show(label, title, (b) =>
    b.append(paragraph(msg), action("Keep exploring →", close, true)),
  );
}
function temptation(label, title, msg, cost, choice, result) {
  show(label, title, (b) => {
    b.append(paragraph(msg));
    const a = element("div", { class: "actions" });
    a.append(
      action("One small step first", close, true),
      action(choice + " · −" + cost + " min", () => {
        if (spend(cost)) {
          SFX.play("item");
          close();
          toast(result);
        }
      }),
    );
    b.append(a);
  });
}
function boardPuzzle() {
  if (memory.route) {
    show("STUDIO / NOTICEBOARD", "Small enough to start", (b) =>
      b.append(
        element("div", { class: "note" }, "OPEN → ROUGH DRAFT → SEND"),
        paragraph(
          "You know the route. It ends with sending something, not waiting for perfection.",
        ),
        action("Keep moving →", close, true),
      ),
    );
    return;
  }
  const picks = [];
  show("PUZZLE 01 / TASK BOARD", "Which three moves make real work?", (b) => {
    b.append(
      paragraph(
        "Five sticky notes. Only three leave you with a project someone can read. Choose those three in the order you would actually do them.",
      ),
    );
    const selected = element(
        "div",
        { class: "selectedRow" },
        "Pick a first move.",
      ),
      list = element("div", { class: "choices" }),
      feedback = element("p", { class: "feedback", "aria-live": "polite" });
    const values = [
      ["perfect", "Find the perfect setup"],
      ["draft", "Write a rough draft"],
      ["open", "Open the project"],
      ["ready", "Wait until I feel ready"],
      ["send", "Send something finished enough"],
    ];
    for (const [id, label] of values) {
      const btn = action(label, () => {
        if (picks.includes(id) || memory.route) return;
        if (picks.length === 3) {
          picks.length = 0;
          list
            .querySelectorAll("button")
            .forEach((v) => v.classList.remove("chosen"));
        }
        picks.push(id);
        btn.classList.add("chosen");
        selected.textContent = picks
          .map((v, i) => i + 1 + ". " + values.find((a) => a[0] === v)[1])
          .join(" → ");
        if (picks.length === 3) {
          if (picks.join(",") === "open,draft,send") {
            remember("route", "A small route remembered. Open → draft → send.");
            feedback.textContent =
              "That route produces work. You write it down.";
            list.querySelectorAll("button").forEach((v) => (v.disabled = true));
          } else
            feedback.textContent =
              "That path ends in preparation. Try three moves that create and send work.";
        }
      });
      btn.dataset.choice = id;
      list.append(btn);
    }
    b.append(
      selected,
      list,
      feedback,
      action("Clear notes", () => {
        if (memory.route) return;
        picks.length = 0;
        selected.textContent = "Pick a first move.";
        feedback.textContent = "";
        list
          .querySelectorAll("button")
          .forEach((v) => v.classList.remove("chosen"));
      }),
      action("A nudge?", () => {
        feedback.textContent =
          "First open it. Then make an imperfect version. A project cannot leave the room until you send it.";
      }),
      action("Keep exploring", close, true),
    );
  });
}
let digits = [0, 0, 0];
function lockPuzzle() {
  digits = [0, 0, 0];
  show("PUZZLE 02 / STUDY TRUNK", "The notebook is locked away", (b) => {
    b.append(
      paragraph(
        "The lock takes three digits. A label says, “Yesterday left a reminder in the kitchen.”",
      ),
    );
    if (memory.clue)
      b.append(
        element(
          "div",
          { class: "note" },
          "2 minutes. 1 rough draft. 0 perfect excuses.",
        ),
      );
    const code = element("div", { class: "code" }),
      feedback = element("p", { class: "feedback", "aria-live": "polite" });
    for (let i = 0; i < 3; i++) {
      const w = element("div", { class: "wheel" }),
        display = element("output", { "aria-label": "Digit " + (i + 1) }, "0");
      w.append(
        action("+", () => {
          digits[i] = (digits[i] + 1) % 10;
          display.textContent = digits[i];
        }),
        display,
        action("−", () => {
          digits[i] = (digits[i] + 9) % 10;
          display.textContent = digits[i];
        }),
      );
      w.querySelectorAll("button").forEach((v, n) =>
        v.setAttribute(
          "aria-label",
          (n ? "Decrease" : "Increase") + " digit " + (i + 1),
        ),
      );
      code.append(w);
    }
    b.append(
      code,
      feedback,
      action(
        "Open the trunk",
        () => {
          if (digits.join("") === "210") {
            remember(
              "trunk",
              "The trunk is open. You never needed a perfect idea.",
            );
            collectNotebook();
          } else {
            SFX.play("error");
            feedback.textContent =
              "Not quite. The fridge note gives the order, top to bottom.";
          }
        },
        true,
      ),
      action("Look around first", close),
    );
  });
}
function collectNotebook() {
  bag.notebook = true;
  SFX.play("item");
  show("ITEM FOUND / ROUGH NOTEBOOK", "There’s already a beginning", (b) =>
    b.append(
      element("span", { class: "badge" }, "ROUGH NOTEBOOK → POCKET"),
      paragraph(
        "The pages are full of crossed-out ideas and unfinished lines. One is good enough to build on.",
      ),
      paragraph(
        "You don’t need a perfect idea to start. Bring the notebook to your desk.",
      ),
      action("Back to the desk →", close, true),
    ),
  );
}
const PIPE_TYPES = [
  "bend",
  "bend",
  "bend",
  "straight",
  "bend",
  "straight",
  "straight",
  "bend",
  "bend",
];
const SOLUTION = [0, 1, 2, 1, 3, 0, 0, 0, 0],
  DELTA = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ];
function ports(i) {
  return (PIPE_TYPES[i] === "straight" ? [0, 2] : [0, 1]).map(
    (v) => (v + rotation[i]) % 4,
  );
}
function connection() {
  if (!ports(3).includes(3)) return { ok: false, lit: [] };
  const q = [3],
    lit = new Set([3]);
  for (let k = 0; k < q.length; k++) {
    const n = q[k],
      r = (n / 3) | 0,
      c = n % 3;
    for (const d of ports(n)) {
      if (n === 8 && d === 1) return { ok: true, lit: [...lit] };
      const nr = r + DELTA[d][1],
        nc = c + DELTA[d][0];
      if (nr < 0 || nr > 2 || nc < 0 || nc > 2) continue;
      const next = nr * 3 + nc;
      if (ports(next).includes((d + 2) % 4) && !lit.has(next)) {
        lit.add(next);
        q.push(next);
      }
    }
  }
  return { ok: false, lit: [...lit] };
}
function pipePuzzle() {
  rotation = [2, 2, 0, 0, 1, 1, 2, 3, 1];
  show(
    "PUZZLE 03 / THE FIRST DRAFT",
    "Make one route. It can be rough.",
    (b) => {
      b.append(
        paragraph(
          "Rotate tiles to connect IN on the middle-left to OUT on the bottom-right. You only need one working route. Every tile does not need to be perfect.",
        ),
      );
      const labels = element("div", { class: "ports" });
      labels.append(
        element("span", {}, "↓ IN · row 2"),
        element("span", {}, "OUT · row 3 →"),
      );
      const grid = element("div", { class: "pipes" }),
        feedback = element("p", { class: "feedback", "aria-live": "polite" }),
        buttons = [];
      function paint() {
        const flow = connection();
        buttons.forEach((button, i) => {
          const p = ports(i),
            ends = [
              [50, 0],
              [100, 50],
              [50, 100],
              [0, 50],
            ];
          button.replaceChildren();
          const svg = document.createElementNS(
              "http://www.w3.org/2000/svg",
              "svg",
            ),
            line = document.createElementNS(
              "http://www.w3.org/2000/svg",
              "path",
            );
          svg.setAttribute("viewBox", "0 0 100 100");
          svg.setAttribute("aria-hidden", "true");
          line.setAttribute(
            "d",
            "M " + ends[p[0]].join(" ") + " L 50 50 L " + ends[p[1]].join(" "),
          );
          svg.append(line);
          button.append(svg);
          button.classList.toggle("active", flow.lit.includes(i));
        });
        if (flow.ok)
          feedback.textContent =
            "One connected route. This is enough for a first draft.";
      }
      for (let i = 0; i < 9; i++) {
        const v = action("", () => {
          rotation[i] = (rotation[i] + 1) % 4;
          paint();
        });
        v.className = "pipe";
        v.setAttribute(
          "aria-label",
          "Rotate row " + ((i / 3 + 1) | 0) + " column " + ((i % 3) + 1),
        );
        v.dataset.tile = i;
        buttons.push(v);
        grid.append(v);
      }
      b.append(
        labels,
        grid,
        feedback,
        action(
          "Use this draft",
          () => {
            if (connection().ok) {
              bag.draft = true;
              SFX.play("solve");
              show(
                "PROJECT / ROUGH DRAFT",
                "It exists. That changes things.",
                (b) =>
                  b.append(
                    element("span", { class: "badge" }, "FIRST DRAFT → POCKET"),
                    paragraph(
                      "It has a beginning, a route, and an end. It isn’t perfect. It is ready to leave the room.",
                    ),
                    paragraph(
                      "Take it to the outbox at the bottom of the hall. That is the final move.",
                    ),
                    action("Go send it →", close, true),
                  ),
              );
            } else {
              SFX.play("error");
              feedback.textContent =
                "Follow the green line from the middle-left. It still needs to reach the bottom-right exit.";
            }
          },
          true,
        ),
        action("A small nudge", () => {
          feedback.textContent =
            "Go right from the entrance, up to the top row, then right and down to the exit. Leave the spare tiles alone.";
        }),
      );
      paint();
    },
  );
}
function journal() {
  if (phase === "won") return;
  SFX.play("open");
  show("NOTEBOOK / WHAT STAYS", "The afternoon resets. You remember.", (b) => {
    for (const [yes, title, text] of [
      [
        memory.route,
        "A workable order",
        "Open → rough draft → send something finished enough.",
      ],
      [
        memory.clue,
        "The fridge note",
        "2 minutes. 1 rough draft. 0 perfect excuses. The trunk code is 210.",
      ],
      [
        memory.trunk,
        "The study trunk",
        "The lock stays open. Pick up your rough notebook again after a loop.",
      ],
    ]) {
      const row = element("div", { class: "memory" });
      row.append(
        element("strong", {}, (yes ? "✓ " : "○ ") + title),
        paragraph(yes ? text : "Not discovered yet. Explore the apartment."),
      );
      b.append(row);
    }
    b.append(
      paragraph(
        "In your pocket · " +
          (bag.draft
            ? "a rough draft"
            : bag.notebook
              ? "the rough notebook"
              : "nothing yet"),
      ),
      action("Back to the room", close, true),
    );
  });
}
function help() {
  if (phase === "won") return;
  show("HOW TO PLAY", "Explore. Learn. Try a smaller move.", (b) =>
    b.append(
      paragraph(
        "Move with WASD or arrows. E or Space inspects a nearby object. Click or tap an object to walk to it and inspect it automatically.",
      ),
      paragraph(
        "The outbox needs a draft. Start at the studio board, look for the kitchen note, and investigate the study trunk.",
      ),
      paragraph(
        "Two game hours pass in two real minutes. Reading and puzzles pause the clock. Distractions spend time without making a draft.",
      ),
      paragraph(
        "At six, the afternoon resets. Your discoveries stay in the notebook. Physical items return to their rooms.",
      ),
      paragraph(
        "P pauses. J opens the notebook. The speaker toggles optional sound.",
      ),
      action("Back to the apartment", close, true),
    ),
  );
}
function start() {
  if (phase !== "intro") return;
  phase = "play";
  $("intro").hidden = true;
  SFX.unlock();
  SFX.play("open");
  last = performance.now();
  sync();
  toast("Something is always worth doing before starting. Is it?");
  canvas.focus({ preventScroll: true });
}
function beginNext() {
  echo = trail.slice();
  trail = [];
  trailTimer = 0;
  loop++;
  time = 120;
  elapsed = 0;
  x = 248;
  y = 232;
  path = [];
  destination = null;
  bag = { notebook: false, draft: false };
  phase = "play";
  toast(
    countMemory()
      ? "The room reset. Your discoveries did not."
      : "Another afternoon. Try a smaller first move.",
  );
  sync();
  draw();
  canvas.focus({ preventScroll: true });
}
function rewind() {
  if (phase === "won" || phase === "rewind") return;
  SFX.play("loop");
  show(
    "SIX O’CLOCK / THE LOOP",
    "“I’ll do it tomorrow.”",
    (b) => {
      b.append(
        paragraph(
          "The clock clicks back. Same apartment. Same unfinished project. Your notebook still holds what you learned.",
        ),
      );
      const stats = element("div", { class: "resultGrid" });
      for (const [v, t] of [
        [countMemory() + "/3", "MEMORIES KEPT"],
        [loop, "AFTERNOONS"],
        [Math.round(avoided), "MINUTES AVOIDING"],
      ]) {
        const a = element("div");
        a.append(element("b", {}, String(v)), element("span", {}, t));
        stats.append(a);
      }
      b.append(
        stats,
        paragraph(
          bag.draft
            ? "You had a draft. Next time, send it before improving it again."
            : memory.route
              ? "You know a smaller route now. Follow it before the distractions."
              : "Try the studio board. There may be a smaller first move.",
        ),
        action("One more afternoon →", close, true),
      );
    },
    "rewind",
  );
}
function pause() {
  if (phase === "play")
    show("PAUSED", "The clock can wait.", (b) =>
      b.append(
        paragraph(
          "Your progress is safe. Reading and puzzles also pause the clock.",
        ),
        action("Resume →", close, true),
      ),
    );
}
function taskSteps(task) {
  const clean = task.slice(0, 160);
  if (/study|exam|revise|learn/i.test(clean))
    return [
      "Open the material for “" + clean + "”.",
      "Read one small section for two minutes.",
      "Write one question you can answer without looking.",
    ];
  if (/clean|tidy|wash|room/i.test(clean))
    return [
      "Choose one surface for “" + clean + "”.",
      "Put away five things.",
      "Choose the next small patch.",
    ];
  return [
    "Open what you need for “" + clean + "”.",
    "Spend two minutes making a rough first piece.",
    "Keep one useful part. Choose the next small move.",
  ];
}
function win() {
  if (phase !== "play" || !bag.draft) return;
  SFX.play("win");
  show(
    "SENT / YOU BROKE THE LOOP",
    "Finished enough. Finally sent.",
    (b) => {
      b.append(
        paragraph(
          "You didn’t wait to become a different person. You found a smaller first move, made an imperfect draft, and let it leave the room.",
        ),
      );
      const stats = element("div", { class: "resultGrid" });
      for (const [v, t] of [
        [loop, "AFTERNOONS"],
        [Math.floor(time), "MINUTES LEFT"],
        [Math.round(avoided), "MINUTES AVOIDING"],
      ]) {
        const a = element("div");
        a.append(element("b", {}, String(v)), element("span", {}, t));
        stats.append(a);
      }
      b.append(stats);
      if (potted)
        b.append(
          element(
            "span",
            { class: "badge" },
            "Little plant found · A little, most days",
          ),
        );
      const box = element("div", { class: "realTask" }),
        input = element("input", {
          type: "text",
          maxlength: "160",
          placeholder: "One task I’m avoiding…",
          "aria-label": "One real task you are avoiding",
        }),
        steps = element("ol");
      input.value = savedTask;
      const privacy = paragraph(
        "Your task is sent to Google Gemini only when you choose Generate AI plan. Otherwise, the local starter plan is created on this device.",
      );
      privacy.className = "aiPrivacy";
      const save = action(
        "Generate AI plan ✦",
        async () => {
          const task = input.value.trim();
          if (!task) {
            input.focus();
            return;
          }
          savedTask = task;
          let stored = true;
          try {
            localStorage.setItem("later-loop-task", task);
          } catch {
            stored = false;
          }
          save.disabled = true;
          save.textContent = "Thinking of a smaller start…";
          steps.replaceChildren(element("li", {}, "Asking Gemini to turn this into three doable actions…"));
          try {
            const response = await fetch("/api/task-plan", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ task }),
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok) throw new Error(data.error || "The optional Gemini backend is not available in this hosted build.");
            steps.replaceChildren(...data.steps.map((t) => element("li", {}, t)));
            save.textContent = stored ? "AI plan saved on this device ✓" : "AI plan ready";
            box.append(paragraph("Generated with Google Gemini. Your task plan is saved locally."));
          } catch (error) {
            steps.replaceChildren(...taskSteps(task).map((t) => element("li", {}, t)));
            save.textContent = stored ? "Use local plan · saved ✓" : "Use local starter plan";
            box.append(paragraph("Gemini could not be reached, so the built-in plan is shown instead. " + error.message));
          } finally {
            save.disabled = false;
          }
        },
        true,
      );
      const localSave = action("Use a simple plan instead", () => {
        const task = input.value.trim();
        if (!task) { input.focus(); return; }
        savedTask = task;
        try { localStorage.setItem("later-loop-task", task); } catch {}
        steps.replaceChildren(...taskSteps(task).map((t) => element("li", {}, t)));
        localSave.textContent = "Local plan saved ✓";
      });
      box.append(
        element("strong", {}, "Take one small move into your real afternoon."),
        input,
        save,
        localSave,
        steps,
        privacy,
      );
      b.append(
        box,
        action("Explore again", () => {
          $("dialog").close();
          memory = { clue: false, route: false, trunk: false };
          bag = { notebook: false, draft: false };
          loop = 1;
          time = 120;
          elapsed = elapsedAll = avoided = 0;
          potted = false;
          trail = [];
          echo = [];
          x = 248;
          y = 232;
          persist();
          phase = "play";
          sync();
        }),
      );
    },
    "won",
  );
}
function goTo(tx, ty, object = null) {
  if (phase !== "play") return;
  const route = findPath(x, y, tx, ty);
  if (!route.length) {
    if (
      object &&
      distance({ x, y }, object) < 68 &&
      lineClear({ x, y }, object)
    ) {
      inspect(object.id);
      return;
    }
    toast("There’s furniture in the way. Try the open floor.");
    return;
  }
  path = route;
  destination = object;
}
function tick(dt) {
  sceneTime += dt;
  toastTimer = Math.max(0, toastTimer - dt);
  if (!toastTimer && $("toast").textContent) $("toast").textContent = "";
  if (phase !== "play") return;
  time = Math.max(0, time - dt);
  elapsed += dt;
  elapsedAll += dt;
  if (time <= 0) {
    rewind();
    return;
  }
  let dx =
      Number(key.has("arrowright") || key.has("d")) -
      Number(key.has("arrowleft") || key.has("a")),
    dy =
      Number(key.has("arrowdown") || key.has("s")) -
      Number(key.has("arrowup") || key.has("w"));
  if (dx || dy) {
    path = [];
    destination = null;
  }
  const speed = 154;
  if (path.length && !dx && !dy) {
    const p = path[0],
      len = Math.hypot(p.x - x, p.y - y);
    if (len <= speed * dt + 1) {
      x = p.x;
      y = p.y;
      path.shift();
    } else {
      dx = (p.x - x) / len;
      dy = (p.y - y) / len;
    }
  }
  const len = Math.hypot(dx, dy);
  if (len > 1) {
    dx /= len;
    dy /= len;
  }
  moving = !!(dx || dy || path.length);
  if (dx || dy) {
    const nx = x + dx * speed * dt,
      ny = y + dy * speed * dt;
    if (walkable(nx, y)) x = nx;
    if (walkable(x, ny)) y = ny;
  }
  if (!path.length && destination) {
    const o = destination;
    destination = null;
    if (distance({ x, y }, o) < 68 && lineClear({ x, y }, o)) inspect(o.id);
  }
  trailTimer += dt;
  if (trailTimer >= 1) {
    trailTimer = 0;
    trail.push({ x, y });
  }
  sync();
}
function camera() {
  view.x = Math.max(0, Math.min(960 - view.w, x - view.w / 2));
}
function resize() {
  const r = canvas.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const dpr = Math.min(2, devicePixelRatio || 1);
  canvas.width = Math.round(r.width * dpr);
  canvas.height = Math.round(r.height * dpr);
  view.w =
    (640 * r.width) / r.height > 950
      ? 960
      : Math.min(960, (640 * r.width) / r.height);
  draw();
}
function draw() {
  if (!canvas.width || !canvas.height) return;
  camera();
  const sx = canvas.width / view.w,
    sy = canvas.height / 640;
  ctx.setTransform(sx, 0, 0, sy, -view.x * sx, 0);
  ctx.clearRect(view.x, 0, view.w, 640);
  Pixel.world(ctx, reduced ? 0 : sceneTime, memory, bag, time, loop);
  if (echo.length && phase === "play") {
    const p = echo[Math.min(echo.length - 1, Math.floor(elapsed))];
    if (p) {
      ctx.globalAlpha = 0.14;
      Pixel.sprite(ctx, p.x, p.y, sceneTime, false, false);
      ctx.globalAlpha = 1;
    }
  }
  if (path.length) {
    ctx.fillStyle = "#f4deb76b";
    path.forEach((p, n) => {
      if (n % 2 === 0) ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    });
    const p = path.at(-1);
    ctx.strokeStyle = "#fce5a5";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 8, 0, 7);
    ctx.stroke();
  }
  const near = nearest();
  for (const o of OBJECTS) {
    const needed =
      (o.id === "board" && !memory.route) ||
      (o.id === "fridge" && !memory.clue) ||
      (o.id === "trunk" && !bag.notebook) ||
      (o.id === "desk" && memory.route && bag.notebook && !bag.draft) ||
      (o.id === "outbox" && bag.draft);
    if (o.id === "outbox" && !bag.draft) continue;
    const bob = reduced ? 0 : Math.sin(sceneTime * 3 + o.x) * 2;
    ctx.fillStyle = needed ? "#182a2eee" : "#263248cc";
    ctx.beginPath();
    ctx.arc(o.mx, o.my - 24 + bob, needed ? 11 : 9, 0, 7);
    ctx.fill();
    Pixel.label(
      ctx,
      o.icon,
      o.mx,
      o.my - 24 + bob,
      needed ? 13 : 11,
      needed ? "#ffe4a2" : o.color,
      "center",
    );
    if (near?.id === o.id && phase === "play") {
      ctx.strokeStyle = "#ffe3a5";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(o.x, o.y, 17, 0, 7);
      ctx.stroke();
    }
  }
  Pixel.sprite(
    ctx,
    x,
    y,
    reduced ? 0 : sceneTime,
    moving,
    bag.draft || bag.notebook,
  );
  if (view.w < 900 && phase !== "intro") {
    const w = 90,
      h = 60,
      left = view.x + view.w - w - 9,
      top = 13;
    ctx.fillStyle = "#12182bdf";
    ctx.fillRect(left - 4, top - 4, w + 8, h + 8);
    ctx.strokeStyle = "#65758b";
    ctx.lineWidth = 1;
    ctx.strokeRect(left - 4, top - 4, w + 8, h + 8);
    for (const r of Pixel.rooms) {
      ctx.fillStyle = r.rug;
      ctx.fillRect(
        left + (r.x / 960) * w,
        top + (r.y / 640) * h,
        (r.w / 960) * w,
        (r.h / 640) * h,
      );
    }
    ctx.fillStyle = "#ffe3a5";
    ctx.fillRect(left + (x / 960) * w - 2, top + (y / 640) * h - 2, 4, 4);
  }
}
let accumulator = 0;
function frame(now) {
  const gap = Math.max(0, (now - last) / 1000);
  last = now;
  if (gap > 0.5) {
    if (phase === "play") {
      pause();
      toast("Paused after a browser delay. Your afternoon is safe.");
    }
    accumulator = 0;
  } else accumulator += gap;
  while (accumulator >= 1 / 60 - 1e-9) {
    tick(1 / 60);
    accumulator -= 1 / 60;
  }
  draw();
  raf = requestAnimationFrame(frame);
}
$("start").onclick = start;
$("interact").onclick = () => {
  if (phase === "play") {
    const n = nearest();
    if (n) inspect(n.id);
  }
};
$("touchAction").onclick = $("interact").onclick;
$("pause").onclick = pause;
$("journal").onclick = journal;
$("help").onclick = help;
$("closeDialog").onclick = close;
$("dialog").addEventListener("cancel", (e) => {
  e.preventDefault();
  if (phase !== "won") close();
});
canvas.addEventListener("click", (e) => {
  if (phase !== "play" || e.button > 0) return;
  canvas.focus({ preventScroll: true });
  const r = canvas.getBoundingClientRect(),
    tx = view.x + ((e.clientX - r.left) / r.width) * view.w,
    ty = ((e.clientY - r.top) / r.height) * 640;
  const o = OBJECTS.map((o) => ({
    o,
    d: Math.min(
      Math.hypot(tx - o.mx, ty - o.my),
      Math.hypot(tx - o.x, ty - o.y),
    ),
  }))
    .filter((v) => v.d < 43)
    .sort((a, b) => a.d - b.d)[0]?.o;
  goTo(o ? o.x : tx, o ? o.y : ty, o || null);
});
window.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (
    ["INPUT", "TEXTAREA"].includes(e.target.tagName) ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    $("dialog").open
  )
    return;
  // Keep native keyboard activation for focused interface buttons.
  if (e.target.tagName === "BUTTON" && (k === " " || k === "enter")) return;
  if (k === "p" && !e.repeat) {
    pause();
    return;
  }
  if (k === "j" && !e.repeat) {
    if (phase === "play") journal();
    return;
  }
  if (phase !== "play") return;
  if (["arrowleft", "arrowright", "arrowup", "arrowdown", " "].includes(k))
    e.preventDefault();
  if ((k === "e" || k === " ") && !e.repeat && e.target.tagName !== "BUTTON") {
    const n = nearest();
    if (n) inspect(n.id);
    else toast("Get closer to a glowing object.");
    return;
  }
  key.add(k);
});
window.addEventListener("keyup", (e) => key.delete(e.key.toLowerCase()));
for (const b of document.querySelectorAll("[data-dir]")) {
  const d = {
    up: "arrowup",
    down: "arrowdown",
    left: "arrowleft",
    right: "arrowright",
  }[b.dataset.dir];
  b.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    if (phase !== "play") return;
    b.setPointerCapture(e.pointerId);
    key.add(d);
  });
  for (const evt of ["pointerup", "pointercancel", "lostpointercapture"])
    b.addEventListener(evt, () => key.delete(d));
}
window.addEventListener("blur", () => {
  key.clear();
  if (phase === "play") pause();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && phase === "play") pause();
});
let viewportWidth = innerWidth;
window.addEventListener("resize", () => {
  if (!innerWidth || !innerHeight) return;
  if (Math.abs(viewportWidth - innerWidth) > 100 && phase === "play") pause();
  viewportWidth = innerWidth;
  resize();
});
document.fonts.ready.then(() => {
  resize();
  draw();
});
sync();
resize();
last = performance.now();
raf = requestAnimationFrame(frame);
