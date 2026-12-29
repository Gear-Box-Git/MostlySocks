import type { JSX } from 'preact';
import { K, c, drop, eye, g, o, p, r, s, spark, t } from './junk';

/* Kinda slaps art. Same rules and helpers as junk.tsx. */

const signedPotato = () =>
  t('translate(-2 0) scale(.94)',
    p('M-52,8C-56,-20 -30,-44 0,-42C30,-42 54,-26 53,2C52,30 34,46 4,46C-28,48 -48,34 -52,8Z', '#c08a4e'),
    p('M22,-38C42,-32 54,-18 53,2C52,30 34,46 4,46C26,38 36,22 36,2C36,-16 32,-28 22,-38Z', '#94632f'),
    s('M-30,-24L-24,-26M4,-32L10,-31M-36,20L-31,23M10,36L16,34', '#94632f', 5),
    // autograph
    s('M-38,10C-28,-24 -16,-24 -22,0C-26,16 -36,8 -22,0C-10,-8 -8,8 -2,0C4,-8 4,10 12,0C18,-8 18,8 28,-4', K.ink, 5),
    s('M-26,24C-6,14 14,16 32,12', K.ink, 5),
    // the pen, still out
    t('translate(29 -5) rotate(-52)',
      p('M0,0L9,-5L9,5Z', K.ink), r(8, -9, 26, 18, 3, K.pink), r(8, 1, 26, 8, 3, K.pinkD), r(32, -10, 12, 20, 3, K.ink)),
  );

const sandwichPast = () =>
  t('translate(0 4) scale(.95)',
    // triangle cut, crust up
    p('M-50,40L-4,-36L52,40Z', K.cardD),
    p('M-42,34L-4,-28L42,34Z', '#f6dba6'),
    p('M-4,-36L52,40L34,40L-4,-20Z', K.brown),
    // filling
    p('M-54,32L54,32C58,38 52,43 46,40C40,48 34,38 27,42C20,48 14,38 6,42C-1,48 -8,38 -15,42C-22,48 -29,38 -36,42C-44,46 -56,42 -54,32Z', K.green),
    r(-50, 40, 98, 7, 3, K.red),
    r(-54, 46, 108, 11, 5, K.cardD), r(24, 46, 30, 11, 5, K.brown),
    // hat, tipped low
    t('rotate(-10 -4 -32)',
      p('M-24,-32L-20,-54C-12,-60 -6,-50 -2,-54C4,-60 12,-60 16,-54L20,-32Z', K.navy),
      p('M6,-55C10,-59 14,-57 16,-54L20,-32L8,-32Z', '#1a1436'),
      r(-24, -40, 44, 8, 0, K.pink),
      p('M-40,-34C-24,-28 20,-28 38,-34C34,-22 -34,-22 -40,-34Z', K.navy),
    ),
    // one good eye, one patch
    s('M-27,8L22,-8', K.ink, 4),
    p('M4,-8L20,-8L20,2C20,11 6,11 5,2Z', K.ink),
    eye(-12, 6, 8, 3, 1),
    s('M-14,24L8,20', K.ink, 5),
    s('M-28,20L-20,28M-20,18L-28,27', K.redD, 4),
  );

const tinyTrophy = () =>
  t('translate(0 4) scale(.93)',
    // a chair: you sat in it
    s('M-12,-28L-12,-57M-12,-41L12,-41L12,-28', K.pinkD, 7),
    r(-16, -45, 32, 7, 3, K.pink), r(-16, -58, 8, 14, 3, K.pink),
    s('M-26,-14C-52,-18 -48,12 -18,10M26,-14C52,-18 48,12 18,10', K.goldD, 8),
    p('M-31,-24L31,-24C31,4 20,20 0,20C-20,20 -31,4 -31,-24Z', K.gold),
    p('M12,-24L31,-24C31,4 20,20 0,20C10,12 14,-4 12,-24Z', K.goldD),
    r(-35, -29, 70, 9, 4, '#ffe08a'), r(12, -29, 23, 9, 4, K.gold),
    s('M-14,-4L-6,5L8,-11', K.ink, 7),
    p('M-6,18L6,18L10,32L-10,32Z', K.goldD),
    // plinth far too grand for it
    p('M-26,30L26,30L30,40L-30,40Z', K.violet), p('M14,30L26,30L30,40L16,40Z', K.violetD),
    r(-44, 39, 88, 18, 3, K.violet), p('M22,39L41,39Q44,39 44,42L44,54Q44,57 41,57L22,57Z', K.violetD),
    r(-20, 43, 34, 9, 2, K.cream),
  );

