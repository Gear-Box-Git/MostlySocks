import type { JSX } from 'preact';
import { Svg, type ArtProps } from './base';

const L = (d: string, w = 3) => <path d={d} fill="none" stroke="currentColor" stroke-width={w} stroke-linecap="round" stroke-linejoin="round" />;
const F = (d: string) => <path d={d} fill="currentColor" fill-rule="evenodd" />;
const ICONS = {
  album: () => F('M5 2H19A2 2 0 0 1 21 4V20A2 2 0 0 1 19 22H5A3 3 0 0 1 2.500 19V5A3 3 0 0 1 5 2ZM6 18.200A.9 .9 0 0 0 6 20H18.800V18.200ZM8.500 4.500V10C8.500 14 10.500 15.500 13 15.500H15.500C19.300 15.500 19.500 11.700 16.500 10.900C14.500 10.300 13.500 9.800 13.500 8.500V4.500Z'),
  upgrades: () => F('M12 1.500L22 11.500H16.800V16H7.200V11.500H2ZM7.200 18.500H16.800V22.500H7.200Z'),
  stats: () => F('M2.500 12.500H7.500V21.500H2.500ZM9.500 7H14.500V21.500H9.500ZM16.500 2.500H21.500V21.500H16.500Z'),
  odds: () => <>{L('M5 20L19 4', 3.4)}<circle cx="6.200" cy="6.700" r="3.100" fill="none" stroke="currentColor" stroke-width="3" /><circle cx="17.800" cy="17.300" r="3.100" fill="none" stroke="currentColor" stroke-width="3" /></>,
  settings: () => F('M9.800 1.500H14.200L14.900 4.600L17 5.800L20 4.800L22.200 8.600L19.900 10.800V13.200L22.200 15.400L20 19.200L17 18.200L14.900 19.400L14.200 22.500H9.800L9.100 19.400L7 18.200L4 19.200L1.800 15.400L4.100 13.200V10.800L1.800 8.600L4 4.800L7 5.800L9.100 4.600ZM12 8.200A3.800 3.800 0 1 0 12 15.800A3.800 3.800 0 1 0 12 8.200Z'),
  credits: () => F('M5 1.500H19V22.500L16.700 20.700L14.300 22.500L12 20.700L9.700 22.500L7.300 20.700L5 22.500ZM8 5.500V8H16V5.500ZM8 10V12.500H16V10ZM8 14.500V17H13V14.500Z'),
  daily: () => F('M6 1.500H9V4H15V1.500H18V4H20A2 2 0 0 1 22 6V20A2 2 0 0 1 20 22H4A2 2 0 0 1 2 20V6A2 2 0 0 1 4 4H6ZM5 9.500V19H19V9.500ZM10.300 11H13.700V17.500H10.300Z'),
  gift: () => F('M7.500 1.500C10 1.500 11.500 3.500 12 5C12.500 3.500 14 1.500 16.500 1.500C20 1.500 20.500 5 18.800 6.500H22V11.500H13.300V6.500H10.700V11.500H2V6.500H5.200C3.500 5 4 1.500 7.500 1.500ZM3.300 13H10.700V22.500H3.300ZM13.300 13H20.700V22.500H13.300Z'),
  season: () => F('M12 1.500C17 8 20 11.500 20 15A8 7.700 0 0 1 4 15C4 11.500 7 8 12 1.500ZM8 13.500C6.600 16.500 8.500 19.600 11.800 19.800V17.300C10.200 17.100 9.600 15.800 10.200 14.300Z'),
  machine: () => <>{F('M2.500 1.500H17.500L14.500 7.500H16A2 2 0 0 1 18 9.500V20H19V22.500H1V20H2V9.500A2 2 0 0 1 4 7.500H5.500ZM5 10.500V14.500H15V10.500ZM7 16.500V19H13V16.500Z')}{L('M18.500 14H21.500V8', 2.200)}<circle cx="21.300" cy="6.500" r="2.500" fill="currentColor" /></>,
  home: () => F('M3 9L6.500 4.500L11 6L13 6L17.500 4.500L21 9V21.500H3ZM8.500 11.500A2 2 0 1 0 8.500 15.500A2 2 0 1 0 8.500 11.500ZM15.500 11.500A2 2 0 1 0 15.500 15.500A2 2 0 1 0 15.500 11.500ZM8.500 17V19H15.500V17Z'),
  sound: () => <>{F('M2 8.500H6.500L12.500 3V21L6.500 15.500H2Z')}{L('M15.800 8.800Q18 12 15.800 15.200M19 5.500Q23.200 12 19 18.500', 2.700)}</>,
  mute: () => <>{F('M2 8.500H6.500L12.500 3V21L6.500 15.500H2Z')}{L('M16 9L22 15M22 9L16 15', 3)}</>,
  close: () => L('M5 5L19 19M19 5L5 19', 4.600),
  back: () => L('M20 12H5M11 5L4 12L11 19', 4.400),
  arrow: () => L('M4 12H19M13 5L20 12L13 19', 4.400),
  heart: () => F('M12 21.500C-3 12 1.500 2.500 7.500 2.500C10 2.500 11.500 4 12 5.500C12.500 4 14 2.500 16.500 2.500C22.500 2.500 27 12 12 21.500Z'),
  share: () => <>{L('M7 12L17 6M7 12L17 18', 2.800)}<g fill="currentColor"><circle cx="6" cy="12" r="4" /><circle cx="18" cy="5.500" r="4" /><circle cx="18" cy="18.500" r="4" /></g></>,
  download: () => <>{L('M12 3V14M6.500 9.500L12 15L17.500 9.500', 4)}{L('M4 20.500H20', 3.600)}</>,
  lock: () => <>{L('M7.500 11V7.500A4.500 4.500 0 0 1 16.500 7.500V11', 3.200)}{F('M5.500 10H18.500A1.500 1.500 0 0 1 20 11.500V20.500A1.500 1.500 0 0 1 18.500 22H5.500A1.500 1.500 0 0 1 4 20.500V11.500A1.500 1.500 0 0 1 5.500 10ZM12 13A2 2 0 0 0 10.900 16.700V19H13.100V16.700A2 2 0 0 0 12 13Z')}</>,
  tick: () => L('M4 13L9.500 18.500L20 6', 4.800),
  shelf: () => F('M2 18.500H22V21.500H2ZM4 9L6 6.500H10L12 9V17H4ZM14 11L15.300 9H18.700L20 11V17H14Z'),
  shake: () => <>{F('M7 7H17V17H7Z')}{L('M3.500 7Q1.500 12 3.500 17M20.500 7Q22.500 12 20.500 17M9 3.500H15M9 20.500H15', 2.600)}</>,
  sniff: () => <>{F('M9 2H15C15 8 19 11 19 15A4 4 0 0 1 13.500 18.500A3 3 0 0 1 10.500 18.500A4 4 0 0 1 5 15C5 11 9 8 9 2Z')}{L('M8 22L8.500 21M16 22L15.500 21', 2.400)}</>,
  lick: () => <><path d="M2 4Q12 9 22 4" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round" />{F('M6 8.500Q12 10.500 18 8.500V16A6 6 0 0 1 6 16ZM11 12V17.500H13V12Z')}</>,
} satisfies Record<string, () => JSX.Element>;
export type IconName = keyof typeof ICONS;
export const ICON_NAMES = Object.keys(ICONS) as IconName[];

