import { h, type ComponentChildren, type JSX } from 'preact';

/*
 * Junk drawer art. Everything is flat cut paper in viewBox "-60 -60 120 120":
 * light comes from the left, the shade side is on the right, nothing thinner than 4 units.
 * The small drawing helpers below are shared with slaps.tsx.
 */
type El = JSX.Element;

/** Filled path. */
export const p = (d: string, fill: string): El => <path d={d} fill={fill} />;
/** Stroked path with round ends. */
export const s = (d: string, stroke: string, w = 5): El => (
  <path d={d} fill="none" stroke={stroke} stroke-width={w} stroke-linecap="round" stroke-linejoin="round" />
);
/** Dashed stroke: a thing that isn't there. */
export const ghost = (d: string, stroke: string, w = 5): El => (
  <path d={d} fill="none" stroke={stroke} stroke-width={w} stroke-dasharray="10 7" stroke-linejoin="round" />
);
export const c = (x: number, y: number, r: number, fill: string): El => <circle cx={x} cy={y} r={r} fill={fill} />;
export const o = (x: number, y: number, rx: number, ry: number, fill: string): El => (
  <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={fill} />
);
export const r = (x: number, y: number, w: number, ht: number, rx: number, fill: string): El => (
  <rect x={x} y={y} width={w} height={ht} rx={rx} fill={fill} />
);
/** Group with a transform. */
export const t = (transform: string, ...kids: ComponentChildren[]): El => h('g', { transform }, ...kids);
export const g = (...kids: ComponentChildren[]): El => <g>{kids}</g>;
/** Water drop, point up. */
export const drop = (x: number, y: number, z: number, fill: string): El =>
  p(
    `M${x},${y - z}C${x + z * 0.3},${y - z * 0.4} ${x + z * 0.7},${y} ${x + z * 0.7},${y + z * 0.3}` +
      `A${z * 0.7},${z * 0.7} 0 1 1 ${x - z * 0.7},${y + z * 0.3}C${x - z * 0.7},${y} ${x - z * 0.3},${y - z * 0.4} ${x},${y - z}Z`,
    fill,
  );
/** Four-point sparkle. */
export const spark = (x: number, y: number, z: number, fill: string): El => {
  const k = z * 0.2;
  return p(
    `M${x},${y - z}L${x + k},${y - k}L${x + z},${y}L${x + k},${y + k}L${x},${y + z}L${x - k},${y + k}L${x - z},${y}L${x - k},${y - k}Z`,
    fill,
  );
};
/** Dennis-style oval eye; (dx, dy) is where the pupil looks. */
export const eye = (x: number, y: number, z: number, dx = 0, dy = 0): El => (
  <g>
    {o(x, y, z * 0.88, z, '#fff')}
    {c(x + dx, y + dy, z * 0.5, K.ink)}
  </g>
);

export const K = {
  ink: '#2a1608', cream: '#fff3dc', white: '#ffffff', yellow: '#ffdd1f', gold: '#ffb800', goldD: '#d98a00',
  pink: '#ff4f9a', pinkD: '#cf2f76', card: '#d79a55', cardD: '#b87a3a', cardL: '#efbd7c', brown: '#7a4522',
  violet: '#8b5cf0', violetD: '#6538c4', lime: '#a9d61f', green: '#4fae3a', greenD: '#357f2b', greenL: '#8fd04f',
  blue: '#18b7e8', blueD: '#0f8bb8', blueL: '#a9def0', red: '#e8372c', redD: '#b3241d', orange: '#ff9326',
  orangeD: '#d96d0c', grey: '#93a1b3', greyD: '#66758a', greyL: '#c9d3de', navy: '#2b2350', teal: '#1f9e95', tealD: '#157169',
} as const;

const wetBread = () =>
  g(
    o(0, 49, 44, 8, K.blue),
    o(12, 50, 22, 4, K.blueL),
    p('M-46,-30C-47,-52 -20,-55 0,-52C22,-55 48,-50 46,-29C45,-20 39,-17 38,-13L41,14C42,30 30,24 26,34C21,44 14,28 6,30C-3,32 -4,44 -13,40C-20,37 -20,28 -29,28C-39,28 -40,20 -39,12L-37,-13C-38,-18 -45,-20 -46,-30Z', K.cardD),
    p('M-38,-30C-38,-44 -18,-46 0,-44C18,-46 33,-43 33,-30C33,-21 28,-20 27,-13L29,12C28,20 21,16 16,24C10,18 0,20 -7,29C-12,20 -22,20 -29,18L-29,-13C-29,-19 -38,-21 -38,-30Z', '#f6dba6'),
    p('M-29,2C-18,-6 -10,6 0,0C10,-7 18,3 28,-4L29,12C28,20 21,16 16,24C10,18 0,20 -7,29C-12,20 -22,20 -29,18Z', '#d6ab69'),
    s('M-14,-24L-13,-23M4,-31L5,-30M15,-18L16,-17M-4,-12L-3,-11', '#d6ab69', 6),
    drop(-29, 40, 9, K.blue),
    drop(7, 42, 9, K.blue),
    drop(38, 36, 9, K.blue),
  );