const discoKettle = () => {
  // mirror tiles on a ball: latitude bands, seen square-on
  const R = 38, tiles: JSX.Element[] = [];
  const cols = [K.greyL, K.pink, '#eaf0f5', K.violet, K.blueL, K.greyL, K.blue, '#eaf0f5', K.yellow];
  const at = (la: number, lo: number) => {
    const a = (la * Math.PI) / 180, b = (lo * Math.PI) / 180;
    return `${(-4 + R * Math.cos(a) * Math.sin(b)).toFixed(1)},${(10 + R * Math.sin(a)).toFixed(1)}`;
  };
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 6; i++) {
      const la = -78 + j * 26, lo = -90 + i * 30;
      tiles.push(p(`M${at(la + 2, lo + 3)}L${at(la + 2, lo + 27)}L${at(la + 24, lo + 27)}L${at(la + 24, lo + 3)}Z`, cols[(i * 4 + j * 5) % 9]!));
    }
  return g(
    // handle, spout
    s('M-32,-10C-62,-20 -62,36 -32,30', K.ink, 9),
    p('M20,14C40,12 34,-18 46,-26L58,-18C50,-6 52,34 20,38Z', K.greyD),
    c(-4, 10, 42, K.navy),
    g(...tiles),
    r(-30, 45, 52, 10, 4, K.ink),
    // lid
    p('M-26,-24C-22,-38 14,-38 18,-24Z', K.pink), p('M4,-34.500C11,-33 16,-30 18,-24L6,-24Z', K.pinkD), c(-4, -40, 7, K.ink),
    // light bouncing off
    spark(-42, -40, 14, K.gold), spark(48, 46, 12, K.pink), spark(28, -46, 10, K.violet),
  );
};

const goodStick = () =>
  g(
    // it just has something
    s('M-46,-16L-54,-20M-36,-36L-42,-44M-10,-46L-11,-55M50,14L57,17M36,34L42,42M12,46L13,55', K.gold, 6),
    p('M-52,42L-10,2L-28,-24L-20,-30L0,-7L22,-28L28,-54L38,-52L34,-30L52,-36L55,-28L30,-18L4,12L-42,53C-50,56 -56,48 -52,42Z', '#a8682f'),
    p('M38,-52L34,-30L52,-36L55,-28L30,-18L4,12L-42,53C-45,54 -48,53 -50,51L-2,8L26,-22L33,-53Z', K.brown),
    s('M-30,28L-24,23M-4,2L2,-3', '#e0a566', 5),
    c(-13, 13, 5, K.brown),
    // one leaf, for class
    p('M-24,-27C-42,-24 -48,-38 -42,-50C-28,-50 -20,-40 -24,-27Z', K.green),
    p('M-24,-27C-32,-34 -38,-42 -42,-50C-28,-50 -20,-40 -24,-27Z', K.greenD),
  );

const braveSnail = () =>
  t('translate(3 1) scale(.95)',
    s('M-56,-22L-42,-22M-58,-4L-46,-4M-56,14L-48,14', K.blue, 6),
    // body, leaning into it
    p('M-54,44C-40,40 -30,30 -10,30L18,28C24,20 24,2 32,-8C40,-16 56,-10 55,4C54,24 46,46 22,46L-48,50C-56,50 -58,46 -54,44Z', K.greenL),
    p('M55,4C54,24 46,46 22,46L-48,50C-52,50 -55,49 -55,47L16,40C38,38 42,16 44,-11C51,-10 56,-4 55,4Z', K.green),
    // shell
    c(-8, 2, 35, K.orange),
    p('M10,-28A35,35 0 0 1 -8,37C14,28 22,-4 10,-28Z', K.orangeD),
    s('M-8,4C-4,-4 -16,-10 -21,0C-26,14 -8,24 4,16C20,4 8,-22 -12,-21', K.brown, 6),
    // stalks, blown back
    s('M38,-8L32,-26M46,-8L46,-26', K.green, 6),
    eye(30, -28, 9, 4, 0), eye(47, -28, 9, 4, 0),
    // helmet
    p('M24,-34C24,-60 56,-58 56,-33Z', K.red), p('M42,-53C52,-51 56,-43 56,-33L46,-33C47,-41 46,-47 42,-53Z', K.redD),
    s('M41,15C45,17 49,14 50,10', K.ink, 4.5),
  );

