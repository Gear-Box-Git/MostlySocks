// Draws public/icon.svg, the PNG icons and the sharing picture from the game's own art.
// Run by hand when the art changes: node scripts/render-icons.mjs
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { createServer } from 'vite';

const root = new URL('..', import.meta.url).pathname;
const server = await createServer({ root, cacheDir: `${tmpdir()}/mostlysocks-art`, server: { port: 5287, hmr: false }, logLevel: 'error' });
await server.listen();
const url = `${server.resolvedUrls.local[0]}src/art/export.html`;
const browser = await chromium.launch();
try {
  await mkdir(`${root}public`, { recursive: true });
  const shot = async (what, width, height, file) => {
    const page = await browser.newPage({ viewport: { width, height } });
    page.on('pageerror', (e) => { throw e; });
    await page.goto(`${url}?p=${what}`);
    await page.waitForSelector('#app svg');
    await page.evaluate(() => document.fonts.ready);
    if (file.endsWith('.svg')) {
      const svg = await page.evaluate(() => {
        const s = document.querySelector('#app svg').cloneNode(true);
        s.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        s.removeAttribute('class');
        s.querySelectorAll('.a-blink').forEach((n) => n.remove());
        s.querySelectorAll('[style]').forEach((n) => { // CSS transforms become attributes, for plain SVG viewers
          const t = /translate\(([-\d.]+)px(?:, ([-\d.]+)px)?\)/.exec(n.style.transform);
          if (t) n.setAttribute('transform', `translate(${t[1]} ${t[2] ?? 0})`);
          n.removeAttribute('style');
        });
        s.querySelectorAll('[class]').forEach((n) => n.removeAttribute('class'));
        return new XMLSerializer().serializeToString(s);
      });
      await writeFile(`${root}public/${file}`, `${svg}\n`);
    } else await page.screenshot({ path: `${root}public/${file}` });
    await page.close();
    console.log(`public/${file}`);
  };
  await shot('icon', 512, 512, 'icon.svg');
  await shot('icon', 512, 512, 'icon-512.png');
  await shot('icon', 192, 192, 'icon-192.png');
  await shot('icon', 180, 180, 'icon-180.png');
  await shot('social', 1200, 630, 'social.png');
} finally {
  await browser.close();
  await server.close();
}
