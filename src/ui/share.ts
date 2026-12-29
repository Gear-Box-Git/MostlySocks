/**
 * Sharing, all of it local. Pictures are drawn on a canvas from the game's own SVG art and leave the
 * device only if the player sends them somewhere.
 */
import { h, render, type ComponentChild } from 'preact';
import { RARITY, rarityOf, type DennisMood, type ItemId, type Rarity, type RunId } from '../core';
import { ITEM } from '../content';
import { game } from '../app/store';
import { Dennis, Glove, ItemArt, Logo, Raccoon, Sock } from '../art';

export type ShareResult = 'shared' | 'copied' | 'downloaded' | 'cancelled' | 'failed';
export type ShareImageOpts =
  | { kind: 'item'; item: ItemId; note?: string; laminated?: boolean }
  | { kind: 'set'; name: string; items: readonly ItemId[] }
  | { kind: 'pair'; run: RunId; boxes: number }
  /** Rarities only, in the order they were opened, so nothing is spoiled. */
  | { kind: 'daily'; date: string; rarities: readonly Rarity[] };

/** What to tell the player afterwards. */
export const SHARE_SAID: Record<ShareResult, string> = {
  shared: 'Sent. Dennis hopes they write back.',
  copied: 'Copied. Paste it wherever you like.',
  downloaded: 'Picture saved with your downloads.',
  cancelled: 'Not sent. That’s fine.',
  failed: 'This browser would not let that happen.',
};

const W = 1200, H = 630;
const INK = '#2a1608', CREAM = '#fff3dc', YELLOW = '#ffdd1f';

const touch = () => matchMedia('(pointer: coarse)').matches;
const cancelled = (e: unknown) => e instanceof DOMException && e.name === 'AbortError';

export async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* older browsers, or a file opened from disk */ }
  const before = document.activeElement as HTMLElement | null;
  const box = document.createElement('textarea');
  box.value = text; box.readOnly = true; box.style.cssText = 'position:fixed;top:0;opacity:0';
  document.body.append(box); box.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* reported below */ }
  box.remove(); before?.focus();
  return ok;
}
/** Phones get their share sheet, everything else gets the clipboard. */
export async function shareText(text: string): Promise<ShareResult> {
  if (touch() && typeof navigator.share === 'function') {
    try { await navigator.share({ text }); return 'shared'; } catch (e) { if (cancelled(e)) return 'cancelled'; }
  }
  return (await copyText(text)) ? 'copied' : 'failed';
}
export function saveFile(blob: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30_000);
}

// ---------------------------------------------------------------- drawing
type Ctx = CanvasRenderingContext2D;

