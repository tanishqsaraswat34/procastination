"use strict";
const AudioFX = (() => {
  let ctx,
    enabled = false;
  function unlock() {
    if (!enabled) return;
    try {
      if (!ctx) ctx = new AudioContext();
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
    } catch {}
  }
  function beep(f, d = 0.15, delay = 0, kind = "triangle", v = 0.06) {
    if (!ctx || !enabled) return;
    const o = ctx.createOscillator(),
      g = ctx.createGain(),
      now = ctx.currentTime + delay;
    o.type = kind;
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(v, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + d);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(now);
    o.stop(now + d + 0.01);
  }
  function play(name, n = 0) {
    unlock();
    if (name === "hit") {
      beep(
        [294, 330, 392, 440, 494, 523, 587, 659, 740, 784, 880, 988][n % 12],
        0.22,
      );
      beep(660, 0.15, 0.08, "sine", 0.025);
    }
    if (name === "miss") {
      beep(170, 0.18, 0, "sine");
      beep(140, 0.18, 0.1, "sine");
    }
    if (name === "tiny")
      [294, 370, 440].forEach((f, i) => beep(f, 0.34, i * 0.07));
    if (name === "avoid")
      [523, 392, 330].forEach((f, i) => beep(f, 0.22, i * 0.09));
    if (name === "win")
      [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.5, i * 0.12));
    if (name === "end")
      [330, 294, 247].forEach((f, i) => beep(f, 0.38, i * 0.12));
  }
  document.getElementById("sound").onclick = () => {
    enabled = !enabled;
    document
      .getElementById("sound")
      .setAttribute("aria-pressed", String(enabled));
    unlock();
    if (enabled) play("tiny");
  };
  return { play, unlock };
})();