/** Square, 24 by 24 grid, one colour: `currentColor`. */
export function Icon({ name, size = 24, ...rest }: ArtProps & { name: IconName }) {
  return <Svg vb={[0, 0, 24, 24]} size={size} {...rest}>{(ICONS[name] ?? ICONS.tick)()}</Svg>;
}

/** Square, 1:1. A tuft of lint, the currency. */
export function LintIcon({ size = 24, ...rest }: ArtProps) {
  return (
    <Svg vb={[-20, -20, 40, 40]} size={size} {...rest}>
      <path d="M12 -9C17 -10 18 -15 14 -18M-13 8C-18 9 -19 14 -15 17M-6 -13C-8 -17 -13 -17 -14 -14" fill="none" stroke="#8f859b" stroke-width="2.400" stroke-linecap="round" />
      <path d="M-9 12A7 7 0 0 1 -15 2A7 7 0 0 1 -10 -9A8 8 0 0 1 2 -13A7.500 7.500 0 0 1 13 -7A7 7 0 0 1 15 5A7 7 0 0 1 7 13A8 8 0 0 1 -9 12Z" fill="#978da5" />
      <path d="M-8 7A6 6 0 0 1 -12 -2A6 6 0 0 1 -6 -9A7 7 0 0 1 4 -9.500A6 6 0 0 1 11 -2A5.500 5.500 0 0 1 7 6A9 9 0 0 1 -8 7Z" fill="#cfc7d9" />
      <path d="M5 1C6 -5 -4 -7 -6 -1C-7 5 1 6 2 1C2 -1 0 -2 -1 -1" fill="none" stroke="#978da5" stroke-width="2.600" stroke-linecap="round" />
      <path d="M8 9L11 7M-11 8L-8 9.500" stroke="#cfc7d9" stroke-width="2.200" stroke-linecap="round" />
    </Svg>
  );
}