const leftHandedMug = () =>
  g(
    // steam with feelings
    p('M4,-34C-14,-44 -8,-58 4,-51C16,-58 22,-44 4,-34Z', K.pink),
    // handle, on the correct side
    s('M-20,-6C-58,-14 -58,34 -20,30', K.tealD, 12),
    s('M-20,-8C-56,-16 -56,31 -20,27', K.teal, 7),
    p('M-26,-24L46,-24L42,42C41,50 36,54 28,54L-8,54C-16,54 -21,50 -22,42Z', K.teal),
    p('M26,-24L46,-24L42,42C41,50 36,54 28,54L16,54C24,48 25,42 25,34Z', K.tealD),
    r(-30, -30, 80, 12, 6, '#8fe3dc'),
    eye(-6, 2, 9, 1, 0), eye(16, 2, 9, 1, 0),
    p('M-8,18L18,18C18,34 -8,34 -8,18Z', K.ink), p('M-3,27C1,22 9,22 13,27C9,31 1,31 -3,27Z', K.pink),
    // thumbs up
    p('M28,30L32,30L38,16C40,11 47,13 46,19L44,28L54,28C59,28 59,33 57,35C60,38 59,42 56,43C58,47 55,50 52,50L34,50L28,48Z', '#ffd0a0'),
    p('M30,48L34,50L52,50C55,50 58,47 56,43L32,42Z', '#e0a566'),
  );

const velvetBrick = () => {
  const tassel = (x: number, y: number) => g(c(x, y, 6, K.gold), p(`M${x - 5},${y + 3}L${x + 5},${y + 3}L${x + 8},${y + 18}L${x - 8},${y + 18}Z`, K.goldD));
  return t('scale(.92)',
    // cushion-soft brick
    p('M-52,-10L4,-38C8,-40 12,-40 16,-38L52,-20C55,-18 55,-16 52,-14L-2,14C-6,16 -10,16 -14,14L-52,-5C-54,-7 -54,-9 -52,-10Z', '#ff86b8'),
    p('M-54,-6L-8,16L-8,50C-10,51 -12,50 -14,49L-52,30C-54,29 -55,27 -55,24Z', K.pink),
    p('M-8,16L54,-16L55,16C55,19 54,21 52,22L-4,49C-6,50 -7,50 -8,50Z', K.pinkD),
    // it is still a brick
    o(-18, -8, 9, 5, K.pinkD), o(1, -17, 9, 5, K.pinkD), o(20, -26, 9, 5, K.pinkD),
    // buttoned
    c(-42, 10, 4, K.pinkD), c(-20, 21, 4, K.pinkD), c(-31, 27, 4, K.pinkD),
    c(8, 23, 4, '#8f1a4c'), c(28, 13, 4, '#8f1a4c'), c(46, 4, 4, '#8f1a4c'), c(20, 28, 4, '#8f1a4c'), c(38, 18, 4, '#8f1a4c'),
    // piping
    s('M-54,-7L-8,16L54,-16', K.gold, 5),
    tassel(-8, 36), tassel(-52, 10), tassel(52, 2),
  );
};

const hauntedSpoon = () =>
  g(
    // ectoplasm, a small amount
    p('M-44,-2C-50,-22 -38,-32 -40,-50C-30,-46 -26,-42 -22,-36C-18,-46 -8,-50 -4,-59C4,-50 10,-46 14,-37C20,-42 28,-44 38,-52C36,-36 48,-26 45,-6C44,14 28,22 20,30C12,40 22,48 34,46C28,58 2,60 -2,42C-4,32 -40,20 -44,-2Z', '#8fdccf'),
    // wooden spoon
    s('M2,20L2,53', K.brown, 12), s('M0,20L0,53', K.cardD, 7),
    o(2, -8, 32, 34, K.brown), o(-1, -8, 30, 33, K.cardD), o(-1, -9, 23, 26, K.cardL),
    // it says boo, but quietly
    o(-10, -15, 5.5, 8, K.ink), o(9, -15, 5.5, 8, K.ink), o(0, 5, 5, 6, K.ink),
    // little raised hands
    s('M-35,14L-49,8M37,14L51,8', '#4fb8a8', 10),
  );

const cactusHug = () =>
  t('translate(0 2) scale(.94)',
    p('M-22,40L26,40L22,57L-18,57Z', K.orange), p('M12,40L26,40L22,57L10,57Z', K.orangeD),
    // cactus
    s('M-18,14C-40,16 -44,4 -44,-22', K.green, 17), s('M22,14C44,16 47,4 47,-14', K.greenD, 17),
    p('M-20,40L-20,-32C-20,-62 24,-62 24,-32L24,40Z', K.green),
    p('M8,-54C18,-51 24,-44 24,-32L24,40L10,40Z', K.greenD),
    // jumper
    p('M-27,-4L30,-4L30,42L-26,42Z', K.red), p('M12,-4L30,-4L30,42L12,42Z', K.redD),
    s('M-24,14C-38,16 -44,10 -44,0M27,14C40,16 47,10 47,4', K.red, 22),
    r(-55, -8, 23, 9, 4, K.yellow), r(36, -4, 23, 9, 4, K.yellow),
    r(-24, -11, 51, 11, 5, K.yellow), r(-29, 34, 61, 10, 5, K.yellow),
    s('M-22,18L-15,10L-8,18L-1,10L6,18L13,10L20,18L26,12', K.cream, 5),
    // it means well
    s('M-10,-31C-8,-36 -3,-36 -1,-31M7,-31C9,-36 14,-36 16,-31', K.ink, 4.5),
    s('M-3,-22C0,-18 6,-18 9,-22', K.ink, 4.5),
    s('M-13,-54L-19,-59M17,-54L23,-59M-53,-26L-59,-30M56,-20L60,-24', K.greenD, 4),
  );

