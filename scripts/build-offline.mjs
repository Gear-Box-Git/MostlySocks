// Finishes a build. Run after `vite build` (npm run build does both).
//   1. release/mostly-socks-<version>.html  the whole game in one file; works from file:// with no network
//      release/mostly-socks-<version>.zip   the same file with README.txt, NOTICES.txt, LICENSE.txt and SHA256SUMS
//      release/SHA256SUMS                   for the two files above
//   2. dist/ becomes the hosted build: security policy, manifest link, sharing tags, NOTICES.txt, and the service worker's file list
// The same source gives the same bytes every time. Usage: node scripts/build-offline.mjs [dist] [release]
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32, deflateRawSync } from 'node:zlib';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = resolve(root, process.argv[2] ?? 'dist');
const release = resolve(root, process.argv[3] ?? 'release');
const HOME = 'https://gear-box-git.github.io/mostlysocks/';

const text = (p) => readFile(p, 'utf8');
const sha = (data, as = 'hex') => createHash('sha256').update(data).digest(as);
const { version } = JSON.parse(await text(join(root, 'package.json')));
const notices = await text(join(root, 'NOTICES.md'));
const fail = (why) => { console.error(`build-offline: ${why}`); process.exit(1); };
/** Replace exactly one match. A function replacement, so `$&` in minified code stays as it is. */
function swap(html, find, make) {
  const found = html.match(new RegExp(find.source, `${find.flags.replace('g', '')}g`)) ?? [];
  if (found.length !== 1) fail(`expected one ${find} in index.html, found ${found.length}`);
  return html.replace(find, (...m) => make(...m));
}

const page = await text(join(dist, 'index.html')).catch(() => fail(`no index.html in ${dist}. Run vite build first.`));
if (page.includes('Content-Security-Policy')) fail('dist is already finished. Run vite build again first.');

// ---------------------------------------------------------------- 1. the one-file download
const SCRIPT = /<script type="module"[^>]*\bsrc="\.\/([^"]+)"[^>]*><\/script>/;
const STYLE = /<link rel="stylesheet"[^>]*\bhref="\.\/([^"]+)"[^>]*>/;
// Inside a script element only these can end it or change how it is read. Both forms mean the same to JavaScript in strings.
const js = (await text(join(dist, SCRIPT.exec(page)?.[1] ?? fail('no script')))).trim()
  .replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '\\x3C!--');
