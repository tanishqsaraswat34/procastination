"use strict";
const { chromium, webkit } = require("playwright"),
  path = require("node:path"),
  assert = require("node:assert/strict"),
  { pathToFileURL } = require("node:url");
const base = path.resolve(__dirname, "..");
async function test(engine, width, height, mobile) {
  const browser = await engine.launch({ headless: true });
  try {
    const context = await browser.newContext({
      viewport: { width, height },
      isMobile: mobile,
      hasTouch: mobile,
      offline: true,
      deviceScaleFactor: mobile ? 2 : 1,
    });
    await context.route(/^https?:/, (r) => r.abort());
    const page = await context.newPage(),
      errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(5000);
    await page.goto(pathToFileURL(path.join(base, "index.html")).href);
    await page.evaluate(() => document.fonts.ready);
    await page.clock.install({ time: new Date("2026-12-22T16:00:00") });
    await page.clock.pauseAt(new Date("2026-12-22T16:00:01"));
    const hit = async (sel) => {
      const l = typeof sel === "string" ? page.locator(sel) : sel;
      await (mobile ? l.tap() : l.click());
    };
    const button = (name) => page.getByRole("button", { name, exact: true });
    const shot = async (name) => {
      if (process.env.GAME_TEST_SHOTS)
        await page.screenshot({
          path: path.join(
            process.env.GAME_TEST_SHOTS,
            "later-" + engine.name() + width + "-" + name + ".png",
          ),
          scale: "css",
        });
    };
    async function go(id) {
      const o = await page.evaluate(
        (id) => OBJECTS.find((o) => o.id === id),
        id,
      );
      for (let tries = 0; tries < 24; tries++) {
        const result = await page.evaluate((id) => {
          if (phase !== "play")
            return {
              phase,
              title: document.getElementById("dialogTitle").textContent,
            };
          const o = OBJECTS.find((o) => o.id === id),
            route = findPath(x, y, o.x, o.y),
            r = canvas.getBoundingClientRect();
          const exposed = (p) =>
            document.elementFromPoint(
              r.x + ((p.x - view.x) / view.w) * r.width,
              r.y + (p.y / 640) * r.height,
            ) === canvas;
          const visible = (p) => {
            const px = r.x + ((p.x - view.x) / view.w) * r.width,
              py = r.y + (p.y / 640) * r.height;
            return (
              p.x >= view.x + 14 &&
              p.x <= view.x + view.w - 14 &&
              p.y > 80 &&
              p.y < 600 &&
              document.elementFromPoint(px, py) === canvas
            );
          };
          let p,
            final = false;
          if (
            o.id !== "outbox" &&
            o.mx >= view.x + 12 &&
            o.mx <= view.x + view.w - 12 &&
            o.my >= 30 &&
            o.my < 606 &&
            exposed({ x: o.mx, y: o.my })
          ) {
            p = { x: o.mx, y: o.my };
            final = true;
          } else if (
            o.x >= view.x + 12 &&
            o.x <= view.x + view.w - 12 &&
            o.y > 30 &&
            o.y < 600 &&
            exposed(o)
          ) {
            p = { x: o.x, y: o.y };
            final = true;
          } else
            p = route
              .filter(
                (p) =>
                  visible(p) &&
                  OBJECTS.every(
                    (q) =>
                      Math.min(
                        Math.hypot(p.x - q.x, p.y - q.y),
                        Math.hypot(p.x - q.mx, p.y - q.my),
                      ) > 45,
                  ),
              )
              .at(-1);
          if (
            !p &&
            id === "board" &&
            o.mx >= view.x + 12 &&
            o.mx <= view.x + view.w - 12 &&
            exposed({ x: o.mx, y: o.my })
          ) {
            p = { x: o.mx, y: o.my };
            final = true;
          }
          if (!p) return { error: true, x, y, view, route };
          return {
            px: r.x + ((p.x - view.x) / view.w) * r.width,
            py: r.y + (p.y / 640) * r.height,
            final,
            expected: (route.length * 16) / 154 + 0.2,
          };
        }, id);
        assert.ok(
          !result.error,
          "tap waypoint " + id + " " + JSON.stringify(result),
        );
        if (result.phase && result.phase !== "play") return;
        if (mobile) await page.touchscreen.tap(result.px, result.py);
        else await page.mouse.click(result.px, result.py);
        for (let n = 0; n < 200; n++) {
          const s = await page.evaluate(() => ({ phase, path: path.length }));
          if (s.phase !== "play" || s.path === 0) break;
          await page.clock.runFor(100);
        }
        if (await page.evaluate(() => phase !== "play")) return;
      }
      throw Error("Cannot reach " + id);
    }
    await shot("title");
    await hit("#start");
    assert.equal(await page.evaluate(() => phase), "play");
    if (!mobile) {
      await page.locator("#journal").focus();
      await page.keyboard.press("Space");
      assert.equal(await page.evaluate(() => phase), "dialog");
      await page.keyboard.press("Escape");
      await page.keyboard.down("ArrowLeft");
      await page.clock.runFor(2000);
      await page.keyboard.up("ArrowLeft");
      assert.ok(
        await page.evaluate(() => x < 248 && x >= 186 && walkable(x, y)),
        "keyboard collision against the bed",
      );
      await page.keyboard.press("j");
      assert.match(await page.locator("#dialogTitle").innerText(), /remember/);
      await page.keyboard.press("Escape");
      assert.equal(await page.evaluate(() => phase), "play");
      await page.keyboard.press("p");
      assert.match(
        await page.locator("#dialogTitle").innerText(),
        /clock can wait/,
      );
      await page.keyboard.press("Escape");
    }
    // Every object must be reachable from the spawn and paths cannot enter furniture.
    const nav = await page.evaluate(() =>
      OBJECTS.map((o) => ({
        id: o.id,
        valid: walkable(o.x, o.y),
        route: findPath(x, y, o.x, o.y).every((p) => walkable(p.x, p.y)),
      })),
    );
    assert.ok(nav.every((o) => o.valid && o.route));
    await go("board");
    assert.match(await page.locator("#dialogTitle").innerText(), /three moves/);
    // Dialog time must be free.
    const frozen = await page.evaluate(() => time);
    await page.clock.runFor(3000);
    assert.equal(await page.evaluate(() => time), frozen);
    await hit("[data-choice=perfect]");
    await hit("[data-choice=ready]");
    await hit("[data-choice=send]");
    assert.equal(await page.evaluate(() => memory.route), false);
    await hit(button("Clear notes"));
    for (const id of ["open", "draft", "send"])
      await hit("[data-choice=" + id + "]");
    assert.equal(await page.evaluate(() => memory.route), true);
    await shot("board");
    await hit(button("Keep exploring"));
    await go("fridge");
    assert.equal(await page.evaluate(() => memory.clue), true);
    await shot("clue");
    await hit(button("Keep exploring →"));
    await go("trunk");
    await hit(button("Open the trunk"));
    assert.equal(await page.evaluate(() => bag.notebook), false);
    await hit(page.getByLabel("Increase digit 1"));
    await hit(page.getByLabel("Increase digit 1"));
    await hit(page.getByLabel("Increase digit 2"));
    await hit(button("Open the trunk"));
    assert.equal(await page.evaluate(() => bag.notebook), true);
    await hit(button("Back to the desk →"));
    // A loop resets carried items and positions, while all three discoveries persist.
    await go("phone");
    await hit(button("Watch just one · −28 min"));
    assert.equal(await page.evaluate(() => avoided), 28);
    await go("phone");
    await hit(button("Watch just one · −28 min"));
    await go("phone");
    await hit(button("Watch just one · −28 min"));
    await go("phone");
    await hit(button("Watch just one · −28 min"));
    if (await page.evaluate(() => phase !== "rewind"))
      await page.clock.runFor(25000);
    assert.equal(await page.evaluate(() => phase), "rewind");
    assert.equal(await page.evaluate(() => countMemory()), 3);
    await shot("rewind");
    await hit(button("One more afternoon →"));
    assert.equal(await page.evaluate(() => loop), 2);
    assert.equal(await page.evaluate(() => bag.notebook), false);
    assert.equal(await page.evaluate(() => time), 120);
    await go("trunk");
    assert.match(await page.locator("#dialogTitle").innerText(), /beginning/);
    await hit(button("Back to the desk →"));
    await go("desk");
    await hit(button("Use this draft"));
    assert.equal(await page.evaluate(() => bag.draft), false);
    for (let i = 0; i < 9; i++) {
      const count = await page.evaluate(
        (i) => (SOLUTION[i] - rotation[i] + 4) % 4,
        i,
      );
      for (let j = 0; j < count; j++) await hit('[data-tile="' + i + '"]');
    }
    assert.ok(await page.evaluate(() => connection().ok));
    await shot("draft");
    await hit(button("Use this draft"));
    await hit(button("Go send it →"));
    assert.equal(await page.evaluate(() => bag.draft), true);
    await go("outbox");
    assert.equal(await page.evaluate(() => phase), "won");
    await shot("win");
    await page
      .getByLabel("One real task you are avoiding")
      .fill("study for my exam");
    await hit(button("Save my small start"));
    assert.match(
      await page.locator(".realTask ol").innerText(),
      /Read one small section/,
    );
    assert.equal(
      await page.evaluate(() => localStorage.getItem("later-loop-task")),
      "study for my exam",
    );
    assert.deepEqual(errors, []);
    console.log(
      "PASS",
      engine.name(),
      width,
      height,
      "walk to objects, all puzzles, wrong answers, distraction costs, reset persistence, draft delivery, real task and zero page errors",
    );
  } finally {
    await browser.close();
  }
}
(async () => {
  for (const args of [
    [chromium, 1366, 900, false],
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
