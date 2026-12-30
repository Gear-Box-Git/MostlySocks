# Releasing

## Once, to turn the website on

Settings → Pages → Build and deployment → Source: **GitHub Actions**. Then run the **Pages** workflow from the Actions tab, or push to
`main`. Until this is done the workflow says "Not deployed" and passes.

## Every push to `main`

**CI** runs the type check, unit tests, build, size check, release check and browser tests. Its run page has the offline build as an
artifact. **Pages** builds, tests the essentials again and deploys `dist/`.

## A release

1. Set the version in `package.json` (`npm version 1.0.0 --no-git-tag-version` also updates the lock file).
2. In `CHANGELOG.md`, give that version a section: `## 1.0.0 (2026-01-31)`. This text becomes the release notes.
3. If the dependencies changed, bring the versions and licences in `NOTICES.md` up to date.
4. `npm run build && node scripts/shots.mjs` retakes the screenshots. Look at them.
5. `npm test && npm run test:e2e && node scripts/check-release.mjs --tag v1.0.0`
6. Merge to `main`, then tag that commit `v1.0.0` and push the tag. Or publish a release
   for a new `v1.0.0` tag on GitHub's Releases page, without files: the workflow adds the notes and files.

**Release** runs all of CI on the tag, checks that the tag, version and changelog agree, and publishes the very files that were tested:

| File | |
| --- | --- |
| `mostly-socks-1.0.0.html` | The whole game in one file |
| `mostly-socks-1.0.0.zip` | The same file, a readme, the licences and checksums |
| `SHA256SUMS` | Checksums of both |

A tag with a hyphen, such as `v1.1.0-beta.1`, is marked as a pre-release. If a release goes wrong before it is published, fix it, delete the
tag and tag again. Once it is published, make a new version instead.

## How the two builds are made

`npm run build` runs Vite, then `scripts/build-offline.mjs`, which

- puts the script, styles, fonts and icon into one page for the download, and zips it. The same source and Node version give the same bytes;
- gives the hosted page its security policy, manifest and sharing tags, and gives the service worker its list of files and hashes.

`node scripts/build-windows.mjs` then wraps that page as a Windows app in `release-windows/`. CI builds it and plays it on Windows; its run
page has the zip. It is not signed and is not part of a release.

## How updates reach players

The service worker downloads a new version in the background, checks every file against its hash, and only then stores it. The next time
the page loads it is wholly the new version. If a deploy is half finished, the check fails and the old version carries on. The
previous version is kept for pages that are still loading. Saves are not part of this: they live in `localStorage` and carry
their own version number, with migrations in `src/core/save.ts`. Never lower `SAVE_VERSION`.

To undo a bad deploy, revert the commit and push. Players get the older code the same way, unless the bad version raised `SAVE_VERSION`: older code
refuses newer saves, so fix forward instead.
