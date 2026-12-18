import { createHash } from "node:crypto";
import { mkdtemp, realpath, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { chromium } from "playwright";

const dist = await realpath(resolve("dist"));
const workDir = await mkdtemp(join(tmpdir(), "json-lens-e2e-"));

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

const valid = JSON.stringify(
  {
    user: {
      id: 42,
      name: "Ada Lovelace",
      active: true,
      roles: ["admin", "user"],
    },
    projects: [{ id: 1, tags: ["json", "js"] }],
    lastLoginAt: null,
  },
  null,
  2,
);

const largeItems = Array.from({ length: 45_000 }, (_, index) => ({
  id: index,
  marker: index === 44_999 ? "needle-in-a-haystack" : "x".repeat(110),
}));
const large = JSON.stringify({ items: largeItems });
const tooLarge = JSON.stringify({ blob: "a".repeat(26 * 1024 * 1024) });

const server = createServer((request, response) => {
  const url = request.url ?? "/";
  if (url === "/valid") {
    response.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
    });
    response.end(valid);
    return;
  }
  if (url === "/invalid") {
    response.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
    });
    response.end('{ "a": 1, }');
    return;
  }
  if (url === "/pre") {
    response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    response.end('<!doctype html><body><pre>{"pre":true,"n":1}</pre></body>');
    return;
  }
  if (url === "/pre-invalid") {
    response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    response.end('<!doctype html><body><pre>{"pre": 1,}</pre></body>');
    return;
  }
  if (url === "/html") {
    response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    response.end("<!doctype html><body><h1>Hello</h1><p>not json</p></body>");
    return;
  }
  if (url === "/large") {
    response.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
    });
    response.end(large);
    return;
  }
  if (url === "/too-large") {
    response.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
    });
    response.end(tooLarge);
    return;
  }
  response.writeHead(404, { "Content-Type": "text/plain" });
  response.end("not found");
});

await new Promise((resolveListen) =>
  server.listen(0, "127.0.0.1", resolveListen),
);
const address = server.address();
const origin = `http://127.0.0.1:${address.port}`;
const userDataDir = await mkdtemp(join(tmpdir(), "json-lens-profile-"));
const extensionId = extensionIdFor(dist);
const samplePath = join(workDir, "sample.json");
await writeFile(samplePath, '{"loaded":{"from":"file"}}', "utf8");

const context = await chromium.launchPersistentContext(userDataDir, {
  channel: "chromium",
  headless: true,
  viewport: { width: 1280, height: 800 },
  colorScheme: "light",
  acceptDownloads: true,
  permissions: ["clipboard-read", "clipboard-write"],
  args: [`--disable-extensions-except=${dist}`, `--load-extension=${dist}`],
});
const pageErrors = [];
context.on("page", (p) => {
  p.on("pageerror", (error) => {
    pageErrors.push(error.message);
    console.error("PAGE ERROR:", error.message);
  });
});

const shadowText = async (locator) =>
  locator.evaluate((host) => host.shadowRoot?.textContent ?? "");

const clickShadowButton = async (locator, label) =>
  locator.evaluate((host, wanted) => {
    const buttons = [...(host.shadowRoot?.querySelectorAll("button") ?? [])];
    const button = buttons.find(
      (candidate) => candidate.textContent?.trim() === wanted,
    );
    button?.click();
    return Boolean(button);
  }, label);

let failures = 0;
const check = (condition, message) => {
  if (condition) {
    console.log(`  ok  ${message}`);
  } else {
    failures += 1;
    console.error(`  FAIL ${message}`);
  }
};

const readClipboard = (page) =>
  page.evaluate(() => navigator.clipboard.readText());

