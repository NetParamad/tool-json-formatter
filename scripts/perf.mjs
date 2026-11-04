import { createHash } from "node:crypto";
import { mkdtemp, realpath } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { chromium } from "playwright";

const dist = await realpath(resolve("dist"));
const userDataDir = await mkdtemp(join(tmpdir(), "json-lens-perf-"));

function extensionIdFor(path) {
  const digest = createHash("sha256").update(path).digest();
  let id = "";
  for (let index = 0; index < 16; index += 1) {
    const byte = digest[index];
    id += String.fromCharCode(97 + (byte >> 4));
    id += String.fromCharCode(97 + (byte & 0x0f));
  }
  return id;
}

function makeDocument(items) {
  return JSON.stringify({
    items: Array.from({ length: items }, (_, index) => ({
      id: index,
      name: `item-${index}`,
      marker: index === items - 1 ? "needle-in-a-haystack" : "x".repeat(80),
    })),
  });
}

const context = await chromium.launchPersistentContext(userDataDir, {
  channel: "chromium",
  headless: true,
  viewport: { width: 1280, height: 800 },
  args: [`--disable-extensions-except=${dist}`, `--load-extension=${dist}`],
});

const rows = [];
for (const items of [10_000, 45_000]) {
  const page = await context.newPage();
  await page.goto(`chrome-extension://${extensionIdFor(dist)}/index.html`);
  await page.getByText("Make JSON readable").waitFor({ timeout: 5000 });

  const resetLongTasks = () =>
    page.evaluate(() => {
      window.__perfLongTasks = [];
      window.__perfObserver?.disconnect();
      window.__perfObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          window.__perfLongTasks.push(Math.round(entry.duration));
        }
      });
      window.__perfObserver.observe({ entryTypes: ["longtask"] });
    });
  const longTasks = () => page.evaluate(() => window.__perfLongTasks ?? []);
  const measure = async (action) => {
    await resetLongTasks();
    const started = Date.now();
    await action();
    await page.waitForTimeout(100);
    return { ms: Date.now() - started, long: await longTasks() };
  };

  const text = makeDocument(items);
  const megabytes = (Buffer.byteLength(text) / 1024 / 1024).toFixed(2);

  const parse = await measure(async () => {
    await page.locator("textarea").evaluate((element, value) => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLTextAreaElement.prototype,
        "value",
      ).set;
      setter.call(element, value);
      element.dispatchEvent(new Event("input", { bubbles: true }));
    }, text);
    await page.getByRole("tree").waitFor({ timeout: 60_000 });
    await page
      .locator(".jl-stats")
      .filter({ hasText: "MB" })
      .waitFor({ timeout: 60_000 });
  });

  const search = await measure(async () => {
    await page.getByLabel("Search keys and values").fill("needle");
    await page.getByText("1 of 1").waitFor({ timeout: 60_000 });
    await page.locator(".is-active-match").waitFor({ timeout: 60_000 });
    await page.waitForFunction(
      () => document.querySelectorAll('[role="treeitem"]').length > 1,
      null,
      { timeout: 60_000 },
    );
  });
  const renderedRows = await page.locator('[role="treeitem"]').count();

  const formatted = await measure(async () => {
    await page.getByRole("tab", { name: "Formatted" }).click();
    await page.locator(".jl-code").waitFor({ timeout: 60_000 });
  });
  const raw = await measure(async () => {
    await page.getByRole("tab", { name: "Raw" }).click();
    await page.locator(".jl-code").waitFor({ timeout: 60_000 });
  });
  const theme = await measure(async () => {
    await page.getByRole("button", { name: /^Theme:/ }).click();
    await page.waitForTimeout(50);
  });

  rows.push({
    document: `${megabytes} MB`,
    items: items.toLocaleString(),
    parse: `${parse.ms} ms`,
    search: `${search.ms} ms`,
    rows: renderedRows.toLocaleString(),
    formatted: `${formatted.ms} ms`,
    raw: `${raw.ms} ms`,
    theme: `${theme.ms} ms`,
    longTasks:
      [
        ...parse.long,
        ...search.long,
        ...formatted.long,
        ...raw.long,
        ...theme.long,
      ]
        .filter((duration) => duration >= 50)
        .join(", ") || "none",
  });

  await page.close();
}

console.log("JSON Formatter performance (headless Chromium, local extension)");
console.table(rows);
await context.close();
