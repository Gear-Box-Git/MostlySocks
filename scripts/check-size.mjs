// Fails if the build has grown past its budget (gzip, what a phone downloads). Usage: node scripts/check-size.mjs [dist]
import { readdir, readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';

const dist = process.argv[2] ?? 'dist';
// Fonts are inside the CSS and hardly compress. Raise a number on purpose, in a commit that says why.
const BUDGET = { js: 260, css: 210, total: 520 };
const size = { js: 0, css: 0, total: 0 };
for (const f of await readdir(dist, { recursive: true, withFileTypes: true })) {
  if (!f.isFile() || f.name === 'social.png' || f.name.startsWith('icon-')) continue; // not needed to play
  const kb = gzipSync(await readFile(`${f.parentPath}/${f.name}`)).length / 1024;
  const ext = f.name.split('.').pop();
  if (ext in size) size[ext] += kb;
  size.total += kb;
}
let over = false;
for (const [k, max] of Object.entries(BUDGET)) {
  const bad = size[k] > max; over ||= bad;
  console.log(`${bad ? 'TOO BIG' : 'ok     '} ${k.padEnd(5)} ${size[k].toFixed(1)} kB of ${max} kB`);
}
process.exit(over ? 1 : 0);