const warmLettuce = () =>
  t('translate(-1 3) scale(.93)',
    // steam
    s('M-30,-36C-38,-44 -24,-47 -31,-55', K.orange, 5),
    s('M-8,-40C-16,-47 -2,-50 -9,-57', K.orange, 5),
    // outer frill
    p('M-52,8C-60,-2 -52,-14 -44,-14C-46,-28 -32,-34 -24,-30C-18,-42 2,-42 8,-32C20,-40 36,-32 36,-20C48,-20 56,-8 50,2C60,10 56,26 46,28C46,42 30,48 22,42C14,54 -8,54 -14,44C-26,52 -42,44 -42,32C-54,32 -60,18 -52,8Z', K.greenD),
    p('M-46,8C-52,0 -44,-8 -37,-8C-39,-20 -27,-27 -20,-22C-12,-34 0,-33 5,-24C16,-31 28,-24 27,-13C38,-12 40,0 34,6C42,14 36,24 28,25C28,36 16,40 9,34C2,45 -12,42 -15,34C-24,42 -36,36 -34,25C-46,26 -52,16 -46,8Z', K.green),
    p('M-32,8C-36,0 -28,-8 -21,-6C-18,-16 -4,-18 1,-10C12,-15 22,-6 19,4C26,12 18,24 9,22C4,32 -10,32 -14,24C-26,27 -34,18 -32,8Z', K.greenL),
    s('M-6,32C-8,18 -7,8 -6,-2M-7,16L-20,6M-7,20L8,8', '#e9f7b8', 6),
    // thermometer, reading "lunch"
    t('rotate(38 30 -18)',
      r(22, -62, 16, 54, 8, K.white),
      r(22, -62, 16, 54, 8, '#dfe8ef'),
      s('M30,-48L30,-10', K.red, 6),
      c(30, -6, 12, K.red),
      c(27, -8, 3.5, '#ff8a80'),
    ),
    drop(-30, 14, 7, K.blueL),
  );

const halfLadder = () =>
  t('rotate(9)',
    // right rail stops early
    p('M20,50L20,-4L25,2L28,-9L33,-1L33,50Z', K.redD),
    // rungs
    r(-22, 28, 46, 9, 2, K.red),
    r(-22, 8, 46, 9, 2, K.red),
    p('M-22,-12L12,-12L7,-8L13,-3L-22,-3Z', K.red),
    p('M-22,-32L2,-32L-4,-28L3,-23L-22,-23Z', K.red),
    p('M-22,-52L-7,-52L-12,-47L-6,-43L-22,-43Z', K.red),
    // left rail
    r(-34, -56, 13, 108, 3, K.red),
    r(-25, -56, 4, 108, 2, K.redD),
    r(-38, 46, 20, 9, 4, K.ink),
    r(17, 46, 20, 9, 4, K.ink),
    // splinters
    p('M30,-24L44,-30L36,-18Z', K.red),
    p('M22,-42L30,-50L31,-39Z', K.redD),
  );

const flatBattery = () =>
  g(
    // it has let go a little
    p('M-52,46C-56,36 -40,34 -30,40C-10,34 14,40 28,38C44,34 58,44 46,51C34,58 18,51 6,55C-8,59 -18,52 -30,55C-42,57 -50,53 -52,46Z', K.lime),
    t('rotate(-12)',
      r(-12, -58, 24, 14, 4, K.greyL), p('M3,-58L8,-58Q12,-58 12,-54L12,-46L3,-46Z', K.grey),
      r(-30, -48, 60, 94, 9, K.navy),
      p('M-30,-16L-30,-39Q-30,-48 -21,-48L21,-48Q30,-48 30,-39L30,-16Z', K.orange),
      p('M14,-48L21,-48Q30,-48 30,-39L30,-16L14,-16Z', K.orangeD),
      p('M14,-16L30,-16L30,37Q30,46 21,46L14,46Z', '#1a1436'),
      s('M-10,-32L10,-32M0,-42L0,-22', K.cream, 7),
      // heavy lids
      eye(-12, 2, 10, 1, 4), eye(12, 2, 10, 1, 4),
      p('M-23,-10L-1,-10L-1,3L-23,3ZM1,-10L23,-10L23,3L1,3Z', '#4a3d85'),
      // charge left: a bit of red
      r(-22, 20, 40, 17, 4, K.greyL), r(18, 24, 6, 9, 2, K.greyL), r(-18, 24, 8, 9, 1, K.red),
    ),
  );

const mysteryKey = () =>
  g(
    t('rotate(-42)',
      p('M-8,-10L50,-10L50,22L41,22L41,12L35,12L35,26L25,26L25,8L-8,8Z', K.gold),
      p('M-8,2L50,2L50,22L41,22L41,12L35,12L35,26L25,26L25,8L-8,8Z', K.goldD),
      <path d="M-34,-27A26,26 0 1 0 -34,25A26,26 0 1 0 -34,-27ZM-34,-13A12,12 0 1 1 -34,11A12,12 0 1 1 -34,-13Z" fill={K.gold} fill-rule="evenodd" />,
      <path d="M-34,25A26,26 0 0 0 -8,-1L-22,-1A12,12 0 0 1 -34,11Z" fill={K.goldD} />,
      r(-10, -14, 8, 26, 3, K.gold),
    ),
    // tag: opens nothing
    s('M-26,24C-12,20 -2,20 8,24', K.brown, 4),
    t('rotate(14 28 32)',
      p('M4,30L16,14L54,14L54,48L16,48Z', K.blue),
      p('M44,14L54,14L54,48L44,48Z', K.blueD),
      c(13, 31, 3.5, K.cream),
      s('M39,31A9,9 0 1 1 21,31A9,9 0 1 1 39,31M22,41L40,20', K.cream, 4.5),
    ),
  );

