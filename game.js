"use strict";
const $ = (id) => document.getElementById(id);
const canvas = $("room"),
  ctx = canvas.getContext("2d");
const smallSteps = [
  {
    name: "Open the document.",
    detail: "No perfect idea needed. Just open the file.",
    action: "Open the file",
  },
  {
    name: "Write one bad sentence.",
    detail: "A rough sentence is more useful than a perfect blank page.",
    action: "Write the rough version",
  },
  {
    name: "Add the next small piece.",
    detail: "You already started. Give the draft one more useful line.",
    action: "Add one more piece",
  },
  {
    name: "Tidy it. Send it.",
    detail: "It can be finished without being flawless.",
    action: "Make it ready to send",
  },
];
let state = "ready",
  mode = "none",
  time = 90,
  progress = 0,
  elapsed = 0,
  avoided = 0,
  scrolls = 0,
  plans = 0,
  misses = 0;
let position = 0.05,
  direction = 1,
  zoneCenter = 0.55,
  busy = 0,
  flash = 0,
  thoughtClock = 0,
  last = 0,
  raf = 0,
  seed = 116;
let clockAccumulator = 0,
  viewTime = 0,
  pauseFrom = "playing",
  hitFreeze = 0,
  totalAttempts = 0;
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const read = () => ({
  state,
  mode,
  time,
  progress,
  elapsed,
  avoided,
  scrolls,
  plans,
  misses,
  position,
  zoneCenter,
  busy,
  totalAttempts,
});
const rng = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
const width = () =>
  mode === "tiny" ? (plans > 0 ? 0.34 : 0.3) : plans > 0 ? 0.15 : 0.095;