const gravyBoat = () =>
  g(
    // mast and napkin sail
    s('M0,8L0,-54', K.brown, 6),
    p('M5,-50C28,-44 40,-24 42,-4L5,-4Z', K.pink), p('M26,-37C36,-28 41,-16 42,-4L28,-4C30,-16 30,-26 26,-37Z', K.pinkD),
    p('M-5,-42L-5,-4L-32,-4C-28,-20 -18,-34 -5,-42Z', '#ff9ac6'),
    p('M0,-58L20,-54L0,-47Z', K.red),
    // boat
    s('M-40,8C-60,0 -60,34 -34,30', K.greyD, 8),
    o(2, 6, 44, 8, K.brown),
    p('M-44,4C-30,12 30,12 46,2L58,-4C56,10 48,18 42,24C36,38 20,42 0,42C-24,42 -40,30 -44,4Z', '#e8eef3'),
    p('M22,9C32,8 40,5 46,2L58,-4C56,10 48,18 42,24C36,38 20,42 0,42C16,36 24,26 22,9Z', K.greyL),
    s('M-34,18C-16,24 4,24 16,22', K.blue, 5),
    // gravy over the bow
    p('M46,2L58,-4C59,6 57,14 53,16C48,16 50,8 46,2Z', K.brown),
    // sea
    p('M-58,40C-50,30 -44,30 -38,38C-30,28 -22,28 -16,38C-8,28 0,28 6,38C14,28 22,28 28,38C36,28 44,28 50,36L58,34L52,56L-52,56Z', K.blue),
    s('M-34,48L-20,48M4,48L22,48', K.blueL, 5),
  );

const secondBestHat = () =>
  g(
    o(0, 38, 56, 15, K.tealD),
    o(-2, 34, 55, 13, K.teal),
    p('M-32,34L-38,-44C-20,-52 22,-52 40,-44L32,34C18,42 -18,42 -32,34Z', K.teal),
    p('M16,-49.500C26,-49 34,-47 40,-44L32,34C28,37 20,39 12,40Z', K.tealD),
    o(1, -44, 39, 8, '#59c9c0'),
    p('M-33.5,14C-16,22 18,22 34,14L32,34C18,42 -18,42 -32,34Z', K.navy),
    // silver, technically
    p('M12,24L4,54L15,49L20,58L26,28Z', K.greyD), p('M26,24L36,52L25,50L22,57L18,28Z', K.grey),
    c(21, 10, 21, K.greyL), c(21, 10, 14, K.white),
    s('M15,5C16,-1 27,0 26,7C25,12 18,13 15,18L28,18', K.ink, 5),
  );

const note = (x: number, y: number, f: string) => g(o(x, y, 7, 5.5, f), s(`M${x + 5},${y - 1}L${x + 5},${y - 20}L${x + 14},${y - 14}`, f, 4.5));
const jazzToaster = () =>
  t('translate(-1 3) scale(.93)',
    // toast, in shades
    t('rotate(-7 -16 -28)',
      p('M-36,-36C-38,-52 6,-54 6,-38C6,-32 2,-30 2,-28L2,0L-32,0L-32,-28C-32,-30 -36,-32 -36,-36Z', K.cardD),
      p('M-30,-36C-30,-45 0,-46 0,-37C0,-32 -4,-32 -4,-28L-4,0L-26,0L-26,-28C-26,-32 -30,-32 -30,-36Z', '#f6dba6'),
      s('M-31,-30L1,-30', K.ink, 4), p('M-28,-31L-17,-31L-18,-22C-22,-19 -27,-21 -28,-31ZM-13,-31L-2,-31C-3,-21 -8,-19 -12,-22Z', K.ink),
    ),
    // toaster
    p('M-50,46L-50,6C-50,-8 -44,-14 -32,-14L16,-14C28,-14 32,-8 32,6L32,46Z', K.violet),
    p('M8,-14L16,-14C28,-14 32,-8 32,6L32,46L16,46L16,4C16,-6 14,-11 8,-14Z', K.violetD),
    s('M-34,-9L6,-9', K.navy, 6),
    r(-46, 44, 14, 10, 3, K.ink), r(14, 44, 14, 10, 3, K.ink),
    // sax where the lever should be
    s('M-28,12L-8,12C8,12 4,36 18,36C32,36 32,24 36,10', K.goldD, 11),
    s('M-28,11L-8,11C8,11 4,34 18,34C30,34 30,24 34,10', K.gold, 7),
    p('M26,12L56,-10L58,16L42,22Z', K.gold), p('M56,-10C62,-6 63,10 58,16C52,10 52,-2 56,-10Z', K.goldD),
    c(-14, 24, 4, K.gold), c(-26, 24, 4, K.gold), 
    note(24, -26, K.pink), note(44, -34, K.blueD),
  );

