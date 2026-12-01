import test from "node:test";
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";

test("offline dashboard, remote navigation, manual registry and persisted preferences", async () => {
  const browser = await chromium.launch({ channel: "msedge", headless: true });
  try {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      offline: true,
    });
    const page = await context.newPage(),
      errors = [],
      remote = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("request", (r) => {
      if (/^https?:/.test(r.url())) remote.push(r.url());
    });
    await page.goto(pathToFileURL(resolve("dist/index.html")).href);
    const focus = () => page.evaluate(() => document.activeElement.dataset.key);
    const key = (k) => page.keyboard.press(k);
    assert.equal(await focus(), "Favoritesyoutube");
    await key("ArrowRight");
    assert.equal(await focus(), "Favoritesnetflix");
    await key("Enter");
    await page
      .getByRole("status")
      .filter({ hasText: "requires an LG TV" })
      .waitFor();
    await key("ArrowUp");
    assert.equal(await focus(), "settings");
    await key("Enter");
    assert.equal(await focus(), "theme");
    await key("Enter");
    await key("ArrowRight");
    await key("Enter");
    await page.getByRole("button", {name:"Dusk",exact:true}).click();
    await page.reload();
    assert.equal(
      await page.locator("body").getAttribute("class"),
      "light dusk",
    );
    await page.getByRole("button", { name: /Settings/ }).click();
    await page.getByRole("button", { name: "Clock · On" }).click();
    assert.equal(await page.locator(".clock").isVisible(), false);
    await page.getByRole("button", { name: "Manage shortcuts" }).click();
    await page.getByRole("button", { name: "+ Add shortcut" }).click();
    await page.getByLabel("Shortcut name").fill("Local test");
    await key("ArrowDown");
    assert.equal(await focus(), "id");
    await page.keyboard.type("com.example.test");
    await key("ArrowDown");
    await key("Enter");
    await page.getByRole("button", { name: "Local test" }).click();
    await key("Enter");
    await page.getByRole("button", { name: "Move earlier" }).click();
    await key("Escape");
    await key("Escape");
    await key("Escape");
    assert.equal(await focus(), "settings");
    await page.getByRole("button", { name: /Local test/ }).waitFor();
    await page.getByRole("button", { name: /Settings/ }).click();
    await page.getByRole("button", { name: "Restore defaults" }).click();
    await page
      .getByRole("button", { name: "Restore defaults", exact: true })
      .click();
    await page.reload();
    assert.equal(await page.locator(".clock").isVisible(), true);
    assert.equal(
      await page.getByRole("button", { name: /Local test/ }).count(),
      0,
    );
    assert.deepEqual(errors, []);
    assert.deepEqual(remote, []);
  } finally {
    await browser.close();
  }
});
