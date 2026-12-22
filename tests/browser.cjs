"use strict";
const { chromium, webkit } = require("playwright");
const path = require("node:path"),
  assert = require("node:assert/strict"),
  { pathToFileURL } = require("node:url");
const dir = path.resolve(__dirname, "..");
async function test(engine, width, height, mobile) {
  const browser = await engine.launch({ headless: true });
  try {
    const p = await browser.newPage({
      viewport: { width, height },
      isMobile: mobile,
      hasTouch: mobile,
      offline: true,
    });
    p.setDefaultTimeout(4000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.route(/^https?:/, (r) => r.abort());
    await p.goto(pathToFileURL(path.join(dir, "index.html")).href);
    await p.evaluate(() => document.fonts.ready);
    await p.clock.install({ time: new Date("2026-12-22T14:00:00") });
    await p.clock.pauseAt(new Date("2026-12-22T14:00:01"));
    const s = () => p.evaluate(() => read());
    const click = (sel) =>
      mobile ? p.locator(sel).tap() : p.locator(sel).click();
    const fits = async (sel) => {
      const b = await p.locator(sel).boundingBox();
      assert.ok(
        b && b.x >= 0 && b.x + b.width <= p.viewportSize().width + 1,
        "horizontal fit " + sel,
      );
    };
    const shot = async (name) => {
      if (process.env.GAME_TEST_SHOTS)
        await p.screenshot({
          path: path.join(
            process.env.GAME_TEST_SHOTS,
            "after-" + engine.name() + width + "-" + name + ".png",
          ),
          fullPage: false,
        });
    };
    assert.equal((await s()).state, "ready");
    assert.equal(
      await p.evaluate(() => document.body.scrollWidth <= innerWidth),
      true,
    );
    await shot("ready");
    await click("#help");
    assert.equal(await p.locator("dialog").evaluate((d) => d.open), true);
    await click(".close");
    await click("#start");
    assert.equal((await s()).state, "playing");
    await p.clock.runFor(4000);
    assert.ok(Math.abs((await s()).time - 86) < 0.05);
    await click("#plan");
    const beforePlan = (await s()).time;
    await p.clock.runFor(1300);
    assert.equal((await s()).progress, 0);
    assert.ok((await s()).time < beforePlan);
    assert.equal((await s()).plans, 1);
    await click("#plan");
    await p.clock.runFor(1300);
    assert.equal((await s()).progress, 0);
    const beforeScroll = await s();
    await click("#scroll");
    await p.clock.runFor(2100);
    assert.ok(beforeScroll.time - (await s()).time >= 12);
    assert.equal((await s()).progress, 0);
    await click("#full");
    const narrow = await p.evaluate(() => width());
    await click("#tiny");
    assert.ok((await p.evaluate(() => width())) > narrow);
    assert.equal((await s()).mode, "tiny");
    await fits("#commit");
    await fits("#scroll");
    await click("#pause");
    const frozen = (await s()).time;
    await p.clock.runFor(4000);
    assert.equal((await s()).time, frozen);
    await click("#resume");
    // Try one bad timing deliberately. A miss spends time and preserves work.
    for (let n = 0; n < 100; n++) {
      const v = await s();
      if (Math.abs(v.position - v.zoneCenter) > 0.25) break;
      await p.clock.runFor(50);
    }
    await click("#commit");
    assert.equal((await s()).misses, 1);
    assert.equal((await s()).progress, 0);
    await p.clock.runFor(300);
    for (let n = 0; n < 12; n++) {
      let safe = false;
      for (let t = 0; t < 160; t++) {
        const v = await s();
        safe =
          Math.abs(v.position - v.zoneCenter) <
          (await p.evaluate(() => width())) / 2 - 0.03;
        if (safe) break;
        await p.clock.runFor(50);
      }
      assert.ok(safe, "green window reachable");
      if (mobile) await click("#commit");
      else {
        await p.locator("#commit").focus();
        await p.keyboard.press("Space");
      }
      assert.equal((await s()).progress, n + 1);
      if (n === 3) await shot("progress");
      if (n < 11) await p.clock.runFor(260);
    }
    assert.equal((await s()).state, "ended");
    assert.equal((await s()).progress, 12);
    assert.ok((await s()).time > 0);
    await fits("#again");
    await shot("win");
    await click("#again");
    assert.equal((await s()).progress, 0);
    assert.equal((await s()).time, 90);
    assert.equal((await s()).mode, "none");
    // Planning can help once, but repeatedly avoiding work eventually loses.
    for (let n = 0; n < 12 && (await s()).state === "playing"; n++) {
      await click("#scroll");
      await p.clock.runFor(2100);
    }
    assert.equal((await s()).state, "ended");
    assert.equal((await s()).progress, 0);
    assert.equal((await s()).time, 0);
    await shot("loss");
    await click("#again");
    await click("#tiny");
    if (mobile) {
      await p.setViewportSize({ width: height, height: width });
      await p.clock.runFor(50);
      assert.equal((await s()).state, "paused");
      await click("#resume");
    }
    await click("#help");
    assert.equal((await s()).state, "paused");
    await click("dialog .primary");
    assert.equal((await s()).state, "paused");
    await click("#resume");
    // Native media needs a fresh real clock, separate from the simulated game clock.
    const media = await browser.newPage({
      viewport: { width, height },
      offline: true,
      isMobile: mobile,
      hasTouch: mobile,
    });
    await media.route(/^https?:/, (r) => r.abort());
    media.on('pageerror', (e) => errors.push(e.message));
    await media.goto(pathToFileURL(path.join(dir, "demo.html")).href);
    const video = await media.locator("video").evaluate(async (v) => {
      v.muted = true;
      await Promise.race([
        v.play(),
        new Promise((_, reject) => setTimeout(() => reject(Error('Video playback timed out')), 8000)),
      ]);
      await new Promise((r) => setTimeout(r, 500));
      return [v.duration, v.currentTime];
    });
    assert.equal(video[0], 90);
    assert.ok(video[1] > 0);
    assert.deepEqual(errors, []);
    console.log(
      "PASS",
      engine.name(),
      width,
      height,
      "clock, avoidance, planning, modes, misses, 12 hits, win, loss, replay, pause and help",
    );
  } finally {
    await browser.close();
  }
}
(async () => {
  for (const args of [
    [chromium, 1366, 768, false],
    [webkit, 390, 844, true],
    [chromium, 320, 568, true],
  ])
    try {
      await test(...args);
    } catch (e) {
      console.error(args[0].name(), args[1], e.stack);
      process.exitCode = 1;
    }
})();