const moonCheese = () =>
  g(
    // crescent with a rind
    p('M20,-53C-22,-58 -54,-32 -54,4C-54,36 -28,57 6,55C26,54 42,44 50,30C24,38 -4,26 -6,-2C-7,-24 4,-42 20,-53Z', K.goldD),
    p('M8,-46C-22,-48 -46,-26 -46,4C-46,32 -24,49 6,48C18,47 29,43 36,38C10,40 -14,24 -15,-2C-15,-20 -6,-36 8,-46Z', K.yellow),
    // craters or holes, scientists disagree
    c(-30, -10, 8, K.goldD), c(-33, -12, 4, K.orangeD), c(-22, 18, 10, K.goldD), c(-25, 16, 5.5, K.orangeD), c(2, 38, 6, K.goldD), c(-18, -32, 4.5, K.goldD), c(-34, 30, 4.5, K.goldD),
    // small landing party
    s('M22,28L22,-6', K.ink, 5),
    p('M23,-8L50,-4L42,4L50,14L23,12Z', K.red),
    o(22, 32, 9, 4, K.orangeD),
    spark(40, -34, 12, K.violet), spark(16, -26, 7, K.blue),
  );

const framedStain = () =>
  g(
    // nail and wire
    s('M-26,-34L0,-52L26,-34', K.brown, 5), c(0, -53, 6, K.ink),
    p('M-54,-38L54,-38L54,54L-54,54Z', K.gold),
    p('M54,-38L54,54L-54,54L-42,42L42,42L42,-26Z', K.goldD),
    // curly corners
    c(-50, -34, 8, K.gold), c(50, -34, 8, K.goldD), c(-50, 50, 8, K.goldD), c(50, 50, 8, K.goldD),
    r(-42, -26, 84, 68, 0, K.white), p('M-42,-26L42,-26L42,-20L-36,-20L-36,42L-42,42Z', '#d8c9ae'),
    // the work
    <path d="M-2,-14A21,21 0 1 0 -2,28A21,21 0 1 0 -2,-14ZM-3,-7A14,14 0 1 1 -3,21A14,14 0 1 1 -3,-7Z" fill="#a8682f" fill-rule="evenodd" />,
    p('M12,14C22,10 28,16 25,22C32,26 24,35 18,31C12,38 2,32 6,25C2,20 6,14 12,14Z', K.brown),
    c(-28, -8, 4, '#a8682f'), c(29, 4, 4.5, K.brown), c(24, -10, 3, '#a8682f'),
    // plaque
    r(-16, 43, 32, 9, 2, K.brown),
  );

const cloudJar = () =>
  g(
    // cork
    p('M-20,-56L20,-56L17,-32L-17,-32Z', K.cardL), p('M8,-56L20,-56L17,-32L6,-32Z', K.cardD),
    // round flask
    p('M-24,-38L24,-38L24,-28C44,-22 54,-4 54,14C54,40 34,55 0,55C-34,55 -54,40 -54,14C-54,-4 -44,-22 -24,-28Z', '#4a86c8'),
    p('M10,-38L24,-38L24,-28C44,-22 54,-4 54,14C54,40 34,55 0,55C26,50 40,34 39,12C38,-6 28,-20 10,-26Z', '#33659e'),
    r(-29, -42, 58, 10, 5, K.blueL),
    // cloud, having a nap
    p('M-32,18C-46,16 -44,-2 -30,-2C-28,-18 -6,-20 0,-9C10,-18 28,-12 26,1C42,0 44,18 30,18Z', K.white),
    p('M26,1C42,0 44,18 30,18L4,18C18,16 26,10 26,1Z', K.greyL),
    s('M-20,4C-18,8 -13,8 -11,4M3,4C5,8 10,8 12,4', K.ink, 4.5),
    o(-3, 12, 3.5, 3, K.ink),
    drop(-24, 32, 8, K.blueL), drop(-4, 40, 8, K.blueL), drop(18, 32, 8, K.blueL),
    s('M-44,2C-42,-8 -38,-14 -32,-18', '#a9cdf0', 5),
  );