const oneChopstick = () =>
  t('translate(-2 3) scale(.93)',
    p('M-30,38L-18,42L-40,57Z', K.redD),
    // dumpling
    p('M-52,20C-52,-6 -24,-20 -2,-18C24,-16 44,0 44,22C44,38 26,42 -4,42C-36,42 -52,38 -52,20Z', '#f3d9b0'),
    p('M16,-14C34,-7 44,6 44,22C44,38 26,42 -4,42C14,40 26,34 27,18C27,6 24,-6 16,-14Z', '#d9b382'),
    p('M-32,-9C-26,-24 -18,-16 -14,-28C-6,-18 0,-30 6,-18C12,-26 18,-14 26,-8C8,-2 -14,-2 -32,-9Z', '#e6c594'),
    o(13, -12, 11, 6, '#b88a55'),
    // straight in, no hesitation
    t('translate(13 -10) rotate(38)',
      p('M-5,0L-8,-58L8,-58L5,0Z', K.red), p('M1,0L1,-58L8,-58L5,0Z', K.redD),
      r(-8, -50, 16, 7, 0, K.yellow), r(-7.5, -38, 15, 5, 0, K.yellow),
    ),
    eye(-24, 13, 10, 4, -4),
    eye(3, 13, 10, 2, -5),
    s('M-17,32C-13,26 -8,26 -4,32', K.ink, 5),
  );

const tangledCable = () => {
  // drawn in order, so later loops cross over earlier ones
  const run = (d: string) => (
    <g fill="none">
      <path d={d} stroke={K.navy} stroke-width="14" />
      <path d={d} stroke={K.violet} stroke-width="7" />
    </g>
  );
  return t('scale(.92)',
    run('M30,34C50,10 34,-24 6,-22C-18,-20 -38,22 -16,34'),
    run('M-36,-34C-10,-60 44,-42 36,-8C28,24 -42,18 -42,-8'),
    run('M-41.5,-3L-42,-9C-42,-34 14,-36 24,-6C34,22 6,46 -17,33.5'),
    // the wide plug nobody has the hole for
    t('translate(-38 -34) rotate(-42)',
      r(-17, -23, 6, 16, 1, K.greyD), r(-7, -23, 6, 16, 1, K.greyD), r(3, -23, 6, 16, 1, K.greyD), r(13, -23, 6, 16, 1, K.greyD),
      p('M-24,-11L26,-11L19,12L-17,12Z', K.orange), p('M13,-11L26,-11L19,12L9,12Z', K.orangeD),
    ),
    t('translate(29 38) rotate(32)',
      r(-14, -8, 30, 20, 4, K.pink), r(6, -8, 10, 20, 4, K.pinkD),
      r(-10, 11, 6, 12, 2, K.greyD), r(6, 11, 6, 12, 2, K.greyD),
    ),
  );
};

const dryPen = () =>
  g(
    // one good word, then nothing
    s('M-52,42C-46,22 -38,22 -40,38C-42,52 -30,46 -26,36C-22,28 -14,32 -18,42', K.blueD, 6),
    s('M-6,46L2,45M14,46L20,45M32,46L36,46', K.greyL, 5),
    t('translate(-16 40) rotate(-50)',
      p('M0,0L18,-8L18,8Z', K.gold),
      p('M0,0L18,8L18,1Z', K.goldD),
      r(16, -12, 62, 24, 4, K.blue),
      r(16, 2, 62, 10, 4, K.blueD),
      r(24, -7, 40, 6, 3, K.blueL),
      r(72, -14, 28, 28, 5, K.navy),
      p('M64,-22L94,-22L94,-14L64,-14Z', K.navy),
      // teeth marks
      p('M100,-9L93,-5L100,-1ZM100,3L93,7L100,11Z', K.cream),
    ),
  );

const soupLid = () =>
  g(
    ghost('M-40,8L-36,44C-35,51 -30,54 -24,54L24,54C30,54 35,51 36,44L40,8', K.grey, 5),
    // knob
    o(0, -46, 14, 9, K.ink),
    r(-5, -42, 10, 12, 0, K.ink),
    p('M-46,-2C-44,-24 -24,-35 0,-35C24,-35 44,-24 46,-2Z', K.red),
    p('M14,-33.500C32,-30 44,-20 46,-2L26,-2C26,-16 22,-26 14,-33.500Z', K.redD),
    s('M-34,-12C-30,-20 -23,-24 -15,-26', '#ff8f7f', 6),
    r(-54, -6, 108, 13, 6.5, K.greyL),
    r(20, -6, 34, 13, 6.5, K.grey),
    // it has seen soup
    p('M-32,4L-6,4C-6,14 -10,12 -11,20C-12,30 -20,30 -21,21C-22,13 -31,16 -32,4Z', K.orange),
    drop(-15, 41, 7, K.orange),
  );

const containerNoLid = () =>
  g(
    ghost('M-42,-26L-46,-38C-46,-44 -42,-46 -38,-46L38,-46C42,-46 46,-44 46,-38L42,-26Z', K.grey, 5),
    // tub, open top
    p('M-52,-14L52,-14L42,44C41,50 37,53 32,53L-32,53C-37,53 -41,50 -42,44Z', K.blue),
    p('M24,-14L52,-14L42,44C41,50 37,53 32,53L18,53Z', K.blueD),
    // the permanent orange tide mark
    p('M-48.5,6C-34,0 -26,10 -12,5C2,0 10,10 24,5C34,2 42,6 48.5,6L42,44C41,50 37,53 32,53L-32,53C-37,53 -41,50 -42,44Z', K.orange),
    p('M22,6C32,2 42,6 48.5,6L42,44C41,50 37,53 32,53L18,53Z', K.orangeD),
    r(-57, -19, 114, 13, 6, K.blueL),
    r(26, -19, 31, 13, 6, '#6fc6e3'),
    // one last pea
    c(-20, 34, 8, K.greenL),
    s('M-34,20L-33,30', '#ffc48a', 6),
  );

