/** Talk and touch shared by the title, shelf and table. */
import { useEffect, useRef, useState } from 'preact/hooks';
import { dispatch, game, line, say, type Speech } from '../../app/store';
import { audio } from '../../audio';
import { cx } from '../kit';
import { SpeechTail } from '../../art';
import './ShelfTalk.css';

/** Speech that is only filler. With subtitles off, only this is hidden. */
let idleId = -1;
export function idleLine() { if (line('idle')) idleId = say.value?.id ?? -1; }

/** The current speech, whether the mouth is moving, and when it has been up long enough to read. */
export function useTalk(): { speech: Speech | null; talking: boolean } {
  const s = say.value;
  const [state, set] = useState({ id: -1, talking: false, gone: false });
  useEffect(() => {
    if (!s) return;
    set({ id: s.id, talking: true, gone: false });
    const a = setTimeout(() => set({ id: s.id, talking: false, gone: false }), Math.min(2400, 300 + s.text.length * 38));
    const b = setTimeout(() => { if (say.value?.id === s.id) say.value = null; }, 4500 + s.text.length * 70);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [s?.id]);
  const hidden = !s || (!game.value.settings.subtitles && s.id === idleId);
  return { speech: hidden ? null : s, talking: !!s && (state.id !== s.id || state.talking) };
}

/** `tail` is where along the bottom edge the tail hangs, in percent. */
export function Says({ speech, tail = 50, class: cl }: { speech: Speech; tail?: number; class?: string }) {
  return (
    <div class={cx('says', cl)} key={speech.id} aria-hidden="true">
      {speech.who === 'raccoon' && <b>Raccoon</b>}{speech.text}
      <span class="says-tail" style={{ left: `${tail}%` }}><SpeechTail /></span>
    </div>
  );
}

/** Play a one-off movement. Nothing happens with reduced motion. */
export function move(el: Element | null | undefined, frames: Keyframe[], ms: number, reduced: boolean, easing = 'cubic-bezier(.3,1.3,.5,1)') {
  if (!el || reduced) return;
  el.animate(frames, { duration: ms, easing });
}
export const SQUASH: Keyframe[] = [
  { transform: 'scale(1,1)' }, { transform: 'scale(1.12,.84)', offset: 0.25 }, { transform: 'scale(.93,1.1)', offset: 0.55 },
  { transform: 'scale(1.03,.97)', offset: 0.8 }, { transform: 'scale(1,1)' },
];
export function poke(el: Element | null | undefined, reduced: boolean) {
  audio.sfx('poke'); dispatch({ type: 'poke' }); line('poked'); move(el, SQUASH, 420, reduced);
}

/** Timers that die with the screen. */
export function useTimers() {
  const all = useRef(new Set<ReturnType<typeof setTimeout>>());
  useEffect(() => () => all.current.forEach(clearTimeout), []);
  return (fn: () => void, ms: number) => { const t = setTimeout(() => { all.current.delete(t); fn(); }, ms); all.current.add(t); };
}
/** A held key is one press: one press opens one box. */
export const oncePerPress = (e: KeyboardEvent) => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); } };
