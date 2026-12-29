/** Checks that hold on every screen: contrast, target size, nothing cut off. They look at what is really drawn. */
import type { Page } from '@playwright/test';

const PAUSE = '*,*::before,*::after{animation-play-state:paused!important;transition:none!important}';

/** Controls smaller than 44 by 44, before any tilt or bounce. */
export const smallTargets = (page: Page) => page.evaluate(() => {
  const bad: string[] = [];
  for (const el of document.querySelectorAll<HTMLElement>('button,a[href],input,select,textarea,summary,[role=button],[role=switch],[role=slider],[role=tab],[role=radio]')) {
    if (!el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || el.closest('.sr,[inert]')) continue;
    const box = el.closest('label') ?? el; const w = Math.max(el.offsetWidth, box.offsetWidth), h = Math.max(el.offsetHeight, box.offsetHeight);
    if (w < 43.5 || h < 43.5) bad.push(`${el.tagName.toLowerCase()}.${el.className} "${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 30)}" ${w}x${h}`);
  }
  return [...new Set(bad)];
});

/** Text or controls that leave the side of the screen, or sit below it with no way to scroll there. */
export const cutOff = (page: Page) => page.evaluate(() => {
  const W = innerWidth, H = innerHeight; const bad: string[] = [];
  if (document.documentElement.scrollWidth > W) bad.push(`the page is ${document.documentElement.scrollWidth} wide`);
  for (const el of document.querySelectorAll<HTMLElement>('.scroll,.stage,.modal,.wrap')) {
    const over = getComputedStyle(el).overflowX;
    if (over !== 'visible' && el.scrollWidth > el.clientWidth + 1 && !el.matches('.stage')) bad.push(`.${el.className} scrolls sideways (${el.scrollWidth} in ${el.clientWidth})`);
  }
  const scrolls = (el: Element, axis: 'X' | 'Y') => {
    for (let p = el.parentElement; p; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p)[`overflow${axis}`])) return true;
    return false;
  };
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const things: { el: Element; r: DOMRect; what: string }[] = [];
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const el = n.parentElement!; const what = n.textContent!.trim();
    if (!what || !el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || el.closest('.sr,svg,script,style,noscript,[aria-hidden=true]') || (el.offsetWidth === 1 && el.offsetHeight === 1)) continue;
    const range = document.createRange(); range.selectNodeContents(n); things.push({ el, r: range.getBoundingClientRect(), what });
  }
  for (const el of document.querySelectorAll('button,a[href],input,select,textarea')) {
    if (el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && !el.closest('.sr')) things.push({ el, r: el.getBoundingClientRect(), what: `<${el.tagName.toLowerCase()}> ${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim()}` });
  }
  for (const { el, r, what } of things) {
    if (!r.width || !r.height) continue;
    const say = `"${what.slice(0, 40)}" (${el.className})`;
    if ((r.left < -3 || r.right > W + 3) && !scrolls(el, 'X')) bad.push(`${say} leaves the side: ${Math.round(r.left)} to ${Math.round(r.right)} of ${W}`);
    if ((r.top < -3 || r.bottom > H + 3) && !scrolls(el, 'Y')) bad.push(`${say} is out of reach: ${Math.round(r.top)} to ${Math.round(r.bottom)} of ${H}`);
  }
  return [...new Set(bad)];
});

/**
 * Contrast of all text on screen against the pixels behind it, so pictures and rays count too.
 * The page is photographed with its text made clear, then each line's own patch is measured.
 * Any colour that fills a tenth of the patch has to pass: 4.5, or 3 for large text (24px, or 18.66px in the heavy display face or bold).
 */
