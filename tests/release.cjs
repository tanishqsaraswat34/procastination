const { chromium, webkit } = require("playwright"),
  path = require("node:path"),
  assert = require("node:assert/strict"),
  { pathToFileURL } = require("node:url");
const root = path.resolve(__dirname, "..");
(async () => {
  for (const [engine, w, h, touch] of [
    [chromium, 1366, 768, false],
    [webkit, 390, 844, true],
    [webkit, 1024, 768, true],
    [chromium, 568, 320, true],
  ]) {
    const browser = await engine.launch({ headless: true });
    try {
      const p = await browser.newPage({
        viewport: { width: w, height: h },
        isMobile: touch,
        hasTouch: touch,
        offline: true,
      });
      await p.route(/^https?:/, (r) => r.abort());
      let errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      const url = (name) => pathToFileURL(path.join(root, name)).href;
      await p.goto(url("index.html"));
      await p.evaluate(() => document.fonts.ready);
      await p.locator("#start").click();
      await p.waitForTimeout(150);
      assert.ok(await p.evaluate(() => walkable(x, y)));
      assert.equal(
        await p.evaluate(() => document.body.scrollWidth <= innerWidth),
        true,
      );
      if (touch) {
        const right = await p.locator('[data-dir="right"]').boundingBox();
        const before = await p.evaluate(() => x);
        await p.mouse.move(
          right.x + right.width / 2,
          right.y + right.height / 2,
        );
        await p.mouse.down();
        await p.waitForTimeout(250);
        await p.mouse.up();
        assert.ok(
          await p.evaluate((before) => x > before + 12, before),
          "direction pad moves",
        );
        const stopped = await p.evaluate(() => x);
        await p.waitForTimeout(100);
        assert.equal(
          await p.evaluate(() => x),
          stopped,
          "direction pad releases",
        );
        await p.setViewportSize({ width: h, height: w });
        await p.waitForFunction(() => phase === "dialog");
        await p.getByRole("button", { name: "Resume →", exact: true }).click();
        await p.setViewportSize({ width: w, height: h });
        await p.waitForFunction(() => phase === "dialog");
        await p.getByRole("button", { name: "Resume →", exact: true }).click();
      }
      await p.locator("#pause").click();
      assert.equal(await p.evaluate(() => phase), "dialog");
      await p.getByRole("button", { name: "Resume →", exact: true }).click();
      await p.evaluate(() => {
        memory.route = true;
        bag.notebook = true;
        inspect("desk");
      });
      const bounds = await p
        .locator(".pipe")
        .first()
        .evaluate((b) => ({
          a: b.getBoundingClientRect().toJSON(),
          s: b.querySelector("svg").getBoundingClientRect().toJSON(),
        }));
      assert.ok(
        bounds.s.bottom <= bounds.a.bottom && bounds.s.right <= bounds.a.right,
      );
      if (process.env.GAME_TEST_SHOTS)
        await p.screenshot({
          path: path.join(
            process.env.GAME_TEST_SHOTS,
            "later-release-" + w + ".png",
          ),
          scale: "css",
        });
      await p.goto(url("demo.html"));
      await p.locator("video").evaluate((v) => {
        v.muted = true;
        return v.play();
      });
      await p.waitForTimeout(300);
      const media = await p
        .locator("video")
        .evaluate((v) => [v.duration, v.currentTime]);
      assert.equal(media[0], 90);
      assert.ok(media[1] > 0);
      await p.goto(url("after-this-backup/index.html"));
      await p.locator("#start").click();
      assert.equal(await p.evaluate(() => state), "playing");
      assert.deepEqual(errors, []);
      console.log(
        "PASS",
        engine.name(),
        w,
        h,
        "layout, pause, pipe bounds, native 90s video, After This backup",
      );
    } finally {
      await browser.close();
    }
  }
})().catch((e) => {
  console.error(e.stack);
  process.exitCode = 1;
});