const expiredCoupon = () =>
  t('translate(-1 0) scale(.95)',
    t('rotate(-8)',
      p('M-55,-34L55,-34L55,30L-55,30L-55,8A9,9 0 0 0 -55,-10Z', K.pink),
      p('M20,-34L55,-34L55,30L20,30Z', K.pinkD),
      s('M20,-27L20,-23M20,-12L20,-8M20,3L20,7M20,18L20,22', K.cream, 5),
      // "1%"
      p('M-42,-10L-31,-22L-22,-22L-22,20L-33,20L-33,-7L-42,-3Z', K.cream),
      s('M9,-17L-9,16', K.cream, 6),
      c(-9, -13, 7, K.cream), c(-9, -13, 2.5, K.pink), c(9, 13, 7, K.cream), c(9, 13, 2.5, K.pink),
      // cobweb
      s('M53,-32L28,-28M53,-32L35,-12M53,-32L50,-5', '#ffd3e6', 4),
      s('M41,-30C39,-25 41,-22 44,-22C44,-18 47,-16 51.5,-17', '#ffd3e6', 4),
    ),
    // resident
    s('M40,26L40,38', K.greyD, 4),
    s('M29,40L22,34M29,48L21,51M51,40L58,34M51,48L58,51', K.ink, 4),
    c(40, 44, 12, K.ink),
    c(35.5, 42, 3.5, K.white), c(44.5, 42, 3.5, K.white),
  );

const bentSpoon = () =>
  g(
    // handle, folded at the knees
    s('M-8,8C-6,26 -20,30 -18,42C-16,52 6,48 30,48', K.greyD, 13),
    s('M-10,8C-8,25 -22,29 -20,41C-18,49 4,46 30,46', K.grey, 8),
    p('M24,42C36,38 56,38 56,48C56,58 36,58 24,54Z', K.grey), p('M24,50L56,48C56,58 36,58 24,54Z', K.greyD),
    // bowl
    t('rotate(-12 -10 -22)',
      o(-8, -22, 30, 35, K.grey), o(-12, -22, 28, 34, K.greyL),
      o(-12, -22, 20, 26, '#e3eaf0'),
      s('M-25,-24C-22,-19 -16,-19 -13,-24M-7,-24C-4,-19 2,-19 5,-24', K.ink, 5),
      o(-10, -8, 5, 6, K.ink),
    ),
    s('M30,-20L40,-20L30,-8L40,-8M42,-50L56,-50L42,-34L56,-34', K.violet, 6),
  );

const sachet = (x: number, y: number, a: number, f: string, d: string, mark: string) =>
  t(`translate(${x} ${y}) rotate(${a})`,
    p('M-13,-24L-8,-20L-4,-24L0,-20L4,-24L8,-20L13,-24L13,24L8,20L4,24L0,20L-4,24L-8,20L-13,24Z', f),
    p('M5,-23L8,-20L13,-24L13,24L8,20L5,23Z', d),
    r(-13, -15, 26, 4, 0, d),
    drop(-2, 3, 8, mark),
  );
const takeawaySauce = () =>
  t('translate(0 -1) scale(.9)',
    sachet(-34, -14, -38, K.gold, K.goldD, K.brown),
    sachet(34, -16, 40, K.green, K.greenD, K.cream),
    sachet(-13, -28, -14, K.red, K.redD, K.cream),
    sachet(14, -30, 13, K.brown, '#58300f', K.orange),
    sachet(-38, 22, -68, K.brown, '#58300f', K.orange),
    sachet(38, 20, 66, K.red, K.redD, K.cream),
    sachet(-14, 14, -24, K.green, K.greenD, K.cream),
    sachet(15, 12, 20, K.gold, K.goldD, K.brown),
    // the one that always goes
    p('M-30,54C-36,46 -22,44 -16,46C-8,40 6,42 10,46C20,42 34,48 28,54C18,60 -20,60 -30,54Z', K.redD),
    sachet(0, 30, 4, K.red, K.redD, K.cream),
  );

const tapeEnd = () =>
  g(
    // roll, slightly side-on
    p('M-10,-55L10,-55A46,47 0 0 1 10,39L-10,39Z', K.goldD),
    o(-10, -8, 46, 47, K.gold),
    <ellipse cx={-10} cy={-8} rx={36} ry={37} fill="none" stroke="#ffe08a" stroke-width={5} />,
    o(-10, -8, 27, 28, K.card),
    o(-10, -8, 20, 21, K.brown),
    p('M-16,-28A20,21 0 0 0 -16,12C-2,8 4,-2 4,-10C4,-20 -4,-27 -16,-28Z', K.cream),
    // looking for the end
    s('M39,39L52,53', K.redD, 11),
    s('M38,38L50,51', K.red, 6),
    c(25, 24, 23, K.ink),
    c(25, 24, 16.5, K.blueL),
    o(25, 25, 12, 10, K.white),
    c(20, 26, 5.5, K.ink),
    s('M13,12C18,7 31,7 36,12', K.ink, 4.5),
  );

