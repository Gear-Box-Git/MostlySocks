// Plays the Windows app on a real Windows: unzips it, opens it, plays on by the green button, closes it, opens it again and looks for the save.
// Usage, on Windows: node scripts/try-windows.mjs [folder with the zip] [folder for pictures]
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { chromium } from '@playwright/test';

const from = resolve(process.argv[2] ?? 'release-windows'); const shots = resolve(process.argv[3] ?? 'windows-shots');
const PORT = 9333; const KEY = 'mostlysocks.save';
// Windows' own PowerShell, without the module path a newer one passes on: it cannot use those modules. Any error stops the test.
const { PSModulePath: _, ...plain } = process.env;
const ps = (script) => execFileSync('powershell', ['-NoProfile', '-Command', `$ErrorActionPreference = 'Stop'; ${script}`], { encoding: 'utf8', env: plain }).trim();
mkdirSync(shots, { recursive: true });
const dir = mkdtempSync(join(tmpdir(), 'socks '));
const zip = join(from, readdirSync(from).find((f) => f.endsWith('-windows.zip')) ?? 'missing.zip');
ps(`Expand-Archive -LiteralPath '${zip}' -DestinationPath '${dir}'`);
// A new profile folder with a space and an accent, as a person's name can have.
const local = mkdtempSync(join(tmpdir(), 'Zoë B '));

/** The whole screen, as a person at the computer would see it. A small copy goes in the log. */
function picture(name) {
  console.log(`picture ${name} ${ps(`Add-Type -AssemblyName System.Windows.Forms,System.Drawing; $s=[Windows.Forms.Screen]::PrimaryScreen.Bounds; $b=New-Object Drawing.Bitmap $s.Width,$s.Height;
    [Drawing.Graphics]::FromImage($b).CopyFromScreen(0,0,0,0,$b.Size); $b.Save('${join(shots, `${name}.png`)}');
    $m=New-Object IO.MemoryStream; (New-Object Drawing.Bitmap $b,([int]($s.Width*0.7)),([int]($s.Height*0.7))).Save($m,[Drawing.Imaging.ImageFormat]::Jpeg); [Convert]::ToBase64String($m.ToArray())`)}`);
}

// Lets the test look inside. Windows ignores the environment variable for this when the test runs as administrator, so it is a policy, for this app's name only.
const POLICY = 'HKLM:\\Software\\Policies\\Microsoft\\Edge\\WebView2\\AdditionalBrowserArguments';
ps(`New-Item -Force -Path '${POLICY}' | Out-Null; Set-ItemProperty -Path '${POLICY}' -Name 'Mostly Socks.exe' -Value '--remote-debugging-port=${PORT}'`);

const problems = [];
async function open() {
  const app = spawn(join(dir, 'Mostly Socks.exe'), { stdio: 'ignore',
    env: { ...process.env, LOCALAPPDATA: local } });
  let ended = false; const end = new Promise((ok) => { app.on('exit', (code) => { ended = true; ok(code); }); });
  let browser;
  for (let i = 0; !browser && i < 60; i++) {
    assert(!ended, 'the app closed by itself');
    browser = await chromium.connectOverCDP(`http://127.0.0.1:${PORT}`).catch(() => wait(500));
  }
  if (!browser) {
    picture('failed');
    console.log(ps(`Get-Process | Where-Object MainWindowTitle | Format-List Id,ProcessName,MainWindowTitle,Responding;
      Get-CimInstance Win32_Process | Where-Object { $_.ProcessId -eq ${app.pid} -or $_.Name -like '*webview*' } | ForEach-Object { "$($_.ProcessId) < $($_.ParentProcessId) $($_.CommandLine)" };
      Get-ChildItem -Recurse -Depth 2 -LiteralPath '${local}' | ForEach-Object FullName;
      Get-NetTCPConnection -State Listen | Where-Object LocalPort -eq ${PORT} | Format-List LocalAddress,OwningProcess`));
    assert.fail('no game appeared within 30 seconds');
  }
  const page = browser.contexts()[0].pages()[0];
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(String(e)));
  page.on('request', (r) => { if (!/^(file|data|blob):/.test(r.url())) problems.push(`asked for ${r.url()}`); });
  await page.locator('.btn-lime').first().waitFor();
  return { app, page, end, close: async () => {
    ps(`$p = Get-Process -Id ${app.pid}; if (-not $p.CloseMainWindow()) { throw 'no window to close' }`); // the X in the corner
    assert.equal(await Promise.race([end, wait(15_000, 'still open')]), 0, 'the app did not close properly');
    await browser.close().catch(() => {}); await wait(2000);
  } };
}
const save = (page) => page.evaluate((k) => localStorage.getItem(k), KEY);

let game = await open();
assert.equal(ps(`(Get-Process -Id ${game.app.pid}).MainWindowTitle`), 'Mostly Socks');
const [x, y, right, bottom, areaRight, areaBottom] = ps(`Add-Type -AssemblyName System.Windows.Forms; Add-Type 'using System; using System.Runtime.InteropServices; public struct R { public int L, T, X, Y; }
  public class W { [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out R r); }'; $r = New-Object R; [W]::GetWindowRect((Get-Process -Id ${game.app.pid}).MainWindowHandle, [ref]$r) | Out-Null;
  $a = [Windows.Forms.Screen]::PrimaryScreen.WorkingArea; "$($r.L) $($r.T) $($r.X) $($r.Y) $($a.Right) $($a.Bottom)"`).split(' ').map(Number);
assert(x >= 0 && y >= 0 && right <= areaRight && bottom <= areaBottom, `the window is partly off the screen: ${[x, y, right, bottom]} of ${[areaRight, areaBottom]}`);
assert.match(game.page.url(), /^file:\/\/\/.*\/game\.html$/);
await wait(1000);
picture('desktop');
const first = await save(game.page);
for (let i = 0; i < 14; i++) {
  await game.page.locator('.btn-lime:visible').last().click({ timeout: 6000 }).catch(() => game.page.keyboard.press('Enter'));
  await wait(900);
}
await game.page.screenshot({ path: join(shots, 'playing.png') });
const played = await save(game.page);
const facts = (text) => { const s = JSON.parse(text); const { lint, shelf, tray } = s.runs[s.run]; return { rng: s.rng, opened: s.stats.opened, lint, shelf, tray }; };
assert(played && Object.values(facts(played).opened).some(Boolean), `no box was opened: ${first} then ${played}`);
const size = await game.page.evaluate(() => [innerWidth, innerHeight, document.fonts.check('20px "Titan One"')]);
await game.close();

game = await open();
const kept = await save(game.page);
assert(kept, 'the save was gone after closing the app');
assert.deepEqual(facts(kept), facts(played), 'the save after reopening is not the one that was left');
await game.page.screenshot({ path: join(shots, 'reopened.png') });
await game.close();
assert.deepEqual(problems, [], 'errors, or requests to somewhere else');
ps(`Remove-ItemProperty -Path '${POLICY}' -Name 'Mostly Socks.exe'`);
rmSync(dir, { recursive: true, force: true });
console.log(`The Windows app opens, plays, closes and keeps its save. Page ${size.join(' x ')}, WebView2 save ${played.length} characters.`);