export async function lowContrast(page: Page): Promise<string[]> {
  const bad = new Set<string>();
  for (let part = 0; part < 12; part++) {
    const first = await measure(page);
    if (first.length) {
      await page.waitForTimeout(700); // somebody may have started talking between the list and the photograph
      const again = await measure(page); first.filter((x) => again.includes(x)).forEach((x) => bad.add(x));
    }
    if (!await page.evaluate(scrollOn)) break;
  }
  return [...bad];
}
/** Moves the tallest scrolling part of the screen (or the open dialog) on by most of its height. False at the end. */
function scrollOn(): boolean {
  const root = document.querySelector('[role=dialog]') ?? document.querySelector('main')!;
  const long = [root, ...root.querySelectorAll('*')].filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 4 && e.tagName !== 'TEXTAREA')
    .sort((a, b) => b.clientHeight * b.clientWidth - a.clientHeight * a.clientWidth)[0];
  if (!long) return false;
  const was = long.scrollTop; long.scrollTo({ top: was + long.clientHeight * 0.85, behavior: 'instant' });
  return long.scrollTop > was + 4;
}
async function measure(page: Page): Promise<string[]> {
  // The hosted page forbids style tags. A constructed sheet is allowed.
  const sheet = (css: string) => page.evaluate((c) => {
    const s = new CSSStyleSheet(); s.replaceSync(c);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, s];
  }, css);
  await sheet(`${PAUSE}*{pointer-events:auto!important}`);
  const lines = await page.evaluate(() => {
    const out: { text: string; cls: string; colour: string; stroke: string; alpha: number; need: number; x: number; y: number; w: number; h: number }[] = [];
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const el = n.parentElement!; const text = n.textContent!.trim();
      if (!text || !el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || el.closest('.sr,svg,script,style,noscript') || (el.offsetWidth === 1 && el.offsetHeight === 1)) continue;
      const range = document.createRange(); range.selectNodeContents(n);
      const cs = getComputedStyle(el); const size = parseFloat(cs.fontSize);
      const heavy = Number(cs.fontWeight) >= 700 || cs.fontFamily.includes('Titan');
      let alpha = 1; let [L, T, R, B] = [0, 0, innerWidth, innerHeight]; // what the parents let show
      for (let p: Element | null = el; p; p = p.parentElement) {
        const ps = getComputedStyle(p); alpha *= Number(ps.opacity);
        if (ps.overflowY !== 'visible' || ps.overflowX !== 'visible') { const b = p.getBoundingClientRect(); L = Math.max(L, b.left); T = Math.max(T, b.top); R = Math.min(R, b.right); B = Math.min(B, b.bottom); }
      }
      for (const r of range.getClientRects()) {
        const x = Math.max(L, r.left), y = Math.max(T, r.top), w = Math.min(R, r.right) - x, h = Math.min(B, r.bottom) - y;
        if (w < 3 || h < Math.max(6, r.height * 0.6)) continue; // mostly scrolled away: another part of the page will have it
        const top = document.elementFromPoint(x + w / 2, y + h / 2);
        if (!top || !(top === el || el.contains(top) || top.contains(el))) continue; // behind something
        // A thick outline in another colour is what the letters stand on.
        const stroke = parseFloat(cs.webkitTextStrokeWidth) > 2 ? cs.webkitTextStrokeColor : '';
        out.push({ text: text.slice(0, 40), cls: el.className || el.tagName, colour: cs.color, stroke, alpha, need: size >= 24 || (heavy && size >= 18.66) ? 3 : 4.5, x, y, w, h });
      }
    }
    return out;
  });
  await sheet('*,*::placeholder{color:transparent!important;-webkit-text-stroke-color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;caret-color:transparent!important}');
  const shot = (await page.screenshot({ animations: 'allow', scale: 'css' })).toString('base64');
  await page.evaluate(() => { document.adoptedStyleSheets = document.adoptedStyleSheets.slice(0, -2); });
  const blank = await page.context().newPage(); // no policy there, and nothing of the game's is touched
  try {
    return await blank.evaluate(async ({ shot, lines }) => {
      const img = new Image(); img.src = `data:image/png;base64,${shot}`; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(img, 0, 0);
      const lum = (p: number[]) => { const [r, gr, b] = p.map((v) => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }) as [number, number, number]; return 0.2126 * r + 0.7152 * gr + 0.0722 * b; };
      const bad = new Map<string, string>();
      for (const l of lines) {
        const m = (l.colour.match(/[\d.]+/g) ?? []).map(Number); const a = (m[3] ?? 1) * l.alpha;
        const px = g.getImageData(Math.floor(l.x), Math.floor(l.y), Math.max(1, Math.floor(l.w)), Math.max(1, Math.floor(l.h))).data;
        const counts = new Map<number, number>();
        const edge = (l.stroke.match(/[\d.]+/g) ?? []).map(Number);
        if (edge.length) px.forEach((_, i) => { if (i % 4 < 3) px[i] = edge[i % 4]!; });
        for (let i = 0; i < px.length; i += 4) { const k = (px[i]! << 16) | (px[i + 1]! << 8) | px[i + 2]!; counts.set(k, (counts.get(k) ?? 0) + 1); }
        for (const [k, n] of counts) {
          if (n < px.length / 40) continue;
          const back = [k >> 16, (k >> 8) & 255, k & 255]; const front = back.map((v, i) => m[i]! * a + v * (1 - a));
          const [hi, lo] = [lum(front), lum(back)].sort((p, q) => q - p) as [number, number]; const ratio = (hi + 0.05) / (lo + 0.05);
          if (ratio < l.need - 0.05) { const key = `"${l.text}" (${l.cls}) ${l.colour}${a < 1 ? ` at ${a.toFixed(2)}` : ''} on rgb(${back})`; bad.set(key, `${key}: ${ratio.toFixed(2)}, needs ${l.need}`); }
        }
      }
      return [...bad.values()];
    }, { shot, lines });
  } finally { await blank.close(); }
}