const jarOfScrews = () =>
  g(
    p('M-38,-28C-46,-22 -46,-14 -46,-6L-46,40C-46,49 -40,54 -32,54L32,54C40,54 46,49 46,40L46,-6C46,-14 46,-22 38,-28Z', K.blueL),
    p('M24,-28L38,-28C46,-22 46,-14 46,-6L46,40C46,49 40,54 32,54L20,54C30,50 32,46 32,38L32,-8C32,-18 30,-24 24,-28Z', '#74c4de'),
    r(-42, -54, 84, 24, 6, K.red),
    p('M18,-54L36,-54C40,-54 42,-52 42,-48L42,-36C42,-32 40,-30 36,-30L18,-30Z', K.redD),
    // heap
    p('M-40,20C-20,2 20,-2 40,14L40,38C40,45 36,48 30,48L-30,48C-36,48 -40,45 -40,38Z', K.greyD),
    // screws
    t('translate(-22 14) rotate(-28)', r(-11, -10, 22, 8, 3, K.greyL), p('M-5,-2L5,-2L5,16L0,24L-5,16Z', K.grey), s('M-5,5L5,3M-5,13L5,11', K.greyD, 4)),
    t('translate(12 -2) rotate(24)', r(-11, -10, 22, 8, 3, K.gold), p('M-5,-2L5,-2L5,18L0,26L-5,18Z', K.goldD), s('M-5,5L5,3M-5,13L5,11', K.brown, 4)),
    // nut
    <path d="M22,22L32,16L42,22L42,34L32,40L22,34Z M32,23A5,5 0 1 0 32,33A5,5 0 1 0 32,23Z" fill={K.greyL} fill-rule="evenodd" />,
    // washer
    <path d="M-28,28A9,9 0 1 0 -28,46A9,9 0 1 0 -28,28ZM-28,33A4,4 0 1 1 -28,41A4,4 0 1 1 -28,33Z" fill={K.gold} fill-rule="evenodd" />,
    // pasta. nobody knows
    p('M-12,28L0,33L14,26L14,46L0,40L-12,47Z', K.yellow),
    r(-3, 31, 7, 11, 3, K.gold),
    s('M-36,-14L-36,2', K.white, 6),
  );

const dampMap = () =>
  g(
    o(4, 50, 46, 7, K.blue),
    // three panels, sagging
    p('M-54,-36L-20,-48L-18,30C-24,28 -30,38 -36,34C-42,31 -46,40 -52,36Z', K.greenL),
    p('M-20,-48L18,-36L18,40C12,46 6,36 0,38C-6,40 -12,32 -18,30Z', K.green),
    p('M18,-36L46,-46C58,-42 52,-28 54,-20L52,26C46,24 42,36 36,32C30,29 24,42 18,40Z', K.greenL),
    // the wet part
    p('M-53,14C-40,4 -30,16 -19,8L-18,30C-24,28 -30,38 -36,34C-42,31 -46,40 -52,36Z', K.blue),
    p('M-19,8C-8,0 6,16 18,8L18,40C12,46 6,36 0,38C-6,40 -12,32 -18,30Z', K.blueD),
    p('M18,8C28,0 40,12 53,2L52,26C46,24 42,36 36,32C30,29 24,42 18,40Z', K.blue),
    // route
    s('M-42,-20L-36,-24M-24,-30L-17,-31M-7,-26L-3,-20M1,-9L5,-3', K.cream, 6),
    s('M12,10L28,24M28,10L12,24', K.red, 7),
    // flopped corner
    p('M34,-41.700L46,-46C56,-42 53,-30 54,-20C46,-24 40,-30 34,-41.700Z', K.greyL),
    drop(-34, 45, 8, K.blue), drop(38, 42, 8, K.blue),
  );

const blankCube = () =>
  g(
    p('M-17,-22L23,-3L-17,17L-57,-3Z', '#d9ccff'),
    p('M-57,-3L-17,17L-17,57L-57,37Z', '#b39cf5'),
    p('M-17,17L23,-3L23,37L-17,57Z', K.violetD),
    // it was asked for a comment
    p('M2,-57L48,-57C55,-57 59,-53 59,-47L59,-29C59,-23 55,-19 48,-19L32,-19L16,-4L17,-19L2,-19C-5,-19 -9,-23 -9,-29L-9,-47C-9,-53 -5,-57 2,-57Z', K.ink),
    p('M2,-51L48,-51C51,-51 53,-49 53,-47L53,-29C53,-27 51,-25 48,-25L2,-25C-1,-25 -3,-27 -3,-29L-3,-47C-3,-49 -1,-51 2,-51Z', K.white),
  );

const oldRemote = () =>
  t('translate(3 2) scale(.96)',
    // shouting at someone else's house
    s('M-40,-28C-38,-38 -32,-44 -22,-46M-53,-31C-50,-46 -40,-55 -25,-58', K.red, 6),
    t('rotate(-24) translate(4 4)',
      r(-24, -48, 48, 104, 10, K.ink),
      p('M10,-48L14,-48C20,-48 24,-44 24,-38L24,46C24,52 20,56 14,56L10,56Z', '#120802'),
      // house button
      p('M0,-42L16,-29L11,-29L11,-17L-11,-17L-11,-29L-16,-29Z', K.yellow),
      r(-3.5, -26, 7, 9, 0, K.ink),
      c(-12, -5, 5.5, K.pink), c(1, -5, 5.5, K.blue), c(14, -5, 5.5, K.lime),
      c(-12, 9, 5.5, K.greyL), c(1, 9, 5.5, K.greyL), c(14, 9, 5.5, K.greyL),
      // battery door, held on with tape
      p('M-31,20L30,27L29,44L-32,37Z', K.cardL),
      p('M10,24.700L30,27L29,44L9,41.700Z', K.card),
    ),
  );