const speed = () => (mode === "tiny" ? 0.51 : 0.92);
function say(text) {
  $("log").textContent = text;
}
function thought(text) {
  $("thought").textContent = "“" + text + "”";
}
function render() {
  if ($("time").dataset.value !== String(Math.ceil(time))) {
    $("time").dataset.value = String(Math.ceil(time));
    $("time").replaceChildren(
      document.createTextNode(Math.max(0, Math.ceil(time)) + " "),
      Object.assign(document.createElement("small"), { textContent: "min" }),
    );
  }
  $("timebar").style.width = Math.max(0, (time / 90) * 100) + "%";
  $("timebar").style.background = time < 20 ? "#e79c8f" : "#f9c87b";
  $("work").textContent = Math.round((progress / 12) * 100) + "%";
  const passed = 90 - time,
    minutes = 16 * 60 + 30 + Math.floor(passed);
  $("wallClock").textContent =
    (((minutes / 60) | 0) % 12 || 12) +
    ":" +
    String(minutes % 60).padStart(2, "0") +
    " PM";
  $("hits").textContent = String(mode === "tiny" ? progress % 3 : progress);
  $("required").textContent = mode === "tiny" ? "3" : "12";
  $("zone").style.left = (zoneCenter - width() / 2) * 100 + "%";
  $("zone").style.width = width() * 100 + "%";
  $("needle").style.left = position * 100 + "%";
  $("pause").hidden = state !== "playing";
  $("game").classList.toggle(
    "playing",
    state === "playing" || state === "paused",
  );
  $("taskTools").hidden = state === "ready" || state === "ended";
  $("challenge").hidden = mode === "none";
  $("tiny").disabled = mode === "tiny" || busy > 0 || state !== "playing";
  $("full").hidden = mode !== "none";
  $("scroll").disabled = state !== "playing" || busy > 0;
  $("plan").disabled = state !== "playing" || busy > 0;
  $("commit").disabled = state !== "playing" || busy > 0 || hitFreeze > 0;
  $("modeTag").textContent =
    mode === "tiny"
      ? "SMALL ENOUGH TO START"
      : mode === "full"
        ? "ALL AT ONCE"
        : "STILL BLANK";
  const step = Math.min(3, (progress / 3) | 0);
  if (mode === "tiny") {
    $("taskTitle").textContent = smallSteps[step].name;
    $("taskDetail").textContent = smallSteps[step].detail;
    $("commitText").textContent = smallSteps[step].action;
  } else if (mode === "full") {
    $("taskTitle").textContent = "Finish the entire assignment.";
    $("taskDetail").textContent =
      "You can force it. But making one move feels much harder.";
    $("commitText").textContent = "Try to do the whole thing";
  }
  $("zoneText").textContent =
    busy > 0
      ? busyName === "scroll"
        ? "Lost in the feed…"
        : "Rewriting the plan…"
      : mode === "tiny"
        ? "One small move at a time"
        : "A very small window to begin";
  const steps = $("stageSteps");
  if (steps.children.length !== 4) {
    steps.replaceChildren(
      ...smallSteps.map((s, i) => {
        const a = document.createElement("span");
        a.className = "step";
        a.title = s.name;
        return a;
      }),
    );
  }
  [...steps.children].forEach((a, i) => {
    a.classList.toggle("done", progress >= (i + 1) * 3);
    a.classList.toggle(
      "current",
      mode === "tiny" && step === i && progress < 12,
    );
  });
}
function draw() {
  Art.draw(
    ctx,
    viewTime,
    progress / 12,
    busy > 0 ? "scroll" : mode,
    elapsed,
    state === "playing" && mode !== "none" ? "working" : state,
  );
}
function focusWork() {
  if (state === "playing" && mode !== "none" && !busy)
    $("commit").focus({ preventScroll: true });
}
function start() {
  cancelAnimationFrame(raf);
  state = "playing";
  mode = "none";
  time = 90;
  progress =
    elapsed =
    avoided =
    scrolls =
    plans =
    misses =
    busy =
    flash =
    thoughtClock =
    clockAccumulator =
    hitFreeze =
    totalAttempts =
      0;
  position = 0.05;
  direction = 1;
  seed = 116;
  $("begin").hidden = true;
  $("endPanel").hidden = true;
  $("pausePanel").hidden = true;
  $("track").classList.remove("hit", "miss");
  $("taskTitle").textContent = "“Finish the entire assignment.”";
  $("taskDetail").textContent =
    "Choose a first move below. The clock is already running.";
  $("sceneCaption").innerHTML =
    "The page won’t write itself.<br>What will you do first?";
  thought("I should probably make a plan first.");
  say("The afternoon started. Pick a move.");
  render();
  draw();
  AudioFX.unlock();
  last = performance.now();
  raf = requestAnimationFrame(frame);
  $("taskTools").scrollIntoView({ block: "nearest", behavior: "instant" });
}
function chooseTiny() {
  if (state !== "playing" || busy || mode === "tiny") return;
  mode = "tiny";
  zoneCenter = 0.5;
  position = 0.07;
  direction = 1;
  thought("I can open a file. That’s small enough.");
  say("You split the task into four tiny steps. The green zone is wider now.");
  AudioFX.play("tiny");
  render();
  focusWork();
}
function chooseFull() {
  if (state !== "playing" || mode !== "none" || busy) return;
  mode = "full";
  position = 0.05;
  zoneCenter = 0.5;
  thought("It needs to be good. Really good.");
  say("Press the work button when the needle is green. Or shrink the task.");
  render();
  focusWork();
}
function changeZone() {
  zoneCenter = 0.2 + rng() * 0.6;
}
function work() {
  if (state !== "playing" || mode === "none" || busy > 0 || hitFreeze > 0)
    return;
  totalAttempts++;
  const hit = Math.abs(position - zoneCenter) <= width() / 2 + 1e-8;
  $("track").classList.remove("hit", "miss");
  if (hit) {
    progress++;
    flash = 0.32;
    hitFreeze = 0.23;
    AudioFX.play("hit", progress - 1);
    $("track").classList.add("hit");
    if (progress >= 12) {
      end(true);
      return;
    }
    if (progress % 3 === 0) {
      const step = smallSteps[progress / 3 - 1];
      say(step.name + " Done. One small step became real work.");
      thought(
        progress === 3
          ? "The first part is actually done."
          : progress === 6
            ? "This is easier now that I’ve started."
            : "I have something. I can finish this.",
      );
    } else {
      say("A rough move still counts. Keep going.");
      thought("It doesn’t have to be perfect yet.");
    }
    changeZone();
  } else {
    misses++;
    time = Math.max(0, time - 2);
    flash = 0.3;
    hitFreeze = 0.2;
    AudioFX.play("miss");
    $("track").classList.add("miss");
    thought("A mistake isn’t a reason to stop.");
    say("Missed. Two minutes passed, but your work is still here.");
    if (time <= 0) {
      end(false);
      return;
    }
  }
  render();
  focusWork();
}
let busyName = "";
function avoid(kind) {
  if (state !== "playing" || busy > 0) return;
  const cost = kind === "scroll" ? 10 : 4;
  time = Math.max(0, time - cost);
  avoided += cost;
  busy = kind === "scroll" ? 2 : 1.2;
  busyName = kind;
  if (kind === "scroll") {
    scrolls++;
    thought("One more. Then I’ll start.");
    say(
      "The “quick scroll” costs 12 game minutes, including time in the feed.",
    );
    $("sceneCaption").innerHTML =
      "The feed keeps going.<br>The assignment doesn’t.";
  } else {
    plans++;
    thought(
      plans === 1
        ? "Okay. I know what to do."
        : "Maybe I should reorganize it again.",
    );
    say(
      plans === 1
        ? "A short plan helps a little. Now turn it into work."
        : "Another plan. The same blank page. You already know the next move.",
    );
    $("sceneCaption").innerHTML =
      "The plan looks better.<br>The work hasn’t changed.";
  }
  AudioFX.play("avoid");
  render();
  if (time <= 0) end(false);
}
function pause() {
  if (state === "playing") {
    state = "paused";
    cancelAnimationFrame(raf);
    $("pausePanel").hidden = false;
    render();
    $("resume").focus({ preventScroll: true });
  } else if (state === "paused" && !$("manual").open && !document.hidden) {
    state = "playing";
    $("pausePanel").hidden = true;
    last = performance.now();
    render();
    raf = requestAnimationFrame(frame);
    focusWork();
  }
}
function end(won) {
  state = "ended";
  cancelAnimationFrame(raf);
  busy = 0;
  $("pausePanel").hidden = true;
  render();
  draw();
  AudioFX.play(won ? "win" : "end");
  $("endPanel").hidden = false;
  $("endLabel").textContent = won
    ? "SUBMITTED BEFORE SIX"
    : "THE AFTERNOON SLIPPED AWAY";
  $("endTitle").textContent = won
    ? "Done beats “after this.”"
    : "Tomorrow started to sound nice.";
  $("endText").textContent = won
    ? "You made something real while part of you still wanted to put it off."
    : progress
      ? "You started, and that counts. Next time, give the first step less room to scare you."
      : "A better plan and a longer scroll never wrote the first sentence.";
  $("endWork").textContent = Math.round((progress / 12) * 100) + "%";
  $("endAvoid").textContent = Math.round(avoided);
  $("endTime").textContent = Math.floor(Math.max(0, time));
  $("takeaway").textContent =
    mode === "tiny"
      ? "What worked? “Finish everything” became “open the file.” Make the next move small enough to do now."
      : won
        ? "You forced your way through. Try making the task tiny next run and compare how it feels."
        : "Try “Make it tiny.” Then do one imperfect move before deciding whether you feel ready.";
  $("again").focus({ preventScroll: true });
}
function tick(dt) {
  if (state !== "playing") return;
  elapsed += dt;
  time = Math.max(0, time - dt);
  viewTime += dt;
  if (busy > 0) {
    const spent = Math.min(busy, dt);
    avoided += spent;
    busy = Math.max(0, busy - dt);
    if (!busy) {
      $("sceneCaption").innerHTML =
        "A little time disappeared.<br>The page is waiting.";
      say(
        busyName === "scroll"
          ? "You’re back. The document is exactly where you left it."
          : "The plan is enough. Give the draft one imperfect move.",
      );
      focusWork();
    }
  } else if (mode !== "none" && hitFreeze <= 0) {
    position += direction * speed() * dt;
    while (position > 1 || position < 0) {
      if (position > 1) {
        position = 2 - position;
        direction = -1;
      } else {
        position = -position;
        direction = 1;
      }
    }
  }
  hitFreeze = Math.max(0, hitFreeze - dt);
  flash = Math.max(0, flash - dt);
  if (!flash) $("track").classList.remove("hit", "miss");
  thoughtClock += dt;
  if (thoughtClock >= 8) {
    thoughtClock = 0;
    if (time < 16) thought("I wish I’d started a little earlier.");
    else if (mode === "none")
      thought(
        progress
          ? "One more plan won’t finish it."
          : "I’ll feel more ready in a minute.",
      );
    else if (mode === "tiny") thought("Just the next small move.");
  }
  if (time <= 0) {
    end(false);
    return;
  }
  render();
}
function frame(now) {
  if (state !== "playing") return;
  const gap = Math.max(0, (now - last) / 1000);
  last = now;
  if (gap > 0.5) {
    pause();
    say("Paused after a browser delay. Your work is safe.");
    return;
  }
  clockAccumulator += gap;
  while (clockAccumulator >= 1 / 60 - 1e-9 && state === "playing") {
    tick(1 / 60);
    clockAccumulator -= 1 / 60;
  }
  draw();
  if (state === "playing") raf = requestAnimationFrame(frame);
}
$("start").onclick = start;
$("again").onclick = start;
$("restart").onclick = start;
$("tiny").onclick = chooseTiny;
$("full").onclick = chooseFull;
$("commit").onclick = work;
$("scroll").onclick = () => avoid("scroll");
$("plan").onclick = () => avoid("plan");
$("pause").onclick = pause;
$("resume").onclick = pause;
$("help").onclick = () => {
  if (state === "playing") pause();
  $("manual").showModal();
};
window.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || $("manual").open) return;
  if (e.key.toLowerCase() === "p" && !e.repeat) {
    pause();
    return;
  }
  if (
    e.code === "Space" &&
    state === "playing" &&
    mode !== "none" &&
    !(e.target.tagName === "BUTTON" && e.target !== $("commit"))
  ) {
    e.preventDefault();
    if (!e.repeat) work();
  }
});
window.addEventListener("blur", () => {
  if (state === "playing") pause();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && state === "playing") pause();
});
let lastWidth = innerWidth;
window.addEventListener("resize", () => {
  if (innerWidth <= 0 || innerHeight <= 0) return;
  if (Math.abs(innerWidth - lastWidth) > 20 && state === "playing") pause();
  lastWidth = innerWidth;
  draw();
});
document.fonts?.ready.then(draw);
render();
draw();
