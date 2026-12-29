// Checks the files in release/: names, sums, what is in the zip, and that the page asks for nothing from anywhere else.
// With --tag v1.2.3 the tag must match package.json, and --notes FILE writes that version's part of CHANGELOG.md.
// Usage: node scripts/check-release.mjs [--dir release] [--tag v1.2.3] [--notes notes.md]
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { inflateRawSync } from 'node:zlib';

const { values: opt } = parseArgs({ options: { dir: { type: 'string', default: 'release' }, tag: { type: 'string' }, notes: { type: 'string' } } });
const problems = [];
const check = (ok, why) => { if (!ok) problems.push(why); };
const sha = (d) => createHash('sha256').update(d).digest('hex');
const root = new URL('..', import.meta.url);
const { version } = JSON.parse(await readFile(new URL('package.json', root), 'utf8'));
const name = `mostly-socks-${version}`;

if (opt.tag) check(opt.tag === `v${version}`, `the tag is ${opt.tag} but package.json says ${version}`);
const files = (await readdir(opt.dir)).sort();
check(files.join() === ['SHA256SUMS', `${name}.html`, `${name}.zip`].join(), `release holds ${files.join(', ')}`);

const matches = (sums, get) => {
  const lines = sums.trim().split('\n').map((l) => l.split('  '));
  for (const [want, file] of lines) { const data = get(file); check(data && sha(data) === want, `${file} does not match SHA256SUMS`); }
  return lines.length;
};
const html = await readFile(`${opt.dir}/${name}.html`);
const zip = await readFile(`${opt.dir}/${name}.zip`);
check(matches(await readFile(`${opt.dir}/SHA256SUMS`, 'utf8'), (f) => ({ [`${name}.html`]: html, [`${name}.zip`]: zip })[f]) === 2, 'SHA256SUMS does not list two files');

const inside = {};
for (let at = 0; zip.readUInt32LE(at) === 0x04034b50;) {
  const packed = zip.readUInt32LE(at + 18); const n = zip.readUInt16LE(at + 26); const from = at + 30 + n + zip.readUInt16LE(at + 28);
  inside[zip.toString('utf8', at + 30, at + 30 + n)] = inflateRawSync(zip.subarray(from, from + packed)); at = from + packed;
}
check(Object.keys(inside).join() === [`${name}.html`, 'README.txt', 'NOTICES.txt', 'LICENSE.txt', 'SHA256SUMS'].join(), `the zip holds ${Object.keys(inside).join(', ')}`);
check(inside.SHA256SUMS && matches(inside.SHA256SUMS.toString(), (f) => inside[f]) === 4, 'the sums inside the zip are wrong');
check(inside[`${name}.html`]?.equals(html), 'the page in the zip is not the page beside it');
check(inside['NOTICES.txt']?.includes('SIL OPEN FONT LICENSE'), 'the font licence is missing');

const page = html.toString().replace(/<!--[\s\S]*?-->/g, '');
check(/<meta http-equiv="Content-Security-Policy" content="default-src 'none'/.test(page), 'the page has no security policy');
const body = page.replace(/<script type="module">[\s\S]*?<\/script>/, '').replace(/<style>[\s\S]*?<\/style>/, '');
const loads = body.match(/\b(?:src|href)="(?!data:)[^"]*"/g);
check(!loads, `the page loads ${loads?.join(', ')}`);
const HOSTS = /^https?:\/\/(www\.w3\.org|gear-box-git\.github\.io|github\.com\/gear-box-git\/mostlysocks|preactjs\.com|localhost)\b/i;
const links = [...new Set(page.match(/https?:\/\/[a-z0-9.-]+\.[a-z]+[^\s"'`)\\]*/gi) ?? [])].filter((u) => !HOSTS.test(u));
check(!links.length, `the page mentions ${links.join(', ')}`);

if (opt.notes) {
  const log = await readFile(new URL('CHANGELOG.md', root), 'utf8');
  const part = log.split(/^## /m).slice(1).find((p) => p.startsWith(`${version} `) || p.startsWith(`${version}\n`) || p.startsWith(`[${version}]`));
  const text = part?.split('\n').slice(1).join('\n').trim();
  check(text, `CHANGELOG.md has nothing under "## ${version}"`);
  if (text) {
    await writeFile(opt.notes, `${text}\n\n### Which file?\n\n\`${name}.html\` is the whole game: open it in a browser, no internet needed. The zip is the same file with a readme and the licences. \`SHA256SUMS\` has the checksums.\n`);
  }
}
for (const p of problems) console.error(`check-release: ${p}`);
if (!problems.length) console.log(`release ${version} is in order (${Math.round(html.length / 1024)} kB page)`);
process.exit(problems.length ? 1 : 0);
