// Builds the Windows app from the finished one-file download. Run after `npm run build`. Needs Go; works on any system.
//   release-windows/Mostly Socks.exe                    the game in a window of its own
//   release-windows/mostly-socks-<version>-windows.zip  the same file with README.txt, NOTICES.txt and LICENSE.txt
// Usage: node scripts/build-windows.mjs
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { zip } from './zip.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const app = join(root, 'desktop'); const out = join(root, 'release-windows');
const { version } = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
const EXE = 'Mostly Socks.exe';
const go = (args, env = {}) => execFileSync('go', args, { cwd: app, stdio: ['ignore', 'pipe', 'inherit'], encoding: 'utf8', env: { ...process.env, ...env } });

await rm(out, { recursive: true, force: true }); await mkdir(out);
await copyFile(join(root, 'release', `mostly-socks-${version}.html`), join(app, 'game.html'));
go(['run', 'github.com/tc-hib/go-winres@v0.3.3', 'simply', '--arch', 'amd64', '--manifest', 'gui', '--icon', '../public/icon-512.png',
  '--product-name', 'Mostly Socks', '--file-description', 'Mostly Socks', '--original-filename', EXE,
  '--product-version', version, '--file-version', version, '--copyright', '(c) 2026. All rights reserved.']);
go(['build', '-trimpath', '-buildvcs=false', '-ldflags', '-s -w -H windowsgui', '-o', join(out, EXE), '.'], { GOOS: 'windows', GOARCH: 'amd64', CGO_ENABLED: '0' });

// The licences of what is linked in, from the very modules that were used.
const licence = async (module, file) => (await readFile(join(go(['list', '-m', '-f', '{{.Dir}}', module]).trim(), file), 'utf8')).trim();
const parts = [
  ['go-webview2', await licence('github.com/jchv/go-webview2', 'LICENSE')],
  ['Microsoft WebView2 SDK loader', await licence('github.com/jchv/go-webview2', 'webviewloader/sdk/LICENSE.txt')],
  ['go-winloader', await licence('github.com/jchv/go-winloader', 'LICENSE.md')],
  ['Go and golang.org/x/sys', (await readFile(join(go(['env', 'GOROOT']).trim(), 'LICENSE'), 'utf8')).trim()],
];
const notices = `${(await readFile(join(root, 'NOTICES.md'), 'utf8')).trimEnd()}\n\n# Also in the Windows app\n\n${parts.map(([n, t]) => `## ${n}\n\n${t}\n`).join('\n')}`;

const readme = `MOSTLY SOCKS ${version} for Windows 10 and 11 (64-bit)

Right-click the zip, choose Extract All, then double-click "${EXE}".
It needs no internet, no installing and no account.

The app is not signed with a paid certificate, so Windows may say "Windows
protected your PC". If you got this from the owner, choose More info, then
Run anyway.

Your game is saved in %LocalAppData%\\Mostly Socks. The save stays when you move
or replace the app. To remove the game completely, delete that folder too.
To bring a game over from a browser, copy a save code from Settings there and
paste it in here.

If your Windows has no WebView2, the game opens in your web browser instead.
NOTICES.txt lists the fonts and code by other people, with their licences.

No real money. No ads. No accounts. Mostly socks.
`.replace(/\n/g, '\r\n'); // Notepad

const exe = await readFile(join(out, EXE));
const archive = zip([[EXE, exe], ['README.txt', readme], ['NOTICES.txt', notices], ['LICENSE.txt', await readFile(join(root, 'LICENSE'), 'utf8')]]);
await writeFile(join(out, `mostly-socks-${version}-windows.zip`), archive);
for (const [n, d] of [[EXE, exe], ['zip', archive]]) console.log(`${createHash('sha256').update(d).digest('hex')}  ${n}, ${(d.length / 1048576).toFixed(1)} MB`);