const coldChip = () =>
  g(
    // chip
    p('M-20,-50L10,-56L16,44L-14,52Z', K.yellow),
    p('M10,-56L24,-48L28,38L16,44Z', K.goldD),
    p('M-20,-50L10,-56L24,-48L-8,-43Z', '#ffef8f'),
    eye(-9, -24, 8, 2, 2), eye(8, -26, 8, 0, 2),
    s('M-9,-8L-5,-12L-1,-8L3,-12L7,-9', K.ink, 4.5),
    // scarf
    p('M-24,2L24,-4L30,8L28,14L-23,18Z', K.blue),
    p('M14,-3L24,-4L30,8L28,14L16,15Z', K.blueD),
    p('M-20,14L-4,14L-6,48L-12,42L-17,50L-22,43L-28,47Z', K.blue),
    s('M-22,27L-6,27M-24,37L-7,37', K.cream, 5),
    // brr
    s('M-34,-38L-42,-32L-34,-26L-42,-20M38,-38L46,-32L38,-26L46,-20', K.blueD, 5),
    s('M42,20L42,40M33,25L51,35M51,25L33,35', K.blue, 5),
  );

const plantPlastic = () =>
  t('translate(0 4) scale(.93)',
    // stem collapses to the left
    s('M4,14C8,-20 4,-44 -14,-44C-28,-44 -32,-34 -34,-22', '#8a8a2e', 6),
    s('M5,0C10,-20 20,-32 34,-28', '#8a8a2e', 6),
    p('M-34,-26C-22,-20 -22,0 -36,14C-50,2 -50,-18 -34,-26Z', '#a9a13a'),
    p('M-34,-26C-22,-20 -22,0 -36,14C-34,0 -34,-14 -34,-26Z', '#7d7624'),
    p('M-12,-44C-2,-40 0,-22 -10,-8C-22,-18 -22,-36 -12,-44Z', K.green),
    p('M-12,-44C-2,-40 0,-22 -10,-8C-10,-20 -12,-32 -12,-44Z', K.greenD),
    p('M32,-30C48,-28 52,-8 42,6C28,-2 22,-20 32,-30Z', '#a9a13a'),
    p('M32,-30C48,-28 52,-8 42,6C40,-6 38,-18 32,-30Z', '#7d7624'),
    // pot
    p('M-22,18L30,18L24,54L-16,54Z', K.orange),
    p('M14,18L30,18L24,54L10,54Z', K.orangeD),
    r(-28, 10, 64, 12, 4, K.orange),
    p('M16,10L32,10C35,10 36,12 36,14L36,18C36,21 34,22 32,22L16,22Z', K.orangeD),
    // still has the price on it
    s('M6,-14L22,-46', K.brown, 4),
    t('translate(24 -46) rotate(16)', p('M-14,-10L18,-10L18,10L-14,10L-20,0Z', K.pink), s('M-4,-3L-4,3M3,-3L3,3M10,-3L10,3', K.cream, 4)),
    // casualty
    p('M-54,50C-48,38 -32,38 -24,50C-32,56 -46,56 -54,50Z', '#a9a13a'),
  );

const brokenUmbrella = () =>
  t('translate(0 1) rotate(6) scale(.94)',
    s('M0,-42L0,38C0,56 -24,56 -24,42', K.ink, 7),
    s('M-24,42L-24,40', K.orange, 10),
    // loose ribs
    s('M0,-36L26,-14L24,4M0,-34L46,-22L55,-8', K.greyD, 5),
    // good half
    p('M0,-46C-30,-46 -54,-26 -57,4C-48,-5 -38,-5 -30,4C-23,-6 -8,-7 0,2Z', K.violet),
    p('M0,-46C-16,-38 -28,-22 -30,4C-23,-6 -8,-7 0,2Z', '#a784fa'),
    // the half that went the other way
    p('M0,-28C20,-20 48,-28 56,-58C48,-52 40,-50 34,-55C28,-47 18,-46 12,-52C8,-46 4,-45 0,-46Z', K.violetD),
    p('M0,-46C4,-45 8,-46 12,-52C14,-40 10,-32 0,-28Z', K.violet),
    // indoor weather
    drop(20, 24, 10, K.blue), drop(40, 18, 10, K.blue), drop(34, 44, 10, K.blue),
  );

const rockNormal = () =>
  g(
    p('M-54,34L-46,0L-24,-32L10,-42L38,-24L54,10L52,36L30,48L-36,48Z', K.grey),
    p('M10,-42L38,-24L54,10L52,36L30,48L18,18L24,-10Z', K.greyD),
    p('M-46,0L-24,-32L10,-42L24,-10L-10,-14Z', K.greyL),
    p('M18,18L24,-10L54,10L52,36Z', '#7d8b9f'),
    // passed inspection
    t('rotate(-10 -14 18)',
      r(-36, 2, 40, 32, 5, K.lime),
      s('M-26,18L-18,26L-5,10', K.ink, 7),
    ),
  );

const elasticBall = () =>
  g(
    // the one making a run for it
    s('M22,-34C24,-62 58,-56 50,-34C46,-24 36,-20 30,-22', K.pinkD, 6),
    c(-4, 6, 46, K.redD),
    p('M-46,-10C-30,-24 10,-34 32,-22L37,-14C12,-24 -26,-14 -49,2Z', K.blue),
    p('M-50,8C-20,-8 20,-10 41,-2L42,9C16,0 -20,4 -49,19Z', K.yellow),
    p('M-46,26C-10,10 20,14 41,18L36,29C14,22 -10,24 -40,36Z', K.lime),
    p('M-32,-31C-24,0 -14,30 6,51L-6,52C-26,34 -40,6 -41,-22Z', K.orange),
    p('M-10,-40C-6,-6 6,28 26,43L16,48C-6,28 -20,-6 -22,-37Z', K.violet),
    p('M14,-36C20,-12 26,10 38,24L33,34C18,16 8,-12 3,-39.500Z', K.pink),
    p('M-49,-2C-32,20 -4,42 20,46L10,50C-16,46 -38,32 -49,14Z', K.blueD),
    p('M36,-17C20,10 -6,34 -32,42L-24,48C4,40 32,16 42,-4Z', K.red),
  );

