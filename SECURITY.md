# Security

Please report a problem privately, through **Security, then Report a vulnerability** on this repository. If that isn't there, open an issue
that says only that you have something to report. Only the latest release is fixed.

Mostly Socks is a static page. It has no server, accounts, payments or tracking, and it sends nothing anywhere. The parts most worth a look are
the ones that read text from somebody else: save codes and gift codes (`src/core/save.ts`, `src/core/social.ts`), and the service
worker (`public/sw.js`). Both builds carry a Content-Security-Policy that blocks other hosts.

Editing your own save is not a vulnerability. They are your socks.
