import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const svg = await readFile(
  fileURLToPath(new URL('../public/icons/icon.svg', import.meta.url)),
  'utf8',
);
const browser = await chromium.launch({ channel: 'chromium', headless: true });

try {
  for (const size of [16, 32, 48, 128]) {
    const page = await browser.newPage({
      viewport: { width: size, height: size },
      deviceScaleFactor: 1,
    });
    await page.setContent(
      `<style>
        html, body { margin: 0; width: 100%; height: 100%; overflow: hidden; background: transparent; }
        svg { display: block; width: ${size}px; height: ${size}px; }
      </style>${svg}`,
    );
    await page.screenshot({
      path: fileURLToPath(new URL(`../public/icons/icon${size}.png`, import.meta.url)),
      omitBackground: true,
    });
    await page.close();
  }
} finally {
  await browser.close();
}

console.log('Generated icon16.png, icon32.png, icon48.png, and icon128.png from icon.svg.');