const paperHat = () =>
  g(
    // where a head goes
    o(0, 43, 47, 11, K.ink),
    // folded pink newsprint
    p('M-2,-54L46,22L-46,22Z', '#ff9dbf'),
    p('M-2,-54L46,22L10,22Z', K.pinkD),
    s('M-14,-6L-4,-6M-22,5L-6,5', K.ink, 5),
    r(9, -12, 13, 17, 1, '#ff9dbf'),
    // mended
    t('rotate(-24 0 -32)', r(-17, -37, 36, 12, 1, K.yellow)),
    // turned-up brim
    p('M-46,10C-20,19 20,19 46,10L58,40C28,30 -28,30 -58,40Z', '#ffc9dc'),
    p('M20,16C30,15 39,13 46,10L58,40C48,36.5 38,34.5 26,33.5Z', K.pink),
    r(-40, 18, 7, 11, 1, K.ink), r(-28, 18, 7, 11, 1, K.ink), r(-16, 18, 7, 11, 1, K.ink),
    s('M0,23L12,23', K.ink, 5),
    // someone put a tea on it
    <circle cx={35} cy={23} r={7.5} fill="none" stroke={K.brown} stroke-width={4.5} />,
  );

const duck = (x: number, y: number, z: number) =>
  t(`translate(${x} ${y}) scale(${z})`,
    p('M-16,2C-12,8 -6,7 -4,2C-6,-12 14,-16 16,-2C16,4 12,6 12,10C14,24 -12,26 -17,16C-19,12 -19,6 -16,2Z', K.yellow),
    p('M15,-4L25,-1L15,4Z', K.orange), c(7, -4, 3.2, K.ink));
const instructionManual = () =>
  g(
    // open booklet
    p('M-56,-34L0,-26L0,46L-56,36Z', K.blue),
    p('M56,-34L0,-26L0,46L56,36Z', K.blueD),
    p('M-50,-42C-34,-46 -12,-42 0,-34L0,38C-12,30 -34,28 -50,30Z', K.white),
    p('M50,-42C34,-46 12,-42 0,-34L0,38C12,30 34,28 50,30Z', '#d5e6ef'),
    // step 1: a box and a screw
    r(-40, -34, 24, 20, 1, K.card), r(-24, -34, 8, 20, 1, K.cardD),
    s('M-28,-8L-28,2M-33,-3L-23,-3', K.ink, 5),
    r(-37, 6, 18, 6, 2, K.greyD), p('M-32,11L-24,11L-24,19L-28,26L-32,19Z', K.greyD),
    // step 2: a duck, obviously
    s('M12,-26L34,-28M27,-34L35,-28L28,-21', K.red, 6),
    duck(23, 6, 1),
    // parts left over
    <path d="M-41,40L-31,46L-31,56L-41,61L-51,56L-51,46ZM-41,46.5A4.5,4.5 0 1 0 -41,55.5A4.5,4.5 0 1 0 -41,46.5Z" fill={K.gold} fill-rule="evenodd" transform="translate(0 -3)" />,
    t('translate(27 49) rotate(82)', r(-9, -8, 18, 7, 2, K.gold), p('M-4.5,-2L4.5,-2L4.5,13L0,20L-4.5,13Z', K.goldD)),
  );

const clothesPeg = () =>
  g(
    s('M-58,-36C-30,-22 30,-22 58,-36', K.greyD, 6),
    t('translate(0 2)',
      // two legs, hanging off the line
      p('M-20,-46C-8,-50 -2,-44 -2,-34L-2,-10L-3,16L-16,54L-26,52L-22,10Z', K.cardL),
      p('M20,-46C8,-50 2,-44 2,-34L2,-10L3,16L16,54L26,52L22,10Z', K.cardD),
      p('M-7,-30A7,8 0 0 1 7,-30A7,8 0 0 1 -7,-30Z', K.greyD),
      // spring
      r(-27, 8, 54, 8, 4, K.grey), r(-27, 17, 54, 8, 4, K.greyD),
      eye(-11, -8, 8.5, -3, 4), eye(11, -8, 8.5, -5, 4),
    ),
    // where a friend would go
    ghost('M36,-26L52,-30L50,20L40,20Z', K.grey, 4.5),
    ghost('M-36,-26L-52,-30L-50,20L-40,20Z', K.grey, 4.5),
  );

const showerRing = () =>
  g(
    // back of the ring, then the rail through it
    s('M0,-52A29,29 0 0 1 29,-23', K.tealD, 11),
    r(-59, -42, 118, 13, 6, K.greyL), r(-59, -35, 118, 6, 3, K.grey),
    // last of the curtain
    p('M-40,10L40,6C43,16 37,24 42,34L30,30L24,50L12,40L2,57L-10,42L-22,52L-28,38L-42,44C-37,30 -44,22 -40,10Z', K.pink),
    p('M20,7L40,6C43,16 37,24 42,34L30,30L24,50L16,43.500C24,30 16,20 20,7Z', K.pinkD),
    c(0, 16, 8, K.cream),
    duck(-22, 24, 0.7), duck(18, 28, 0.7),
    // front of the ring
    s('M0,16C22,12 29,-6 29,-23', K.tealD, 11),
    s('M0,16C-22,12 -29,-6 -29,-23A29,29 0 0 1 0,-52', K.teal, 11),
    s('M-28,-20C-28,-36 -18,-47 -8,-50', '#6fd8cf', 4.5),
  );

