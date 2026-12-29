/**
 * Offline play for the hosted build. The build adds the manifest link only to the hosted page, so dev servers and the
 * one-file download never register anything. A new version is fetched quietly and used the next time the page loads.
 */
if (import.meta.env.PROD && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol) && document.querySelector('link[rel=manifest]')) {
  const register = () => { navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => { /* The game plays fine without it. */ }); };
  if (document.readyState === 'complete') register(); else addEventListener('load', register, { once: true });
}
export {};