try {
  console.log("Auto-format a JSON page");
  const page = await context.newPage();
  await page.goto(`${origin}/valid`);
  const overlay = page.locator("#json-lens-overlay");
  await overlay.waitFor({ state: "attached", timeout: 5000 });
  const viewerText = await shadowText(overlay);
  check(viewerText.includes("JSON Formatter"), "viewer mounted");
  check(viewerText.includes("Ada Lovelace"), "document content rendered");
  check(viewerText.includes("roles"), "nested keys rendered");
  check(
    await overlay.evaluate(
      (host) => host.shadowRoot?.querySelector(".jl-code") !== null,
    ),
    "auto-format opens on the Formatted view",
  );
  const logo = overlay.locator(".jl-logo-img");
  const logoLoaded = await logo.evaluate(
    (image) =>
      image instanceof HTMLImageElement &&
      image.complete &&
      image.naturalWidth > 0,
  );
  const logoSrc = await logo.getAttribute("src");
  check(
    logoLoaded && Boolean(logoSrc?.includes("logo-mark-dark.svg")),
    "light theme loads the dark JSON Formatter logo asset",
  );

  const clickedFormatted = await clickShadowButton(overlay, "Formatted");
  check(clickedFormatted, "Formatted tab clicked");
  const formatted = await overlay.evaluate(
    (host) => host.shadowRoot?.querySelector(".jl-code")?.textContent ?? "",
  );
  check(formatted.includes('\n  "user": {'), "formatted output is indented");
  const formattedTokens = await overlay.evaluate((host) => {
    const root = host.shadowRoot;
    return {
      keys: root?.querySelectorAll(".jl-token-key").length ?? 0,
      strings: root?.querySelectorAll(".jl-token-string").length ?? 0,
      numbers: root?.querySelectorAll(".jl-token-number").length ?? 0,
    };
  });
  check(
    formattedTokens.keys > 0 &&
      formattedTokens.strings > 0 &&
      formattedTokens.numbers > 0,
    "formatted view has syntax highlighting",
  );

  console.log("Formatting options in the page overlay");
  await overlay
    .getByRole("button", { name: "Formatting options" })
    .click();
  const pageFormatMenu = overlay.getByRole("dialog", {
    name: "Formatting options",
  });
  await pageFormatMenu.waitFor({ timeout: 3000 });
  const pageSortKeys = overlay.getByRole("checkbox", { name: "Sort keys" });
  await pageSortKeys.click();
  await page.waitForTimeout(150);
  check(
    (await pageFormatMenu.count()) === 1,
    "formatting menu stays open after a pointer click inside the page shadow root",
  );
  check(await pageSortKeys.isChecked(), "formatting controls work in the page overlay");
  const sortedPageText = await overlay.locator(".jl-code").textContent();
  check(
    sortedPageText.indexOf('"lastLoginAt":') <
      sortedPageText.indexOf('"user":'),
    "sort keys applies inside the page overlay",
  );
  const selectArrow = await overlay.evaluate((host) => {
    const wrap = host.shadowRoot?.querySelector(".jl-select-wrap");
    const select = wrap?.querySelector("select");
    if (!wrap || !select) return null;
    const after = getComputedStyle(wrap, "::after");
    const style = getComputedStyle(select);
    return {
      appearance: style.appearance,
      paddingRight: style.paddingRight,
      arrowRight: after.right,
      arrowContent: after.content,
    };
  });
  check(
    selectArrow?.appearance === "none" &&
      selectArrow.paddingRight === "36px" &&
      selectArrow.arrowRight === "12px" &&
      selectArrow.arrowContent !== "none",
    "select chevron sits inside its own padded area",
  );
  await pageSortKeys.click();
  await page.waitForTimeout(150);
  check(!(await pageSortKeys.isChecked()), "sort keys can be turned back off");
  await page.keyboard.press("Escape");
  await pageFormatMenu.waitFor({ state: "detached", timeout: 3000 });
  check(true, "formatting menu closes with Escape in the page overlay");


  const restored = await clickShadowButton(overlay, "Restore page");
  check(restored, "Restore page clicked");
  await overlay.waitFor({ state: "detached", timeout: 3000 });
  const rawVisible = await page.locator("body").innerText();
  check(rawVisible.includes('"user"'), "raw page restored");

  const reopenBadge = page.locator("#json-lens-badge");
  await reopenBadge.waitFor({ state: "attached", timeout: 3000 });
  check(
    (await shadowText(reopenBadge)).includes("Open JSON Formatter"),
    "reopen badge shown after restore",
  );
  const badgeScope = await reopenBadge.evaluate((host) => {
    const root = host.shadowRoot?.querySelector(".jl-root.jl-badge-root");
    const button = host.shadowRoot?.querySelector(".jl-badge-btn");
    return {
      scoped: Boolean(root),
      theme: root?.getAttribute("data-theme"),
      background: button ? getComputedStyle(button).backgroundColor : "",
    };
  });
  check(
    badgeScope.scoped &&
      badgeScope.theme === "light" &&
      badgeScope.background !== "rgba(0, 0, 0, 0)",
    "reopen badge resolves the viewer colour tokens",
  );
  await reopenBadge.evaluate((host) =>
    host.shadowRoot?.querySelector("button")?.click(),
  );
  const reopenedOverlay = page.locator("#json-lens-overlay");
  await reopenedOverlay.waitFor({ state: "attached", timeout: 3000 });
  check(
    (await shadowText(reopenedOverlay)).includes("JSON Formatter"),
    "viewer reopens from badge",
  );
  await clickShadowButton(reopenedOverlay, "Restore page");
  await reopenedOverlay.waitFor({ state: "detached", timeout: 3000 });

  console.log("Invalid JSON page");
  await page.goto(`${origin}/invalid`);
  const badge = page.locator("#json-lens-badge");
  await badge.waitFor({ state: "attached", timeout: 5000 });
  const badgeText = await shadowText(badge);
  check(badgeText.includes("Invalid JSON"), "invalid badge shown");
  await badge.evaluate((host) =>
    host.shadowRoot?.querySelector("button")?.click(),
  );
  const invalidOverlay = page.locator("#json-lens-overlay");
  await invalidOverlay.waitFor({ state: "attached", timeout: 3000 });
  const errorText = await shadowText(invalidOverlay);
  check(errorText.includes("Invalid JSON"), "error viewer opened");
  check(errorText.includes("Line 1"), "error location shown");
  await clickShadowButton(invalidOverlay, "Repair JSON");
  await page.waitForFunction(
    () =>
      document
        .getElementById("json-lens-overlay")
        ?.shadowRoot?.querySelector(".jl-code") !== null,
    null,
    { timeout: 5000 },
  );
  const repairedText = await shadowText(invalidOverlay);
  check(repairedText.includes("a"), "repair produced formatted output");
  await clickShadowButton(invalidOverlay, "Restore page");

  console.log("Non-JSON pages");
  await page.goto(`${origin}/html`);
  await page.waitForTimeout(600);
  check(
    (await page.locator("#json-lens-overlay").count()) === 0,
    "no overlay on HTML page",
  );
  check(
    (await page.locator("#json-lens-badge").count()) === 0,
    "no badge on HTML page",
  );

  console.log("Single-pre JSON page");
  await page.goto(`${origin}/pre`);
  const preOverlay = page.locator("#json-lens-overlay");
  await preOverlay.waitFor({ state: "attached", timeout: 5000 });
  check(
    (await shadowText(preOverlay)).includes("pre"),
    "single-pre page taken over",
  );

  await page.goto(`${origin}/pre-invalid`);
  await page.waitForTimeout(600);
  check(
    (await page.locator("#json-lens-badge").count()) === 0,
    "invalid single-pre HTML page is untouched",
  );

  console.log("Large document");
  await page.goto(`${origin}/large`);
  const largeOverlay = page.locator("#json-lens-overlay");
  await largeOverlay.waitFor({ state: "attached", timeout: 20_000 });
  const largeText = await shadowText(largeOverlay);
  check(/[0-9.]+ MB/.test(largeText), "large document stats show megabytes");
  check(largeText.includes("1 key"), "singular counts are grammatical");
  check(
    await largeOverlay.evaluate(
      (host) => host.shadowRoot?.querySelector(".jl-code") !== null,
    ),
    "large document renders in the text view",
  );
  await clickShadowButton(largeOverlay, "Restore page");

  console.log("Oversized document");
  await page.goto(`${origin}/too-large`, { timeout: 30_000 });
  const largeBadge = page.locator("#json-lens-badge");
  await largeBadge.waitFor({ state: "attached", timeout: 10_000 });
  check(
    (await shadowText(largeBadge)).includes("too large"),
    "oversized badge explains the limit",
  );
  await largeBadge.evaluate((host) =>
    host.shadowRoot?.querySelector("button")?.click(),
  );
  const largeOverlayError = page.locator("#json-lens-overlay");
  await largeOverlayError.waitFor({ state: "attached", timeout: 5000 });
  check(
    (await shadowText(largeOverlayError)).includes("Document is too large"),
    "oversized error explains the limit",
  );
  await clickShadowButton(largeOverlayError, "Restore page");
  await page.close();

  console.log("Popup tool");
  const popup = await context.newPage();
  await popup.goto(`chrome-extension://${extensionId}/index.html`);
  await popup.getByText("Make JSON readable").waitFor({ timeout: 5000 });
  check(true, "popup loaded");
  const emptyActionRows = await popup.evaluate(
    () =>
      new Set(
        [...document.querySelectorAll(".jl-empty-actions > *")].map((element) =>
          Math.round(element.getBoundingClientRect().top),
        ),
      ).size,
  );
  check(emptyActionRows === 1, "empty-state actions fit in one row");
  check(
    (await popup.locator(".jl-grid-background .jl-grid-lines").count()) === 1,
    "empty state has the grid background",
  );
  await popup
    .locator("textarea")
    .fill('{"hello":[1,2],"big":12345678901234567890}');
  await popup.locator(".jl-code").waitFor({ timeout: 5000 });
  check(
    (await popup.locator(".jl-root > .jl-grid-page .jl-grid-lines").count()) === 1,
    "grid background stays behind the loaded document",
  );
  const paneFit = await popup.evaluate(() => {
    const header = document.querySelector(".jl-output-pane .jl-pane-head");
    const footer = document.querySelector(".jl-input-foot");
    return {
      headerOverflow: header ? header.scrollWidth - header.clientWidth : 1,
      footerOverflow: footer ? footer.scrollWidth - footer.clientWidth : 1,
    };
  });
  check(
    paneFit.headerOverflow <= 0,
    "pane actions sit inside the header with room to spare",
  );
  check(
    paneFit.footerOverflow <= 0,
    "input footer text fits on one line",
  );
  const popupText = await popup.locator(".jl-root").textContent();
  check(popupText.includes("hello"), "typed JSON rendered as formatted text");
  check(
    popupText.includes("12345678901234567890"),
    "large number preserved exactly",
  );

  await popup.getByRole("tab", { name: "Raw" }).click();
  check(
    (await popup.locator(".jl-code").textContent()) ===
      '{"hello":[1,2],"big":12345678901234567890}',
    "raw view keeps the original text",
  );
  const rawTokens = await popup.evaluate(() => ({
    keys: document.querySelectorAll(".jl-token-key").length,
    numbers: document.querySelectorAll(".jl-token-number").length,
  }));
  check(
    rawTokens.keys > 0 && rawTokens.numbers > 0,
    "raw view has syntax highlighting",
  );
  await popup.getByRole("tab", { name: "Formatted" }).click();

  console.log("Copy actions");
  await popup.getByRole("button", { name: "Copy current view" }).click();
  check(
    (await readClipboard(popup)).includes('"hello": ['),
    "copy current view",
  );
  console.log("Duplicate keys and stats");
  await popup.locator("textarea").fill('{"a":1,"a":2,"justNull":null}');
  await popup.getByText("1 duplicate key").waitFor({ timeout: 5000 });
  const duplicateText = await popup.locator(".jl-root").textContent();
  check(duplicateText.includes("1 duplicate key"), "duplicate warning shown");
  check(duplicateText.includes("1 null"), "null count is grammatical");
  check(
    (await popup.locator(".jl-code").textContent()).includes('"a": 2'),
    "duplicate entries are retained",
  );

  console.log("File import");
  await popup.locator('input[type="file"]').setInputFiles(samplePath);
  await popup.getByText("Loaded sample.json").waitFor({ timeout: 5000 });
  await popup.waitForFunction(
    () => document.querySelector(".jl-code")?.textContent?.includes('"loaded"'),
    null,
    { timeout: 5000 },
  );
  check(
    (await popup.locator(".jl-source").textContent()) === "sample.json",
    "file import shows the loaded filename",
  );
  check(true, "file import loads a document");

  console.log("Download");
  const downloadPromise = popup.waitForEvent("download");
  await popup.getByRole("button", { name: "Download formatted JSON" }).click();
  const download = await downloadPromise;
  check(
    download.suggestedFilename() === "sample.json",
    "download uses a sensible filename",
  );

  const oversizedPath = join(workDir, "oversized.json");
  await writeFile(oversizedPath, "x".repeat(26 * 1024 * 1024), "utf8");
  await popup.locator('input[type="file"]').setInputFiles(oversizedPath);
  await popup
    .getByText("File is larger than the 25 MB limit")
    .waitFor({ timeout: 5000 });
  check(true, "oversized file is rejected");

  console.log("Formatting options");
  await popup.locator("textarea").fill('{"b":1,"a":{"z":2,"y":[3]}}');
  await popup.waitForFunction(
    () => document.querySelector(".jl-code")?.textContent?.includes('"b"'),
    null,
    { timeout: 5000 },
  );
  await popup.getByRole("button", { name: "Formatting options" }).click();
  await popup.getByRole("checkbox", { name: "Sort keys" }).check();
  await popup.getByRole("tab", { name: "Formatted" }).click();
  await popup.waitForTimeout(100);
  const sorted = await popup.locator(".jl-code").textContent();
  check(sorted.indexOf('"a"') < sorted.indexOf('"b"'), "sort keys applies");
  await popup.getByRole("button", { name: "Formatting options" }).click();
  await popup.getByRole("checkbox", { name: "Minify" }).check();
  await popup.waitForTimeout(100);
  const minified = await popup.locator(".jl-code").textContent();
  check(minified === '{"a":{"y":[3],"z":2},"b":1}', "minify applies");
  await popup.getByRole("checkbox", { name: "Minify" }).uncheck();
  await popup.getByRole("checkbox", { name: "Sort keys" }).uncheck();
  await popup.getByRole("button", { name: "Formatting options" }).click();

  console.log("Themes");
  await popup.getByRole("button", { name: "Light" }).click();
  check(
    (await popup.locator(".jl-root").getAttribute("data-theme")) === "light",
    "light theme applies",
  );
  await popup.getByRole("button", { name: "Dark" }).click();
  check(
    (await popup.locator(".jl-root").getAttribute("data-theme")) === "dark",
    "dark theme applies",
  );
  await popup.getByRole("button", { name: "Auto" }).click();
  check(
    (await popup.locator(".jl-root").getAttribute("data-theme")) === "light",
    "auto theme follows the system",
  );
  check(
    (await popup
      .getByRole("button", { name: "Auto" })
      .getAttribute("aria-pressed")) === "true",
    "active theme option is pressed",
  );
  const resolvedTheme = await popup
    .locator(".jl-root")
    .getAttribute("data-theme");
  const popupLogo = await popup.locator(".jl-logo-img").getAttribute("src");
  check(
    Boolean(
      popupLogo?.includes(
        resolvedTheme === "dark" ? "logo-mark-light.svg" : "logo-mark-dark.svg",
      ),
    ),
    "logo asset follows the resolved theme",
  );

  console.log("Offline use");
  await context.setOffline(true);
  await popup.reload();
  await popup.getByText("Make JSON readable").waitFor({ timeout: 5000 });
  await popup.locator("textarea").fill('{"offline":true}');
  await popup.locator(".jl-code").waitFor({ timeout: 5000 });
  check(
    (await popup.locator(".jl-root").textContent()).includes("offline"),
    "popup works offline",
  );
  await context.setOffline(false);

  console.log("Auto-format setting");
  const plainPage = await context.newPage();
  await popup
    .getByRole("checkbox", { name: "Auto-format JSON pages" })
    .uncheck();
  await plainPage.goto(`${origin}/valid`);
  await plainPage.waitForTimeout(1000);
  check(
    (await plainPage.locator("#json-lens-overlay").count()) === 0,
    "auto-format can be disabled",
  );
  await popup.getByRole("checkbox", { name: "Auto-format JSON pages" }).check();
  await plainPage.reload();
  await plainPage
    .locator("#json-lens-overlay")
    .waitFor({ state: "attached", timeout: 5000 });
  check(true, "auto-format can be re-enabled");
} catch (error) {
  failures += 1;
  console.error(error);
} finally {
  await context.close();
  server.close();
}

if (pageErrors.length > 0) {
  failures += 1;
  console.error(`${pageErrors.length} uncaught page error(s) occurred.`);
}

if (failures > 0) {
  console.error(`\n${failures} E2E check(s) failed.`);
  process.exit(1);
}
console.log("\nAll E2E checks passed.");
