"use strict";
const SFX = (() => {
  let enabled = false,
    ctx;
  const button = document.getElementById("sound");
  try {
    enabled = localStorage.getItem("later-sound") === "on";
  } catch {}
  function ui() {
    button.setAttribute("aria-pressed", String(enabled));
    button.title = enabled ? "Mute sound" : "Enable sound";
  }
  function unlock() {
    if (!enabled) return;
    try {
      if (!ctx) ctx = new AudioContext();
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
    } catch {}
  }
  function note(f, d = 0.2, at = 0, v = 0.06) {
    if (!enabled || !ctx) return;
    const o = ctx.createOscillator(),
      g = ctx.createGain(),
      now = ctx.currentTime + at;
    o.type = "triangle";
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(v, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + d);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(now);
    o.stop(now + d + 0.02);
  }
  function play(name) {
    unlock();
    const notes = {
      step: [294],
      open: [330, 440],
      solve: [392, 494, 587],
      loop: [494, 392, 330, 262],
      win: [330, 392, 494, 587, 784],
      error: [185, 165],
      item: [494, 659],
    };
    (notes[name] || [330]).forEach((f, i) =>
      note(f, name === "win" ? 0.6 : 0.25, i * 0.09),
    );
  }
  function toggle() {
    enabled = !enabled;
    try {
      localStorage.setItem("later-sound", enabled ? "on" : "off");
    } catch {}
    ui();
    unlock();
    if (enabled) play("open");
  }
  button.onclick = toggle;
  ui();
  return { play, unlock };
})();
