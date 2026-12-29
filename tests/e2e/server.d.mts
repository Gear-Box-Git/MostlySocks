export interface Site { root: string; url: string; seen: string[]; close: () => Promise<void> }
export function serve(opts: { root: string; port?: number }): Promise<Site>;
