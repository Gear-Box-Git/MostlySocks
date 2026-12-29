/**
 * The Back button closes things instead of leaving. While a dialog or a side screen is open there is one extra history entry;
 * going back takes it away and closes whatever is on top. No address is ever changed, so it is harmless from a file or in a sandbox.
 */
type Dialog = { close?: () => void };
const dialogs: Dialog[] = [];
let armed = false;

export function arm() {
  if (armed) return;
  try { history.pushState({ mostlySocks: 1 }, ''); armed = true; } catch { /* no history here, so Back does what it always did */ }
}
/** Call when a dialog opens. Returns what to call when it is gone. */
export function openDialog(d: Dialog) {
  dialogs.push(d); arm();
  return () => { const i = dialogs.indexOf(d); if (i >= 0) dialogs.splice(i, 1); };
}
/** `away` says whether a side screen is showing, `home` leaves it. */
export function startBack(away: () => boolean, home: () => void) {
  try { armed = (history.state as { mostlySocks?: number } | null)?.mostlySocks === 1; } catch { return; }
  addEventListener('popstate', () => {
    if (!armed) return;
    armed = false;
    const top = dialogs.at(-1);
    if (top) {
      top.close?.();
      // Something may still be open underneath, or this one can't be closed.
      setTimeout(() => { if (dialogs.length || away()) arm(); }, 60);
      return;
    }
    if (away()) { home(); return; }
    // Nothing was open any more: that press was meant for the browser.
    try { history.back(); } catch { /* stay */ }
  });
}