const politeAlarm = () =>
  g(
    // legs
    s('M-24,38L-34,54M24,38L34,54', K.ink, 9),
    // bells, wearing mufflers
    t('rotate(-34)', p('M-20,-38C-20,-62 20,-62 20,-38Z', K.gold), r(-24, -42, 48, 9, 4, K.pink)),
    t('rotate(34)', p('M-20,-38C-20,-62 20,-62 20,-38Z', K.goldD), r(-24, -42, 48, 9, 4, K.pinkD)),
    c(0, 4, 42, K.blue),
    p('M14,-35.600A42,42 0 0 1 0,46A46,46 0 0 0 14,-35.600Z', K.blueD),
    c(-1, 4, 32, K.white),
    s('M-1,-23L-1,-22M-28,4L-27,4M25,4L26,4', K.greyD, 6),
    s('M-20,-13C-17,-18 -10,-19 -6,-16M5,-16C8,-19 15,-18 18,-13', K.ink, 4.5),
    c(-12, -4, 5, K.ink), c(10, -4, 5, K.ink), c(-10.5, -6, 1.8, K.white), c(11.5, -6, 1.8, K.white),
    // hands as moustache: twenty past eight, no rush
    s('M-1,10L-19,18M-1,10L15,17', K.ink, 6),
    o(-19, 7, 5, 3.5, '#ff9ac6'), o(18, 7, 5, 3.5, '#ff9ac6'),
    // bow tie
    p('M0,40L-20,29L-20,53ZM0,40L20,29L20,53Z', K.red), r(-6, 34, 12, 13, 4, K.redD),
  );

const busStop = () =>
  g(
    // the ground came too
    p('M-58,34L58,34L50,44L38,46L30,57L14,48L-4,58L-18,48L-36,54L-44,44L-54,44Z', K.brown),
    r(-59, 27, 118, 11, 3, K.grey), r(24, 27, 35, 11, 3, K.greyD),
    // shelter
    r(-48, -26, 60, 54, 0, K.blueL), p('M-6,-26L12,-26L12,28L-36,28Z', '#d6f0f8'),
    r(-52, -28, 8, 56, 0, K.tealD), r(8, -28, 8, 56, 0, K.tealD),
    p('M-58,-38L18,-42L22,-26L-58,-26Z', K.teal), p('M2,-41.200L18,-42L22,-26L6,-26Z', K.tealD),
    // bench
    r(-38, 6, 40, 8, 2, K.orange), s('M-32,14L-32,26M-4,14L-4,26', K.orangeD, 5),
    // sign
    r(34, -30, 7, 58, 0, K.ink),
    r(18, -58, 40, 36, 7, K.yellow), p('M48,-58L51,-58Q58,-58 58,-51L58,-29Q58,-22 51,-22L48,-22Z', K.goldD),
    r(24, -51, 27, 19, 4, K.ink), r(28, -47, 8, 7, 1, K.yellow), r(39, -47, 8, 7, 1, K.yellow),
    c(31, -31, 4, K.ink), c(44, -31, 4, K.ink),
  );

const ceremonialSponge = () =>
  g(
    // cushion
    p('M-46,22C-20,14 20,14 46,22C54,16 58,22 54,28C50,34 50,40 54,46C57,53 52,56 46,52C20,58 -20,58 -46,52C-52,56 -57,53 -54,46C-50,40 -50,34 -54,28C-58,22 -54,16 -46,22Z', K.red),
    p('M22,17C32,18 40,20 46,22C54,16 58,22 54,28C50,34 50,40 54,46C57,53 52,56 46,52C38,54 28,55.5 18,56C28,44 30,30 22,17Z', K.redD),
    c(-52, 50, 6, K.gold), c(52, 50, 6, K.gold), c(-52, 24, 6, K.gold), c(52, 24, 6, K.gold),
    // sponge
    p('M-42,-22C-42,-30 -36,-30 -30,-29C-14,-33 10,-31 30,-30C40,-31 43,-28 42,-20C39,-6 42,10 42,20C42,28 36,28 28,27L-30,28C-40,29 -42,26 -42,18C-39,4 -42,-8 -42,-22Z', '#ff9ac6'),
    p('M26,-30L30,-30C40,-31 43,-28 42,-20C39,-6 42,10 42,20C42,28 36,28 28,27L22,27C28,10 24,-14 26,-30Z', K.pink),
    p('M-42,-22C-42,-30 -36,-30 -30,-29C-14,-33 10,-31 30,-30C40,-31 43,-28 42,-20L41.5,-15L-41,-15Z', K.green),
    o(-28, 0, 6, 5, K.pinkD), o(-32, 17, 4, 4, K.pinkD), o(33, 16, 5, 5, K.pinkD), o(12, 17, 5, 4, K.pinkD), o(28, -4, 5, 4, K.pinkD),
    // sash of office
    p('M-24,-31L-8,-32L20,27.300L3,27.600Z', K.blueD),
    p('M-2,0L6,10L14,0Z', K.yellow), c(6, 14, 11, K.gold), spark(6, 14, 8, K.cream),
    // for services to washing-up
    c(-38, -44, 7, K.blueL), c(-22, -50, 5, K.blue), c(38, -46, 8, K.blueL), c(22, -42, 4.5, K.blue),
  );