const mugHandle = () =>
  g(
    // still warm
    s('M-38,-38C-46,-45 -31,-48 -38,-56M-20,-38C-28,-45 -13,-48 -20,-56', K.grey, 5),
    // handle
    s('M-6,-14C42,-28 52,-4 46,12C40,32 16,38 -6,30', K.goldD, 17),
    s('M-6,-16C38,-29 48,-6 43,10C38,27 14,33 -6,27', K.gold, 10),
    // all that is left of the mug
    p('M-52,-26L-2,-26L-2,42C-2,48 -5,52 -10,52L-34,52L-28,40L-42,34L-32,20L-50,10L-38,-4L-54,-12Z', K.gold),
    p('M-16,-26L-2,-26L-2,42C-2,48 -5,52 -10,52L-20,52C-16,46 -16,42 -16,36Z', K.goldD),
    p('M-55,-31L0,-31C5,-31 5,-20 0,-20L-49,-20Z', '#ffe08a'),
    // half a cheerful face
    eye(-22, 0, 9, 2, 3),
    s('M-26,20C-22,26 -14,27 -8,21', K.ink, 5),
    // the rest of it
    p('M10,54L22,42L28,55Z', K.gold), p('M36,54L50,40L52,54Z', K.goldD),
  );

const wrongLidTeapot = () =>
  t('translate(-1 1) scale(.95)',
    // handle
    s('M-32,-8C-60,-14 -62,30 -28,30', K.blueD, 11),
    // spout with a chip out of it
    p('M26,18C42,14 38,-14 50,-22L54,-14L57,-20L60,-10C52,4 54,32 26,38Z', K.blueD),
    // body
    p('M-40,14C-40,-12 -22,-24 0,-24C22,-24 40,-12 40,14C40,34 24,46 0,46C-24,46 -40,34 -40,14Z', K.blue),
    p('M12,-23C30,-19 40,-8 40,14C40,34 24,46 0,46C16,42 25,30 25,12C25,-4 21,-16 12,-23Z', K.blueD),
    r(-22, 43, 44, 9, 4, K.navy),
    // borrowed lid, one size up
    t('rotate(-9 0 -26)',
      r(-36, -38, 72, 15, 4, K.pink), r(16, -38, 20, 15, 4, K.pinkD),
      s('M-24,-35L-24,-27M-12,-35L-12,-27M0,-35L0,-27M12,-35L12,-27', K.cream, 5),
      c(0, -46, 10, K.yellow), p('M2,-56A10,10 0 0 1 2,-36A14,14 0 0 0 2,-56Z', K.goldD),
    ),
    // proud
    s('M-24,4C-21,-1 -15,-1 -12,4M2,4C5,-1 11,-1 14,4', K.ink, 5),
    s('M-14,18C-9,25 0,25 6,17', K.ink, 5),
    // bandage
    t('rotate(-30 -22 30)', r(-34, 25, 22, 10, 5, K.cardL), r(-27, 25, 8, 10, 0, K.card)),
  );

const stringShort = () =>
  g(
    // evidence
    t('rotate(-10) scale(.96)',
      r(-56, 10, 112, 34, 4, K.yellow),
      r(-56, 34, 112, 10, 4, K.goldD),
      s('M-46,14L-46,27M-31,14L-31,21M-16,14L-16,27M-1,14L-1,21M14,14L14,27M29,14L29,21M44,14L44,27', K.ink, 5),
    ),
    // how long it was meant to be
    <path d="M10,-20L55,-28" stroke={K.grey} stroke-width={6} stroke-dasharray="9 7" />,
    // the string
    s('M-44,2C-48,-32 -24,-52 -12,-34C-4,-18 -30,-6 -30,-24C-30,-46 4,-50 8,-20', K.redD, 14),
    s('M-45,1C-49,-33 -25,-53 -13,-35C-5,-19 -31,-7 -31,-25C-31,-47 3,-51 7,-21', K.red, 8),
    s('M-44,2L-52,12M-44,2L-42,14M8,-20L2,-8M8,-20L17,-9', K.red, 5.5),
  );

export const JUNK: Record<string, () => JSX.Element> = {
  'wet-bread': wetBread,
  'warm-lettuce': warmLettuce,
  'half-ladder': halfLadder,
  'flat-battery': flatBattery,
  'mystery-key': mysteryKey,
  'one-chopstick': oneChopstick,
  'tangled-cable': tangledCable,
  'dry-pen': dryPen,
  'soup-lid': soupLid,
  'container-nolid': containerNoLid,
  'expired-coupon': expiredCoupon,
  'bent-spoon': bentSpoon,
  'takeaway-sauce': takeawaySauce,
  'tape-end': tapeEnd,
  'jar-of-screws': jarOfScrews,
  'damp-map': dampMap,
  'blank-cube': blankCube,
  'old-remote': oldRemote,
  'cold-chip': coldChip,
  'plant-plastic': plantPlastic,
  'broken-umbrella': brokenUmbrella,
  'rock-normal': rockNormal,
  'elastic-ball': elasticBall,
  'paper-hat': paperHat,
  'instruction-manual': instructionManual,
  'clothes-peg': clothesPeg,
  'shower-ring': showerRing,
  'mug-handle': mugHandle,
  'wrong-lid-teapot': wrongLidTeapot,
  'string-short': stringShort,
};