const css = (await text(join(dist, STYLE.exec(page)?.[1] ?? fail('no stylesheet')))).trim();
if (/<\/style/i.test(css)) fail('the stylesheet contains </style');
const outside = css.match(/url\((?!["']?(data:|#))[^)]*\)/);
if (outside) fail(`the stylesheet loads another file: ${outside[0].slice(0, 80)}`);
if (/\bimport\s*\(|\bimport\.meta\b/.test(js)) fail('the script loads another file or uses import.meta');
const dataUri = async (file, type) => `data:${type};base64,${(await readFile(join(dist, file))).toString('base64')}`;
const hash = (s) => `'sha256-${sha(s, 'base64')}'`;

const offlinePolicy = [
  "default-src 'none'", `script-src ${hash(js)}`, `style-src ${hash(css)}`, 'img-src data: blob:', 'font-src data:', 'media-src data: blob:',
  'connect-src data: blob:', "base-uri 'none'", "form-action 'none'",
].join('; ');
const policyTag = (p) => `<meta http-equiv="Content-Security-Policy" content="${p}">`;
let one = swap(page, SCRIPT, () => `<script type="module">${js}</script>`);
one = swap(one, STYLE, () => `<style>${css}</style>`);
one = swap(one, /<link rel="icon"[^>]*>/, () => '\0ICON');
one = swap(one, /<link rel="apple-touch-icon"[^>]*>\n?/, () => '');
one = swap(one, /<meta charset="utf-8">/, (m) => `${m}\n${policyTag(offlinePolicy)}`);
const icon = await dataUri('icon.svg', 'image/svg+xml');
one = swap(one, /\0ICON/, () => `<link rel="icon" href="${icon}" type="image/svg+xml">`);
one = `${one.trimEnd()}\n<!--\nMostly Socks ${version}. Play it here: ${HOME}\n\n${notices.replace(/--(!?)>/g, '- -$1>').trim()}\n-->\n`;

const readme = `MOSTLY SOCKS ${version}

Open mostly-socks-${version}.html in a web browser. A double click will do.
That is the whole game. It needs no internet, no installing and no account.

Your game is saved in that browser, for that copy of the file. If you move the
file, use another browser or clear your browsing data, the save does not follow.
Copy a save code from Settings first, and paste it in on the other side.

If the browser says it cannot save, play in a normal window, not a private one.

Play it online: ${HOME}
NOTICES.txt lists the fonts and code by other people, with their licences.
SHA256SUMS lets you check that the files arrived whole.

No real money. No ads. No accounts. Mostly socks.
`.replace(/\n/g, '\r\n'); // Notepad

/** A small zip writer: fixed dates and order, so the bytes only change when the contents do. */
function zip(files) {
  const parts = []; const directory = []; let at = 0;
  const DATE = 0x21; // 1 January 1980
  for (const [name, content] of files) {
    const raw = Buffer.from(content); const packed = deflateRawSync(raw, { level: 9 }); const n = Buffer.from(name);
    const common = Buffer.alloc(26);
    common.writeUInt16LE(20, 0); common.writeUInt16LE(0x800, 2); common.writeUInt16LE(8, 4); common.writeUInt16LE(0, 6); common.writeUInt16LE(DATE, 8);
    common.writeUInt32LE(crc32(raw), 10); common.writeUInt32LE(packed.length, 14); common.writeUInt32LE(raw.length, 18); common.writeUInt16LE(n.length, 22);
    parts.push(Buffer.from('PK\x03\x04', 'latin1'), common, n, packed);
    const tail = Buffer.alloc(14); // comment length, disk, attributes, then where the file starts
    tail.writeUInt32LE((0o100644 << 16) >>> 0, 6); tail.writeUInt32LE(at, 10);
    directory.push(Buffer.from('PK\x01\x02\x14\x03', 'latin1'), common, tail, n);
    at += 30 + n.length + packed.length;
  }
  const dir = Buffer.concat(directory); const end = Buffer.alloc(18);
  end.writeUInt16LE(files.length, 4); end.writeUInt16LE(files.length, 6); end.writeUInt32LE(dir.length, 8); end.writeUInt32LE(at, 12);
  return Buffer.concat([...parts, dir, Buffer.from('PK\x05\x06', 'latin1'), end]);
}
const sums = (files) => files.map(([name, data]) => `${sha(data)}  ${name}\n`).join('');

const name = `mostly-socks-${version}`;
const inside = [
  [`${name}.html`, one], ['README.txt', readme], ['NOTICES.txt', notices], ['LICENSE.txt', await text(join(root, 'LICENSE'))],
];
const archive = zip([...inside, ['SHA256SUMS', sums(inside)]]);
await mkdir(release, { recursive: true });
for (const f of await readdir(release)) if (/^(mostly-socks-.*\.(html|zip)|SHA256SUMS)$/.test(f)) await rm(join(release, f));
await writeFile(join(release, `${name}.html`), one);
await writeFile(join(release, `${name}.zip`), archive);
await writeFile(join(release, 'SHA256SUMS'), sums([[`${name}.html`, one], [`${name}.zip`, archive]]));

// ---------------------------------------------------------------- 2. the hosted build
// No server headers on GitHub Pages, so the policy is a meta tag. Styles set from code are allowed; style text in markup is not.
const hostedPolicy = [
  "default-src 'none'", "script-src 'self'", "style-src 'self'", "img-src 'self' data: blob:", "font-src 'self' data:", 'media-src data: blob:',
  "connect-src 'self' data: blob:", "manifest-src 'self'", "worker-src 'self'", "base-uri 'none'", "form-action 'none'",
].join('; ');
const og = [['og:type', 'website'], ['og:title', 'Mostly Socks'], ['og:description', 'Find the one right sock. It is nearly always a left one.'],
  ['og:url', HOME], ['og:image', `${HOME}social.png`], ['og:image:width', '1200'], ['og:image:height', '630']];
let hosted = swap(page, /<meta charset="utf-8">/, (m) => `${m}\n${policyTag(hostedPolicy)}`);
hosted = swap(hosted, /<link rel="icon"/, (m) => `<link rel="manifest" href="./manifest.webmanifest">\n${m}`);
if (!page.includes('og:title')) {
  hosted = swap(hosted, /<\/head>/, (m) => `${og.map(([p, c]) => `<meta property="${p}" content="${c}">`).join('\n')}\n<meta name="twitter:card" content="summary_large_image">\n${m}`);
}
await writeFile(join(dist, 'index.html'), hosted);
await writeFile(join(dist, 'NOTICES.txt'), notices);

const all = (await readdir(dist, { recursive: true, withFileTypes: true })).filter((f) => f.isFile())
  .map((f) => join(f.parentPath, f.name).slice(dist.length + 1).replaceAll('\\', '/')).sort();
const skip = new Set(['sw.js', 'social.png']);
const list = {};
for (const f of all) if (!skip.has(f)) list[f === 'index.html' ? './' : `./${f}`] = sha(await readFile(join(dist, f)));
const id = `${version}-${sha(JSON.stringify(list)).slice(0, 12)}`;
let sw = await text(join(dist, 'sw.js'));
sw = swap(sw, /const VERSION = 'dev';/, () => `const VERSION = ${JSON.stringify(id)};`);
sw = swap(sw, /const FILES = \{\};/, () => `const FILES = ${JSON.stringify(list, null, 2)};`);
await writeFile(join(dist, 'sw.js'), sw);

const kb = (n) => `${Math.round(n / 1024)} kB`;
console.log(`release/${name}.html ${kb(Buffer.byteLength(one))}, .zip ${kb(archive.length)}. Hosted build ${id}, ${Object.keys(list).length} files kept offline.`);
