/** Shared by the album and the machine: stacks of the same thing, and arrow keys over a grid of cards. */
import { useEffect, useRef } from 'preact/hooks';
import { itemValue, RARITIES, rarityOf, type GameState, type LootItem, type Rarity } from '../../core';
import { ITEM } from '../../content';

export interface Stack { key: string; item: string; name: string; rarity: Rarity; mult: number; laminated: boolean; gift: boolean; value: number; favs: number; newest: number; loot: LootItem[] }

/** Same item, same multiplier, same finish: one card. A thousand socks are a few dozen cards. */
export function stackUp(s: GameState, loot: readonly LootItem[]): Stack[] {
  const by = new Map<string, Stack>();
  for (const l of loot) {
    const key = `${l.item}|${l.mult}|${l.laminated ? 'l' : ''}${l.gift ? 'g' : ''}`;
    let k = by.get(key);
    if (!k) {
      by.set(key, k = { key, item: l.item, name: ITEM[l.item]?.name ?? 'A mystery', rarity: rarityOf(l.item), mult: l.mult, laminated: !!l.laminated, gift: !!l.gift, value: itemValue(s, l), favs: 0, newest: 0, loot: [] });
    }
    k.loot.push(l); k.newest = Math.max(k.newest, l.uid); if (l.fav) k.favs++;
  }
  return [...by.values()];
}
export const rank = (r: Rarity) => RARITIES.indexOf(r);

/**
 * One tab stop for a grid of `[data-cell]` buttons. Arrows move by where the cards really are, so it works for any number of columns.
 * The tab stops are kept on the elements, so moving about never redraws the grid.
 */
export function useCells<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const cells = [...el.querySelectorAll<HTMLElement>('[data-cell]')];
    const now = cells.find((c) => c === document.activeElement) ?? cells.find((c) => c.dataset.cell === 'here') ?? cells[0];
    for (const c of cells) c.tabIndex = c === now ? 0 : -1;
  });
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const onFocus = (e: FocusEvent) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>('[data-cell]'); if (!t) return;
      el.querySelectorAll<HTMLElement>('[data-cell][tabindex="0"]').forEach((c) => { c.tabIndex = -1; delete c.dataset.at; });
      t.tabIndex = 0;
    };
    const onKey = (e: KeyboardEvent) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>('[data-cell]');
      if (!t || e.ctrlKey || e.metaKey || e.altKey) return;
      const cells = [...el.querySelectorAll<HTMLElement>('[data-cell]')]; const i = cells.indexOf(t);
      let to: HTMLElement | undefined;
      if (e.key === 'ArrowRight') to = cells[i + 1];
      else if (e.key === 'ArrowLeft') to = cells[i - 1];
      else if (e.key === 'Home') to = cells[0];
      else if (e.key === 'End') to = cells.at(-1);
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const down = e.key === 'ArrowDown', a = t.getBoundingClientRect(); let best = Infinity;
        for (const c of cells) {
          const b = c.getBoundingClientRect(), dy = down ? b.top - a.top : a.top - b.top;
          if (dy < 8) continue;
          const far = dy * 10 + Math.abs(b.left - a.left); if (far < best) { best = far; to = c; }
        }
      } else return;
      e.preventDefault(); e.stopPropagation();
      if (to) { to.focus({ preventScroll: true }); to.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
    };
    el.addEventListener('focusin', onFocus); el.addEventListener('keydown', onKey);
    return () => { el.removeEventListener('focusin', onFocus); el.removeEventListener('keydown', onKey); };
  }, []);
  return ref;
}