const lampLegs = () =>
  g(
    // light
    p('M-34,-12L34,-12L50,16L-50,16Z', '#ffe97a'),
    // legs, crossed at the ankle
    s('M-7,-4L-12,18L14,46', K.violetD, 10), s('M8,-4L16,18L-10,46', K.violet, 10),
    s('M11,8L17,7M9,30L15,35M-1,40L5,45', K.cream, 4.5),
    // sensible shoes
    p('M-16,42L-4,46L-6,56L-34,56C-36,48 -26,48 -16,42Z', K.red), p('M20,42L8,46L10,56L38,56C40,48 30,48 20,42Z', K.redD),
    s('M-34,56L-6,56M10,56L38,56', K.cream, 4),
    // shade
    p('M-20,-56L20,-56L40,-14L-40,-14Z', K.pink), p('M6,-56L20,-56L40,-14L18,-14Z', K.pinkD),
    s('M-38,-12L-38,-6M-26,-12L-26,-6M-14,-12L-14,-6M-2,-12L-2,-6M10,-12L10,-6M22,-12L22,-6M34,-12L34,-6', K.gold, 6),
    // pull cord
    s('M30,-10L30,8', K.brown, 4), c(30, 11, 5, K.orange),
  );

const pocketShed = () =>
  g(
    // shed
    p('M-26,-24L22,-24L22,14L-26,14Z', K.card), p('M8,-24L22,-24L22,14L8,14Z', K.cardD),
    s('M-14,-16L-14,6', K.cardD, 4),
    p('M-36,-20L-4,-56L32,-24L25,-17L-3,-43L-28,-14Z', K.redD), p('M-36,-20L-4,-56L-3,-43L-28,-14Z', K.red),
    p('M-23,-20L-3.5,-41L19,-21L19,-18L-23,-18Z', K.card),
    c(-3, -26, 6, K.blueL),
    r(-8, -14, 14, 24, 1, K.brown), c(2, 0, 2.5, K.yellow),
    // rake, brought along
    s('M37,20L37,-44', K.brown, 5), s('M28,-52L28,-42L46,-42L46,-52M37,-52L37,-42', K.greyD, 4.5),
    // pocket
    p('M-48,2L48,2L48,38L0,58L-48,38Z', '#3f72c4'), p('M22,2L48,2L48,38L0,58L22,38Z', '#2c549a'),
    r(-52, -4, 104, 14, 3, '#5a8ee0'),
    s('M-39,18L-39,24M-39,31L-33,36M-24,40L-18,43M-8,46L-1,49M8,46L15,43M24,39L30,36M39,32L39,26M39,18L39,17', K.gold, 4),
    c(0, 3, 5, K.gold),
  );

const gooseInvoice = () =>
  g(
    // paper
    t('translate(2 -13) rotate(6 14 14)',
      p('M-14,-24L52,-24L52,52L44,46L36,54L28,46L20,54L12,46L4,54L-4,46L-14,52Z', K.blueL),
      p('M40,-24L52,-24L52,52L44,46L40,50Z', '#74c4de'),
      s('M-4,-10L10,-10M24,-10L32,-10M-4,2L14,2M24,2L32,2', K.navy, 5),
      // signed, in full
      p('M15,42L8,26L-3,16L9,18L15,6L21,18L33,16L22,26Z', K.orange), s('M15,36L15,43', K.orange, 6),
    ),
    // goose, collecting
    p('M-56,56L-56,20C-56,6 -44,6 -42,-8C-42,-14 -48,-20 -48,-32C-48,-48 -36,-56 -24,-55C-10,-54 -4,-44 -5,-34C-6,-22 -20,-18 -20,-6C-20,12 -10,20 -14,56Z', '#e8eef3'),
    p('M-20,-55C-8,-53 -4,-44 -5,-34C-6,-22 -20,-18 -20,-6C-20,12 -10,20 -14,56L-28,56C-22,30 -36,14 -32,-8C-30,-20 -18,-24 -17,-38C-17,-46 -18,-50 -20,-55Z', K.greyL),
    p('M-8,-44L20,-36C24,-34 23,-30 19,-29L-9,-27Z', K.orange), p('M-8,-34L22,-33C22,-30 21,-29 19,-29L-9,-27Z', K.orangeD),
    c(-20, -40, 4.5, K.ink), s('M-30,-50L-14,-47', K.ink, 4.5),
    p('M-49,4L-18,4L-20,14L-54,14Z', K.red), p('M-44,10L-34,10L-32,30L-39,38L-46,30Z', K.redD),
  );