/** Outside the page there is no stylesheet, so eyelids have to be told to stay open. */
const STILL = '.a-blink{opacity:0}';
/** Nor is there a font: items with lettering need the page's own copy put inside the picture. */
function fontRule(): string {
  for (const sheet of document.styleSheets) {
    try { for (const r of sheet.cssRules) if (r instanceof CSSFontFaceRule && r.style.getPropertyValue('font-family').includes('Titan One')) return r.cssText; } catch { /* not ours to read */ }
  }
  return '';
}
async function picture(node: ComponentChild, w: number, hgt: number): Promise<HTMLImageElement> {
  const host = document.createElement('div');
  render(node, host);
  const svg = host.querySelector('svg')!;
  svg.setAttribute('width', String(w)); svg.setAttribute('height', String(hgt));
  const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  style.textContent = STILL + (svg.querySelector('text') ? fontRule() : ''); svg.prepend(style);
  const text = new XMLSerializer().serializeToString(svg);
  render(null, host);
  const img = new Image(w, hgt);
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`;
  await img.decode();
  return img;
}
async function art(c: Ctx, node: ComponentChild, cx: number, cy: number, w: number, ratio = 1, turn = 0) {
  const hgt = w * ratio;
  const img = await picture(node, w, hgt);
  c.save(); c.translate(cx, cy); c.rotate((turn * Math.PI) / 180);
  c.drawImage(img, -w / 2, -hgt / 2, w, hgt); c.restore();
}
function rays(c: Ctx, cx: number, cy: number, a: string, b: string, n = 20) {
  c.fillStyle = a; c.fillRect(0, 0, W, H); c.fillStyle = b;
  for (let i = 0; i < n; i++) {
    const from = (i / n) * Math.PI * 2, to = from + Math.PI / n;
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + 1600 * Math.cos(from), cy + 1600 * Math.sin(from)); c.lineTo(cx + 1600 * Math.cos(to), cy + 1600 * Math.sin(to)); c.fill();
  }
}
const disc = (c: Ctx, x: number, y: number, r: number, fill: string) => { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
const card = (c: Ctx, x: number, y: number, w: number, hgt: number, r: number, fill: string) => { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, hgt, r); c.fill(); };

/** One centred line of Titan One, shrunk until it fits. Returns the width used. */
function words(c: Ctx, text: string, x: number, y: number, size: number, fill: string, max = W - 80, edge?: string): number {
  c.textAlign = 'center'; c.textBaseline = 'middle';
  let s = size;
  do { c.font = `${s}px "Titan One"`; } while (c.measureText(text).width > max && (s -= 2) > 14);
  if (edge) { c.strokeStyle = edge; c.lineWidth = s * 0.2; c.lineJoin = 'round'; c.strokeText(text, x, y); }
  c.fillStyle = fill; c.fillText(text, x, y);
  return c.measureText(text).width;
}
function label(c: Ctx, text: string, x: number, y: number, size: number, tilt: number, back = CREAM, ink = INK) {
  c.save(); c.translate(x, y); c.rotate((tilt * Math.PI) / 180);
  c.font = `${size}px "Titan One"`;
  const w = Math.min(c.measureText(text).width, 940);
  card(c, -w / 2 - size * 0.6, -size * 0.85, w + size * 1.2, size * 1.7, 12, back);
  words(c, text, 0, 2, size, ink, 940); c.restore();
}

const DRAW: { [K in ShareImageOpts['kind']]: (c: Ctx, o: Extract<ShareImageOpts, { kind: K }>) => Promise<void> } = {
  async item(c, o) {
    const def = ITEM[o.item], r = RARITY[rarityOf(o.item)];
    rays(c, W / 2, 330, '#7a4be0', '#8b5cf0');
    disc(c, W / 2, 320, 212, YELLOW);
    words(c, r.name.toUpperCase(), W / 2, 62, 74, YELLOW, 1000, INK);
    await art(c, h(ItemArt, { id: o.item, laminated: o.laminated }), W / 2, 312, 370);
    label(c, def?.name ?? 'A mystery', W / 2, 508, 50, -2);
    label(c, o.note ?? 'Found in a talking box', W / 2, 588, 26, 0, INK, CREAM);
    await art(c, h(Dennis, { mood: (r.id === 'sock' ? 'meh' : 'wow') as DennisMood, open: true, stickers: game.value.stickers }), 1050, 350, 270, 242 / 310);
    await art(c, h(Logo, { colour: CREAM }), 134, 330, 220, 0.53, -4);
  },
  async set(c, o) {
    rays(c, W / 2, 300, '#ff9ec6', '#ffb4d2');
    words(c, 'A full set', W / 2, 52, 40, INK);
    words(c, o.name, W / 2, 112, 66, INK, 1100);
    const n = o.items.length, cols = n <= 6 ? n : Math.ceil(n / 2), rows = Math.ceil(n / cols);
    const w = Math.min(1100 / cols - 16, rows > 1 ? 170 : 300), hgt = w * 1.12;
    for (const [i, id] of o.items.entries()) {
      const row = Math.floor(i / cols), inRow = Math.min(cols, n - row * cols);
      const x = W / 2 + ((i % cols) - (inRow - 1) / 2) * (w + 16), y = (rows > 1 ? 262 : 340) + row * (hgt + 16);
      c.save(); c.beginPath(); c.roundRect(x - w / 2, y - hgt / 2, w, hgt, 14); c.clip();
      c.fillStyle = CREAM; c.fillRect(x - w / 2, y - hgt / 2, w, hgt);
      c.fillStyle = RARITY[rarityOf(id)].colour; c.fillRect(x - w / 2, y + hgt / 2 - 16, w, 16); c.restore();
      await art(c, h(ItemArt, { id }), x, y - 8, w * 0.82);
    }
    label(c, 'Mostly Socks', W / 2, 588, 32, -1, YELLOW);
  },
  async pair(c, o) {
    const gloves = o.run === 'gloves', Art = gloves ? Glove : Sock;
    const look = { base: '#18b7e8', accent: CREAM, pattern: 'stripes' as const };
    rays(c, W / 2, 310, '#ff4f9a', '#ff79b1');
    disc(c, W / 2, 316, 198, CREAM);
    words(c, gloves ? 'A MATCHING PAIR OF GLOVES' : 'A MATCHING PAIR', W / 2, 66, 82, YELLOW, 1080, INK);
    await art(c, h(Art, { ...look, mirrored: true }), W / 2 - 84, 316, 190);
    await art(c, h(Art, look), W / 2 + 84, 316, 190);
    await art(c, h(Dennis, { mood: 'happy', open: true, stickers: game.value.stickers }), 1010, 400, 300, 242 / 310);
    await art(c, h(Raccoon, { mood: 'shock' }), 170, 400, 190, 1.36);
    words(c, 'You did it. Was it worth it?', W / 2, 548, 38, INK);
    label(c, `${o.boxes.toLocaleString('en-AU')} boxes opened`, W / 2, 597, 24, 0, INK, CREAM);
  },
  async daily(c, o) {
    rays(c, W / 2, 480, YELLOW, '#ffc400');
    c.fillStyle = '#7a4520'; c.beginPath(); c.moveTo(0, 520); c.quadraticCurveTo(W / 2, 470, W, 520); c.lineTo(W, H); c.lineTo(0, H); c.fill();
    words(c, 'Daily Dennis', W / 2, 66, 78, INK);
    words(c, o.date, W / 2, 128, 34, INK);
    for (const [i, id] of o.rarities.entries()) {
      const r = RARITY[id], x = W / 2 + (i - (o.rarities.length - 1) / 2) * 190;
      card(c, x - 80, 172, 160, 190, 16, CREAM);
      c.save(); c.beginPath(); c.roundRect(x - 80, 172, 160, 190, 16); c.clip(); c.fillStyle = r.colour; c.fillRect(x - 80, 310, 160, 52); c.restore();
      words(c, r.symbol, x, 244, 96, id === 'mum' ? '#d99a12' : r.colour, 150);
      words(c, r.name, x, 338, 22, id === 'slaps' || id === 'ohno' ? '#ffffff' : INK, 146);
    }
    await art(c, h(Dennis, { mood: 'happy', open: true, stickers: game.value.stickers }), W / 2, 462, 270, 242 / 310);
    label(c, 'Five of the same ten boxes', W / 2, 592, 28, 0, INK, CREAM);
  },
};

const NAMES: Record<ShareImageOpts['kind'], string> = { item: 'find', set: 'set', pair: 'matching-pair', daily: 'daily-dennis' };

/** The picture itself: 1200 by 630. */
export async function drawImage(opts: ShareImageOpts): Promise<Blob> {
  await Promise.all([document.fonts.load('80px "Titan One"'), document.fonts.ready]);
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const c = canvas.getContext('2d')!;
  await (DRAW[opts.kind] as (c: Ctx, o: ShareImageOpts) => Promise<void>)(c, opts);
  return new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error('no picture'))), 'image/png'));
}
/** Makes the picture, then offers the phone's share sheet or saves it. Never throws. */
export async function shareImage(opts: ShareImageOpts): Promise<ShareResult> {
  try {
    const blob = await drawImage(opts);
    const name = `mostly-socks-${NAMES[opts.kind]}.png`;
    const file = new File([blob], name, { type: 'image/png' });
    if (touch() && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file] }); return 'shared'; } catch (e) { if (cancelled(e)) return 'cancelled'; }
    }
    saveFile(blob, name);
    return 'downloaded';
  } catch { return 'failed'; }
}