const emergencyTrifle = () =>
  t('translate(-1 0) scale(.96)',
    // case
    r(-54, -54, 92, 110, 8, K.red), p('M22,-54L30,-54Q38,-54 38,-46L38,48Q38,56 30,56L22,56Z', K.redD),
    r(-45, -34, 74, 80, 3, '#d6f0f8'),
    s('M-34,-44L-24,-44M-13,-44L-3,-44M8,-44L18,-44', K.cream, 6),
    // trifle
    p('M-12,28L-4,28L0,40L-16,40Z', K.greyD), r(-26, 38, 36, 6, 3, K.greyD),
    p('M-39,-8L23,-8L19,14C16,26 6,30 -8,30C-22,30 -32,26 -35,14Z', K.pink),
    p('M-37.5,2L21.5,2L19,14L-35,14Z', K.yellow),
    p('M-35,14L19,14C16,26 6,30 -8,30C-22,30 -32,26 -35,14Z', K.redD),
    p('M-40,-6C-42,-16 -30,-18 -26,-14C-24,-24 8,-24 10,-14C16,-18 26,-16 24,-6Z', K.white),
    s('M-28,-4L-26,-4M6,-10L8,-9', K.blue, 5), 
    c(-8, -23, 7, K.red), s('M-8,-28C-6,-32 -3,-33 0,-33', K.greenD, 4),
    // glass glint
    s('M14,36L23,24', K.white, 6),
    // hammer
    s('M49,-18L49,40', K.brown, 7), r(38, -32, 22, 16, 3, K.ink), 
  );

const mapOfHere = () =>
  g(
    // small flat square of world
    p('M-56,24L-4,2L56,22L4,50Z', K.greenL),
    p('M-56,24L4,50L4,58L-56,32Z', K.green), p('M4,50L56,22L56,30L4,58Z', K.greenD),
    p('M-30,13L-14,6.500L38,31L22,40Z', '#e9f7b8'),
    p('M14,8L30,13.300L10,24L-6,17Z', K.blue),
    // your feet, for scale
    o(3, 27, 17, 7, K.greenD),
    // enormous pin
    p('M3,28C-8,8 -30,-6 -30,-26A33,31 0 0 1 36,-26C36,-6 14,8 3,28Z', K.red),
    p('M14,-55A33,31 0 0 1 36,-26C36,-6 14,8 3,28C6,8 20,-6 20,-28C20,-40 18,-48 14,-55Z', K.redD),
    c(3, -26, 19, K.white),
    // you, here
    p('M-9,-31L15,-31L13,-12L-7,-12Z', K.card), p('M7,-31L15,-31L13,-12L6,-12Z', K.cardD),
    p('M-9,-31L-14,-37L-2,-34L3,-31ZM15,-31L20,-37L8,-34L3,-31Z', K.cardL),
    c(-2, -23, 2.6, K.ink), c(6, -23, 2.6, K.ink),
  );

export const SLAPS: Record<string, () => JSX.Element> = {
  'signed-potato': signedPotato,
  'sandwich-past': sandwichPast,
  'tiny-trophy': tinyTrophy,
  'disco-kettle': discoKettle,
  'good-stick': goodStick,
  'brave-snail': braveSnail,
  'left-handed-mug': leftHandedMug,
  'velvet-brick': velvetBrick,
  'haunted-spoon': hauntedSpoon,
  'cactus-hug': cactusHug,
  'gravy-boat-sail': gravyBoat,
  'second-best-hat': secondBestHat,
  'jazz-toaster': jazzToaster,
  'moon-cheese': moonCheese,
  'framed-stain': framedStain,
  'cloud-jar': cloudJar,
  'polite-alarm': politeAlarm,
  'bus-stop': busStop,
  'ceremonial-sponge': ceremonialSponge,
  'lamp-legs': lampLegs,
  'pocket-shed': pocketShed,
  'goose-invoice': gooseInvoice,
  'emergency-trifle': emergencyTrifle,
  'map-of-here': mapOfHere,
};
