import { halftone, move, oval, petal, rect, roundRect, spot } from './kit.js';

// A clinic in a small town. The doctor bends down and listens to a little
// girl's heart; behind the two of them hangs one big heart with a pulse in it.
//
// Paths that are joined into one shape all run clockwise. Two that run against
// each other would cut a hole where they overlap.

// ---- Colours that suit the clothes ----
const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const bright = (hex) => {
  const [r, g, b] = channels(hex);
  return r * 0.3 + g * 0.59 + b * 0.11;
};
const reddish = (hex) => channels(hex)[0] - channels(hex)[1] > 120;

// Both stand in front of a red heart: a bright frock and a cool sari show best.
function clothes(p) {
  const frock = [p.pop, p.pop2].sort((a, b) => bright(b) - bright(a)).find((c) => bright(c) > 150) ?? p.mid;
  const sari = [p.pop, p.pop2, p.strong].find((c) => c !== frock && !reddish(c));
  return { frock, sari };
}

// ---- The room ----
function room(pen, p) {
  // A pale wall that glows behind the heart.
  pen.fill(p.light, rect(-12, -12, 124, 124));
  pen.fill(p.mid, rect(-12, -12, 124, 124), 0.62);
  pen.dot(p.light, 50, 46, 60, 0.35);
  pen.dot(p.light, 50, 46, 50, 0.4);
  pen.dot(p.light, 50, 46, 40.5, 0.6);
  // The lower half has the dark oil paint of every clinic here.
  pen.fill(p.strong, rect(-12, 60, 124, 26));
  pen.fill(p.deep, rect(-12, 60, 124, 26), 0.78);
  pen.fill(p.mid, rect(-12, 59, 124, 1));
  pen.line(p.mid, 0.35, 'M-12 61.4L112 61.4', 0.6);
  // A tiled floor.
  pen.fill(p.deep, rect(-12, 84, 124, 30));
  let joints = 'M-12 86.6L112 86.6';
  for (let i = -6.5; i < 7; i += 1) joints += `M${50 + i * 9} 84L${50 + i * 13} 94`;
  pen.line(p.strong, 0.3, joints, 0.4);
}

// A neem twig: leaves like small sickles, one after the other along the stalk.
const SICKLE = 'M0 0C2.2 -2.6 6.4 -2.7 11 1.7C7.2 1.9 2.8 2.2 0 0Z';

function windowOnTheLeft(pen, p) {
  pen.fill(p.light, rect(-12, 11, 23.6, 44));
  const leaves = [[-3, 13.4, 74], [-1.4, 17, 28], [-0.8, 20.6, 98], [0.2, 24, 34], [0.6, 27.6, 104], [1.6, 30.6, 62]]
    .map(([x, y, turn], i) => move(SICKLE, { x, y, turn, size: 0.72 - i * 0.04 }))
    .join('');
  pen.fill(p.leaf, leaves, 0.4);
  pen.line(p.leaf, 0.5, 'M-5 9C-1.4 16 0.4 23 1.8 31', 0.4);
  // The wooden frame with its iron bars, and the sill.
  const bars = [21.6, 28.6, 35.6, 42.6].map((y) => rect(-12, y, 20, 0.8)).join('');
  pen.fill(p.brown, rect(-12, 13, 20, 2) + rect(8, 13, 1.8, 39) + rect(-12, 50, 20, 2) + bars, 0.55);
  pen.fill(p.light, rect(-12, 52, 24.2, 2.6));
  pen.fill(p.deep, rect(-12, 54.6, 23.4, 0.9), 0.12);
}

function curtain(pen, p) {
  const cloth = 'M90 10L112 10L112 80Q109.8 82.4 107 80Q104.2 82.4 101.4 80Q98.6 82.4 95.8 80Q93 82.4 89 80C90.6 60 90.6 30 90 10Z';
  pen.fill(p.light, cloth);
  pen.fill(p.mid, cloth, 0.75);
  pen.line(p.strong, 0.4, 'M93.2 12C93.8 40 93.4 60 92.8 78M97.2 12C97.6 40 97.6 60 97 78M101.2 12C101.4 40 101.4 60 101.4 78', 0.35);
  pen.line(p.strong, 1, 'M88.6 9.4L112 9.4', 0.5);
}

function clock(pen, p, random) {
  const [x, y] = [71, 10.3];
  const mark = (r, angle) => spot(x, y, r, angle).map((n) => n.toFixed(2)).join(' ');
  pen.dot(p.strong, x, y, 6.2, 0.5);
  pen.dot(p.light, x, y, 5.2);
  let ticks = '';
  for (let i = 0; i < 12; i += 1) ticks += `M${mark(4.4, i * 30)}L${mark(i % 3 ? 3.9 : 3.5, i * 30)}`;
  pen.line(p.deep, 0.3, ticks, 0.5);
  // Half past something: the hour changes with the name. Never five or six,
  // when the two hands lie on each other.
  const hour = [1, 2, 3, 4, 7, 8, 9, 11][Math.floor(random() * 8)];
  pen.line(p.deep, 0.6, `M${mark(2.2, hour * 30 - 75)}L${x} ${y}L${mark(3, 90)}`, 0.75);
}

// Snake plant: stiff upright swords with a yellow edge, each on its own foot.
const SWORDS = [
  [20.9, 10.6, -97, 5.8, 1.9],
  [25.2, 10.6, -82, 5, 1.8],
  [21.9, 10.6, -93, 8, 2.1],
  [24.3, 10.6, -86, 7, 2],
  [23.1, 10.6, -90, 9.2, 2.2],
];

function shelf(pen, p, sari) {
  pen.fill(p.brown, rect(17.4, 14.8, 28, 1.3), 0.8);
  SWORDS.forEach(([x, y, turn, length, width]) => {
    pen.fill(p.gold, petal(x, y, turn, length, width, 0.42));
    pen.fill(p.leaf, petal(x, y, turn, length - 0.7, width - 0.7, 0.42));
  });
  pen.fill(p.brown, 'M19.4 10.2L26.6 10.2L26.4 11.8L25.8 11.8L25.2 14.8L20.8 14.8L20.2 11.8L19.6 11.8Z');
  pen.fill(p.umber, 'M20.2 11.8L25.8 11.8L25.6 12.5L20.4 12.5Z', 0.6);
  // Syrup, cotton wool in tinted glass, spirit.
  const glass = roundRect(35.2, 8.8, 4.4, 6, 0.8);
  const cotton = [[36.35, 12, 0.7], [37.6, 12.1, 0.75], [38.55, 12.2, 0.6], [37.1, 10.95, 0.8], [38.2, 11.1, 0.6]]
    .map(([x, y, r]) => oval(x, y, r))
    .join('');
  pen.fill(p.coffee, rect(30.2, 5.4, 2, 2.4) + roundRect(29, 7.4, 4.4, 7.4, 0.9), 0.7);
  pen.fill(p.mid, roundRect(29.8, 4.2, 2.8, 1.8, 0.4));
  pen.fill(p.light, rect(29, 9.8, 4.4, 3) + glass);
  pen.line(p.mid, 0.35, 'M30 10.8L32.4 10.8M30 11.8L31.6 11.8', 0.8);
  pen.fill(p.mid, glass, 0.6);
  pen.fill(p.light, roundRect(35.65, 12.1, 3.5, 2.25, 0.55) + cotton);
  pen.fill(p.strong, roundRect(35, 7.2, 4.8, 1.8, 0.4), 0.55);
  pen.fill(sari, rect(42, 6.4, 1.4, 2) + roundRect(41.2, 8.2, 3, 6.6, 0.7), 0.55);
}

// ---- The heart ----
const HEART =
  'M50 82C43.5 74.5 17 60.5 17 39.6C17 29.4 24.6 22 34 22C41.6 22 47.6 26 50 32' +
  'C52.4 26 58.4 22 66 22C75.4 22 83 29.4 83 39.6C83 60.5 56.5 74.5 50 82Z';
const HEART_LIGHT =
  'M34 22C24.6 22 17 29.4 17 39.6C17 60.5 43.5 74.5 50 82C45 72 22 58 22 39.6C22 31 26.4 24.4 34 22Z';
const HEART_SHADE =
  'M66 22C75.4 22 83 29.4 83 39.6C83 60.5 56.5 74.5 50 82C53 72 75 58 75 39.6C75 31 71.6 24.8 66 22Z';
const PULSE =
  'M18.4 41L19.8 41C20.8 38.8 22.8 38.8 23.8 41L45 41L46.2 43.6L48.4 34.4L51.4 53.4L53.6 41L56 41' +
  'C57.4 37.6 60 37.6 61.4 41L75 41C76 39 78 39 79 41L81.6 41';

function heart(pen, p) {
  pen.fill(p.kumkum, HEART);
  pen.fill(p.light, HEART_LIGHT, 0.16);
  pen.fill(p.deep, HEART_SHADE, 0.2);
  pen.line(p.light, 1.5, PULSE);
  // Its two ends are cut off flush with the edge of the heart.
  pen.fill(p.light, rect(17.06, 40.25, 1.6, 1.5) + rect(81.34, 40.25, 1.6, 1.5));
}

// ---- Heads, turned a little to the right, around the middle of the face ----
const HER_HAIR =
  'M-0.8 -8.1C2.6 -8.2 5.6 -6.4 5.5 -2.2L0 -2L-2.8 3.6C-3.2 5.6 -4.4 6.4 -5.6 5.6C-7.2 4.2 -7.9 1.6 -7.9 -1.2C-7.9 -5.2 -5 -8 -0.8 -8.1Z';
const HER_FACE =
  'M-3.2 -1.2C-2.6 -3.2 -0.4 -4.6 2 -5.7C3.8 -5 5.2 -3.8 5.6 -1.8C5.9 0.2 5.8 1.8 5.3 3.2C4.7 5.2 3.3 6.9 1.6 6.9C-0.6 6.9 -2.8 5.2 -3.5 2.6Z';

function doctorHead(pen, p, x, y, turn, size) {
  const put = (d) => move(d, { x, y, turn, size });
  const line = (color, width, d, opacity) => pen.line(color, width * size, put(d), opacity);
  // A low bun with a string of jasmine round it.
  pen.fill(p.deep, put(oval(-8.6, 3.5, 3.1)) + put(HER_HAIR));
  line(p.light, 1.3, 'M-7.8 -0.4C-6.1 1.1 -5.8 4.3 -6.5 6.6C-7 7.9 -7 8.6 -6.9 9.5');
  pen.beads(p.light, 1.45 * size, 1.3 * size, put('M-7.7 -0.9C-5.6 0.8 -5.2 4.4 -6.1 6.8C-6.5 8 -6.5 8.8 -6.4 9.8') + put('M-7.9 0C-6.6 1.4 -6.3 4.2 -7 6.4C-7.5 7.8 -7.5 8.6 -7.4 9.4'));
  line(p.mid, 0.28, 'M1 -6.4C-1.8 -6.8 -4.8 -5.2 -6 -2.4M0 -5.4C-2.4 -4.9 -4.2 -3.6 -4.8 -1.4M-10.5 2.9C-10.1 1.9 -9.2 1.5 -8.3 1.7M-10.3 4.7C-9.5 5.6 -8.6 5.6 -7.8 5.1', 0.45);
  pen.fill(p.brown, put(HER_FACE));
  pen.fill(p.brown, put(oval(-3.9, 1.1, 1.2, 1.7)));
  line(p.umber, 0.32, 'M-4.4 0.5C-3.7 0.1 -3.3 0.9 -3.9 1.6');
  // Closed eyes, brows, nose and a quiet smile.
  pen.fill(p.kumkum, put(oval(-0.6, 3.5, 1.25, 0.8)) + put(oval(4.7, 3.2, 0.5, 0.7)), 0.25);
  pen.fill(
    p.deep,
    put('M-1.7 1C-1 -1.3 1.1 -1.3 1.8 1C1 -0.3 -0.9 -0.3 -1.7 1ZM3.2 0.9C3.6 -1.2 4.8 -1.2 5.2 0.7C4.7 -0.3 3.9 -0.3 3.2 0.9Z') +
      put('M-1.7 -1.7C-0.8 -2.9 0.8 -3 1.8 -2.4C0.8 -2.5 -0.7 -2.3 -1.7 -1.7ZM3.4 -2.5C4.2 -3 5 -2.7 5.3 -1.9C4.8 -2.3 4.2 -2.5 3.4 -2.5Z') +
      put('M0.9 4.5C1.6 5.9 3.2 5.9 4.1 4.3C3.3 5 1.8 5.1 0.9 4.5Z'),
  );
  line(p.deep, 0.3, 'M-1.6 0.8L-2.4 0.7M-1.3 0.2L-2 -0.2M5.1 0.5L5.5 0.3');
  line(p.umber, 0.3, 'M3.1 1.7C3.3 2.2 3.8 2.7 3.5 3C3.3 3.2 2.9 3.1 2.7 3');
  pen.fill(p.kumkum, put(oval(2.5, -3.6, 0.65)));
  // An earring and a nose stud.
  pen.fill(p.gold, put(oval(-4.4, 3, 0.5)) + put('M-4.7 3.5L-4.1 3.5L-3.6 4.9Q-4.4 5.3 -5.2 4.9Z') + put(oval(2.75, 2.7, 0.36)));
}

const GIRL_HAIR =
  'M-0.8 -7.3C2.6 -7.4 5.5 -5.8 5.2 -1.6L0 -1L-4.6 4.6C-6.2 3.6 -7 1.6 -7.1 -0.8C-7.2 -4.4 -4.9 -7.2 -0.8 -7.3Z';
const GIRL_FACE =
  'M-3.4 -0.8C-2.8 -2.8 -0.6 -4.2 1.8 -5C3.6 -4.4 5 -3.2 5.4 -1.2C5.8 0.6 5.9 2 5.4 3.2C4.8 5 3 6 1.2 6C-1 6 -3.2 4.8 -3.8 2.4Z';
const BOW =
  'M-6.4 2.2C-6.8 3.2 -7.6 3.8 -8.6 3.8C-9.6 3.8 -10.4 2.2 -10 0.8C-9.6 -0.2 -7.6 0.2 -6.4 2.2Z' +
  'M-6.4 2.2C-6 0.6 -5 -0.6 -4.2 -0.4L-4 3.6C-5 3.8 -6 3.2 -6.4 2.2Z';

// A plait folded up on itself, the way girls wear it to school.
function foldedPlait(x, y, width, links) {
  let d = '';
  for (let i = 0; i < links; i += 1) {
    d +=
      oval(x - width * 0.27, y + i * 1.3, width * 0.36, 0.98) +
      oval(x + width * 0.27, y + 0.5 + i * 1.3, width * 0.36, 0.98);
  }
  return d + oval(x, y + links * 1.3, width * 0.42, 1.1);
}

function girlHead(pen, p, x, y, turn, size, bow) {
  const put = (d) => move(d, { x, y, turn, size, flip: true });
  const line = (color, width, d, opacity) => pen.line(color, width * size, put(d), opacity);
  pen.fill(p.deep, put(foldedPlait(5.3, 2.4, 3, 4)) + put(GIRL_HAIR) + put(foldedPlait(-6.7, 2.6, 3.3, 5)));
  line(p.mid, 0.28, 'M1 -5.8C-1.6 -6.2 -4.2 -4.8 -5.4 -2M0 -4.8C-2.2 -4.4 -4 -3 -4.8 -0.8M-6.7 5L-6.7 9', 0.45);
  pen.fill(p.brown, put(GIRL_FACE));
  // The ribbon, tied behind the ear.
  pen.fill(bow, put(BOW) + put(oval(-6.5, 2.2, 0.85)));
  line(p.deep, 0.28, 'M-7.1 2.4L-8.6 1.9M-7.1 1.9L-8.2 1.2', 0.4);
  pen.fill(p.brown, put(oval(-4.1, 1.6, 1.1, 1.5)));
  line(p.umber, 0.32, 'M-4.5 1.1C-3.9 0.7 -3.6 1.4 -4.1 2');
  // Wide eyes and a laugh: the chest piece is cold.
  pen.fill(p.kumkum, put(oval(-0.9, 3.2, 1.25, 0.85)) + put(oval(4.7, 3, 0.6, 0.75)), 0.25);
  pen.fill(
    p.deep,
    put(oval(0.5, 0.9, 0.7, 0.92)) +
      put(oval(4, 0.9, 0.6, 0.86)) +
      put('M-1 -1.2C-0.2 -2.2 1 -2.3 1.7 -1.7C0.9 -1.8 -0.2 -1.7 -1 -1.2ZM3.2 -1.7C4 -2.3 4.8 -2 5.1 -1.3C4.6 -1.7 3.9 -1.8 3.2 -1.7Z') +
      put('M0.8 3.9C1.7 4.2 2.9 4.2 3.8 3.7C3.6 5 2.9 5.5 2.2 5.4C1.5 5.4 0.9 4.8 0.8 3.9Z') +
      put(oval(2.3, -2.8, 0.42)),
  );
  pen.fill(p.light, put(oval(0.74, 0.5, 0.24)) + put(oval(4.22, 0.5, 0.21)) + put('M1.1 4.02C1.9 4.22 2.8 4.2 3.5 3.9L3.3 4.5C2.7 4.7 1.9 4.7 1.3 4.5Z'));
  line(p.umber, 0.3, 'M2.7 1.9C2.9 2.3 3.3 2.6 3 2.8C2.8 3 2.5 3 2.3 2.8');
}

// ---- The girl on the revolving stool ----
const FROCK =
  'M64.8 51.2C61.4 51.6 58.8 53.2 58.7 56.8C58.7 58.2 60 58.8 61.4 58.8L61.5 63.6C60.4 66 56.6 67.6 55.4 70.6' +
  'C54.8 72.4 55 74.4 55.4 75.6C62 76.6 72 76.8 78.6 75.6C79 71.6 76 67.6 74 63.8L74.8 55C74.6 52.8 73 51.6 70.6 51.2L65.4 53.4L64.6 51.2Z';
// A leg that hangs down from the seat, around the ankle, toes to the left.
const LEG =
  'M-1.3 -10L1.35 -10L1.35 -0.6C1.5 0.8 1.5 1.6 1 2.2C0.2 2.9 -1.6 3 -2.8 3.4C-4 3.8 -5.4 3.9 -5.7 3.2C-5.9 2.6 -5 2.2 -4 1.6C-2.6 0.8 -1.5 -0.2 -1.3 -1.6Z';
const SLIPPER = 'M-2.6 -0.2C-2.5 -0.9 -1.4 -1 -0.4 -0.8C0.8 -0.6 1.6 -0.8 2.2 -0.6C3 -0.4 3 0.5 2.2 0.7C1.4 0.9 0.6 0.7 -0.4 0.8C-1.6 1 -2.7 0.7 -2.6 -0.2Z';
const COLLAR =
  'M64.7 50.5C64.8 51.6 65 52.5 65.4 53.4C64.4 54.7 62.9 54.8 61.7 54C61.5 52.4 62.6 51 64.7 50.5Z' +
  'M70.6 50.5C73.2 51 74.1 52.7 73.4 54.3C71 55.4 67.6 55.2 65.4 53.4C67.4 52.7 69.3 51.7 70.6 50.5Z';
// An arm from the elbow to the fingertips, lying along the x axis.
const LAP_ARM =
  'M0 -1.3L6 -1.05C6.8 -1.3 7.6 -1.6 8.6 -1.5L9 1.5C7.8 1.8 6.8 1.5 6 1.1L0 1.3Z' +
  'M6.2 -1C7 -1.9 8 -2.6 9.2 -2.8C9.9 -2.9 10.2 -2.2 9.6 -1.9C9 -1.6 8.8 -1.3 8.6 -0.9Z' +
  roundRect(8, -1.5, 3, 0.86, 0.43) +
  roundRect(8, -0.7, 3.4, 0.86, 0.43) +
  roundRect(8, 0.1, 3.2, 0.86, 0.43) +
  roundRect(7.8, 0.86, 2.6, 0.8, 0.4);

function girl(pen, p, frock, sari) {
  // A steel column with a screw thread, and the seat.
  const column = rect(67.3, 78, 2.2, 22) + roundRect(66.2, 77.6, 4.4, 1.8, 0.5);
  pen.fill(p.light, column);
  pen.fill(p.deep, column, 0.3);
  pen.fill(p.deep, rect(68.7, 79.4, 0.8, 20.6), 0.2);
  pen.line(p.deep, 0.35, 'M67.5 81.2L69.3 80.6M67.5 82.4L69.3 81.8M67.5 83.6L69.3 83M67.5 84.8L69.3 84.2', 0.35);
  pen.fill(p.umber, roundRect(57.4, 74.6, 22, 3.6, 1.6));

  // Her slippers wait on the floor. Bare feet with silver anklets.
  const slippers = [{ x: 51.6, y: 87.7, turn: -7 }, { x: 53.8, y: 89.5, turn: -3 }];
  pen.fill(p.mid, slippers.map((place) => move(SLIPPER, place)).join(''), 0.85);
  pen.line(sari, 0.5, slippers.map((place) => move('M0.8 -0.7L-1.3 -0.1L0.8 0.6', place)).join(''));
  const far = { x: 57.4, y: 82.4, turn: 6 };
  const near = { x: 64.5, y: 83.4, turn: -5 };
  pen.fill(p.brown, move(LEG, far) + move(LEG, near));
  pen.beads(p.light, 0.6, 0.72, move('M-1.4 -2.2Q0 -1.2 1.45 -2', far) + move('M-1.4 -2.2Q0 -1.2 1.45 -2', near));
  pen.line(p.umber, 0.32, [far, near].map((place) => move('M-5.1 3.7C-4.9 3.2 -4.6 3 -4.2 2.9', place)).join(''));

  pen.fill(p.brown, 'M65.6 46L70 47L70.6 54.4L64.6 54.4Z');
  pen.fill(p.umber, 'M65.4 48.4C67 50.2 69.2 50.4 70.4 49.4L70 47L65.6 46Z', 0.6);
  pen.fill(frock, FROCK);
  pen.line(p.deep, 0.35, 'M61.6 64Q68 65.6 74.2 64M64 66.4C62.6 69 61.6 72 61.4 75.4M68 66.8C67.8 70 67.8 73 68 75.6M72 66.2C73.4 69 74.2 72 74.4 75.2', 0.35);
  pen.line(p.light, 0.7, 'M55.6 73.6C62 74.6 72 74.8 78.4 73.6');
  pen.fill(
    p.light,
    [
      [59.4, 69.4], [58.4, 72], [63.6, 72.4], [66, 65.8], [70.2, 72.2], [73.2, 68.2], [76.6, 72.2], [64.6, 69.2],
      [72.6, 61.2], [60.4, 55.2],
    ]
      .map(([x, y]) => oval(x, y, 0.42))
      .join(''),
    0.9,
  );
  // Her right arm rests on her lap.
  const put = (d) => move(d, { x: 60.4, y: 64.4, turn: 29 });
  pen.line(p.brown, 2.5, 'M60.5 61.6L60.4 64.4');
  pen.fill(p.brown, put(LAP_ARM));
  pen.line(p.umber, 0.3, put('M8.8 -0.68L10.4 -0.68M8.8 0.12L10.6 0.12M8.6 0.92L10.2 0.92'));
}

// The toy in her other hand, around its belly.
const GIRAFFE =
  'M-2.7 5C-3.2 2 -2 -0.4 -1.4 -2.4L-1.1 -9L1.4 -9.6L1.7 -2.4C3 -0.4 3.4 2.4 2.8 5C1.4 6.2 -1.4 6.2 -2.7 5Z' +
  'M1.4 -9.6C1.2 -8 -0.6 -8.2 -2.2 -8C-3.4 -7.8 -4.8 -8 -4.8 -9.2C-4.8 -10.4 -3.4 -10.8 -2.2 -11.2C-0.8 -12 1.2 -11.6 1.4 -9.6Z';

function giraffe(pen, p, x, y, size) {
  const put = (d) => move(d, { x, y, size });
  pen.line(p.umber, 0.55 * size, put('M-0.6 -11.2L-0.9 -13M0.7 -11L0.8 -12.8'));
  pen.beads(p.umber, 1.1 * size, 0.85 * size, put('M1.5 -10L1.9 -2.6'));
  pen.line(p.gold, 1.4 * size, put('M-1.6 4L-2.4 8.4M1.6 4L2 8.6'));
  pen.fill(p.gold, put(GIRAFFE));
  pen.fill(
    p.umber,
    put(oval(-0.1, -6, 0.7, 0.9) + oval(0.3, -3.4, 0.75) + oval(-1.2, -1, 0.7) + oval(1.3, -0.6, 0.75) + oval(-1.4, 3.8, 0.8) + oval(1.2, 4.2, 0.75)),
  );
  pen.fill(p.deep, put(oval(-1.9, -9.9, 0.4)));
}

function toyArm(pen, p, frock) {
  // Her thumb goes behind the toy, four fingers in front of it.
  pen.line(p.brown, 1.3, 'M81.8 57.6L81 55.7L78 55.6');
  giraffe(pen, p, 79.8, 58.4, 0.9);
  pen.line(p.brown, 2.4, 'M75 57L76.9 66.4L80.6 61.4');
  let fingers = roundRect(80, 56.6, 2.5, 5.4, 1.2);
  let gaps = '';
  [57, 58.05, 59.1, 60.1].forEach((y, i) => {
    fingers += roundRect(77.4 + i * 0.15, y - 0.5, 4 - i * 0.15, 1.05, 0.5);
    if (i) gaps += `M${78.1 + i * 0.15} ${y - 0.48}L81 ${y - 0.48}`;
  });
  pen.fill(p.brown, fingers);
  pen.line(p.umber, 0.3, gaps);
  pen.fill(frock, 'M71.4 52.4C74.6 51.4 77.4 53.4 78 57C78.1 58.8 77 59.6 75.4 59.6C73.4 59.6 71.8 58.8 71.2 57.4Z');
  pen.line(p.deep, 0.35, 'M71.6 53.4C71 54.8 70.9 56.2 71.2 57.4C71.8 58.8 73.4 59.6 75.4 59.6M61.4 58.8C61.2 57 61.4 55.6 62 54.4', 0.35);
  pen.fill(p.light, oval(74.4, 55.6, 0.42) + oval(76.2, 57.6, 0.42), 0.9);
  pen.fill(p.light, COLLAR);
}

// ---- The doctor ----
const COAT =
  'M33.4 45.6C30 47 27 49 26 52.8C24.6 58 24.8 63 23.6 69C22.4 75.4 20.8 81 20 87.6L37.2 87.6C36.6 80 36 73 36.8 67.4C37.8 62 39 58.8 38.4 54.4C38 51.4 37 49 35.8 47.2Z';
// The far side of the open coat. Her left arm hangs there, with the hand in the
// pocket and the thumb outside it. The other sleeve throws a shadow on this one.
const FAR_SIDE = 'M38 46.4C42 47.2 45 49 46.4 51.6L48.6 71C48.8 76 47.8 82 48.2 87L40 87.6L40 56Z';
const FAR_SLEEVE =
  'M43.2 48.4C45.6 49.2 47.1 51 47.8 53.4C48.7 56.4 50.6 60 50.8 63C50.9 65 50.4 66.8 50 68.6L45.7 67.6' +
  'C46 66 46.3 64.6 46.1 62.8C45.8 60.2 44.4 57.4 44 54.6C43.7 52.4 43 50.4 43.2 48.4Z';
const FAR_SHADOW = 'M46.1 62.8L50.8 63C50.85 64 50.75 64.95 50.59 65.88C49 66.4 47.4 66.8 45.79 67.13C46.06 65.72 46.28 64.42 46.1 62.8Z';
const FAR_POCKET = 'M42.8 71.8L49.4 71C49.9 72.8 49.7 74.6 49.3 76.2C49 77.4 48.7 78.6 48.6 79.6C46.8 80.4 44.8 80.5 42.8 80.2Z';
const FAR_HAND = 'M46.7 66L49.2 66.6C49 68.2 49.4 69.6 49.2 72L46.1 72C46.2 70.4 46.7 68.8 46.7 66Z';
const SARI = 'M34 46.4C38 47.4 42.4 51.4 43.6 56.4C44.2 60.6 42.4 64.6 42.4 69C42.4 76 43.4 86 44.2 100L22 100L22.6 80Z';

function doctor(pen, p, sari) {
  // The far side of the open coat, and the sari in the opening.
  pen.fill(p.light, FAR_SIDE);
  pen.fill(p.deep, FAR_SIDE, 0.27);
  pen.fill(p.brown, FAR_HAND);
  pen.fill(p.light, FAR_SLEEVE + FAR_POCKET);
  pen.fill(p.deep, FAR_SLEEVE + FAR_POCKET, 0.14);
  pen.fill(p.deep, FAR_SHADOW, 0.18);
  // The seam of the sleeve, the edges of the pocket, then her thumb over it.
  const edges = 'M42.8 71.8L49.2 71M48.4 79.7C46.8 80.4 44.8 80.5 42.8 80.2';
  pen.line(p.deep, 0.35, `M43.2 48.4C43 50.4 43.7 52.4 44 54.6C44.4 57.4 45.8 60.2 46.1 62.8${edges}`, 0.4);
  pen.line(p.brown, 1.2, 'M47.1 69.4C46.9 70.3 46.6 71.2 46.7 72');
  pen.line(p.umber, 0.3, 'M47.8 69.4C47.6 70 47.5 70.4 47.5 70.9');
  pen.fill(sari, SARI);
  const border = 'M43 66C42.2 76 42.8 86 43.6 98';
  pen.line(p.gold, 1.3, border);
  pen.beads(sari, 0.6, 1.5, border);
  pen.line(p.deep, 0.35, 'M40.3 68.6C40 76 40.2 86 40.6 98M38.4 72C38.2 78 38.2 86 38.2 98', 0.35);
  pen.beads(p.gold, 0.55, 2.6, 'M39.3 70C39 78 39.2 86 39.4 98M37 90L24 90');
  // The near side, with a pocket.
  pen.fill(p.light, COAT);
  pen.fill(p.deep, 'M26 52.8C26.6 58 27.8 62 27.4 68C26.8 74 25 80 24.4 87.6L20 87.6C20.8 81 22.4 75.4 23.6 69C24.8 63 24.6 58 26 52.8Z', 0.14);
  // A pocket with a pen in it, and two buttons.
  const pocket = 'M28.6 72.4L34.4 72.8L34.2 79.4C32.6 80.4 30.4 80.2 28.4 79.2Z';
  pen.line(p.strong, 0.9, 'M30.7 73.4L30.3 69.8');
  pen.fill(p.light, pocket);
  pen.line(p.deep, 0.35, pocket, 0.4);
  pen.fill(p.deep, oval(35.6, 70.6, 0.42) + oval(35.5, 77.6, 0.42), 0.4);
  // Neck.
  pen.fill(p.brown, 'M33 40L40.2 43.4L40.6 47.6C39.6 49.8 37.4 50.4 35.4 48.8L32.4 45.4Z');
  pen.fill(p.umber, 'M33.4 41.6C35.4 45.6 38.6 46.6 40.4 45.8L40.2 43.4L33 40Z', 0.6);
  // The far ear tube of the stethoscope, which goes behind her face.
  pen.line(p.gold, 0.95, 'M41.6 41.5C44 45.5 43.8 49.6 41.8 53.4');
}

const SLEEVE =
  'M28.4 54.6C28 51.4 31.6 49.4 34.4 51.4C37.6 53.8 41 57.4 43.4 60.4C47.2 60.2 51 59.6 54.6 58.8L55.6 63.6' +
  'C51.4 64.9 47.2 66.1 43.4 67C41.4 67.5 39.6 67 38.4 65.6C34.8 61.8 31 58.6 28.4 54.6Z';
const SLEEVE_SHADE =
  'M38.4 65.6C39.6 67 41.4 67.5 43.4 67C47.2 66.1 51.4 64.9 55.6 63.6L55.2 61.8C51 63.1 47 64.1 43.4 64.8C41.4 65.4 39.6 64.8 38.2 63.4L36.6 63.8Z';
// The back of her right hand: thumb on top, fingers spread over the chest piece.
const PALM = 'M-1.6 -1.6C0.2 -1.7 1.6 -2.2 3 -2.2C4.4 -2.2 5.4 -1.8 5.8 -1L5.8 1.6C5 2.6 3.4 2.8 2 2.5C0.6 2.2 -0.4 1.7 -1.6 1.6Z';
const THUMB = 'M0.8 -1.9C1.8 -3.1 3.2 -3.9 4.8 -4.1C5.8 -4.2 6.5 -4 6.5 -3.4C6.5 -2.8 5.8 -2.7 5 -2.5C4.2 -2.3 3.8 -1.9 3.4 -1.2Z';
// The tube is thin on her chest and gets thicker behind the sleeve.
const TUBE_TOP = 'M41.9 54.4C41.9 57 42 59.6 42.1 62';
const TUBE = 'M42.1 62C42.1 70.6 44.2 75.9 49.4 75.9C55.2 75.9 55.6 66.2 62.6 60.6L66 59.4';

function stethoscope(pen, p) {
  // A pale edge lifts the dark tube off the heart.
  pen.line(p.light, 2.7, TUBE);
  pen.line(p.deep, 1.7, TUBE);
  // The ear tubes meet in a slim metal joint: a dark block here looks like a tie.
  pen.line(p.deep, 1.15, TUBE_TOP);
  pen.line(p.gold, 0.95, 'M32.9 38.4C32.6 43.6 36.2 49.6 41.6 53.4');
  pen.fill(p.gold, roundRect(41.1, 52.9, 1.6, 2.1, 0.5));
  pen.dot(p.deep, 66, 59.4, 3.5);
  pen.dot(p.gold, 66, 59.4, 2.9);
  pen.dot(p.light, 66, 59.4, 1.9);
}

function listeningArm(pen, p) {
  pen.fill(p.light, SLEEVE);
  pen.fill(p.deep, SLEEVE_SHADE, 0.14);
  pen.line(p.deep, 0.35, 'M36.8 64C33.8 61 30.7 58.3 28.8 55.2C28 53.4 28.6 51.8 30 50.9', 0.4);
  // Collar and lapel.
  pen.fill(p.light, 'M32.6 44.6C33.6 45 34.6 45.8 35.4 46.8C37.4 49 38.6 51.6 38.7 55.3L37.6 54.6L35.8 50.6L34.8 52L31 48.6C30.8 47.2 31.4 45.8 32.6 44.6Z');
  pen.line(p.deep, 0.35, 'M31 48.6L34.8 52L35.8 50.6L38.2 53.8', 0.4);

  const put = (d) => move(d, { x: 56.8, y: 61, turn: -8 });
  const finger = (x, y, turn, length, w) => put(move(roundRect(0, -w / 2, length, w, w / 2), { x, y, turn }));
  pen.fill(
    p.brown,
    put(PALM + THUMB) +
      finger(4.4, -1.3, -4, 4.9, 1.2) +
      finger(4.6, -0.1, 0, 5.4, 1.2) +
      finger(4.6, 1.05, 5, 4.8, 1.15) +
      finger(4.2, 2.1, 12, 3.7, 1.05),
  );
  pen.line(p.umber, 0.32, put('M5.4 -0.68L8.4 -0.78M5.4 0.5L8.8 0.6M5 1.65L7.6 2.05'));
  pen.line(p.gold, 0.7, put('M-0.6 -1.7C-0.2 -0.6 -0.2 0.6 -0.6 1.7'));
}

// ---- In front: the counter ----
function counter(pen, p, sari, random) {
  pen.fill(p.deep, rect(-12, 91, 124, 22));
  pen.fill(p.mid, rect(-12, 91, 124, 1.2));
  halftone(pen, p.strong, { x: -8, y: 95, w: 116, rows: 5, gap: 2.8, size: 2, up: false, opacity: 0.6 });

  // A jar of sweets for brave children.
  pen.fill(p.deep, roundRect(17, 80.2, 11.4, 11.2, 2), 0.2);
  pen.fill(p.light, roundRect(17, 80.2, 11.4, 11.2, 2), 0.28);
  const colors = [p.pop, p.pop2, p.mid, p.strong];
  const first = Math.floor(random() * 4);
  const sweets = colors.map(() => '');
  [
    [19.2, 89.4], [22, 89.6], [24.8, 89.2], [26.8, 88], [18.8, 86.8], [21.2, 87], [24, 86.6], [26.4, 85.4],
    [19.4, 84.2], [22, 84.4], [24.6, 83.8],
  ].forEach(([x, y], i) => {
    sweets[(first + i * 3 + Math.floor(i / 4) * 2) % 4] += oval(x, y, 1.45);
  });
  sweets.forEach((d, i) => pen.fill(colors[i], d));
  pen.line(p.light, 0.7, 'M18.8 82.8L18.8 87.2', 0.8);
  pen.fill(p.strong, roundRect(17.8, 78.2, 9.8, 2.7, 0.8));

  // Two capped test tubes in a drilled block of wood.
  pen.fill(p.brown, roundRect(71.4, 85.6, 10.8, 5.8, 0.7));
  pen.fill(p.umber, oval(74.3, 86.9, 1.9, 0.6) + oval(79.3, 86.9, 1.9, 0.6));
  pen.line(p.umber, 0.32, 'M72.6 88.9C75.2 88.5 77.6 89.3 80.8 88.8M73.8 90.2C76.2 89.9 78.2 90.5 79.8 90.2', 0.55);
  [72.9, 77.9].forEach((x, i) => {
    // The front rim of the hole hides the foot of the tube.
    const tube = (left, right, top) => `M${left} ${top}L${right} ${top}L${right} 87.3Q${x + 1.4} 87.75 ${left} 87.3Z`;
    pen.fill(p.light, tube(x, x + 2.8, 80.6));
    pen.fill(i ? p.gold : p.kumkum, tube(x + 0.4, x + 2.4, 83));
    pen.fill(i ? p.mid : sari, roundRect(x - 0.4, 78.9, 3.6, 2.4, 0.5));
  });
}

export default function clinic(pen, random, p) {
  const { frock, sari } = clothes(p);

  pen.on(0);
  room(pen, p);
  windowOnTheLeft(pen, p);
  curtain(pen, p);
  clock(pen, p, random);

  pen.on(1);
  shelf(pen, p, sari);
  heart(pen, p);

  pen.on(2);
  girl(pen, p, frock, sari);
  girlHead(pen, p, 67.8, 42, 6, 1.1, frock);
  toyArm(pen, p, frock);
  doctor(pen, p, sari);
  doctorHead(pen, p, 37, 36.8, 8, 1.1);
  stethoscope(pen, p);
  listeningArm(pen, p);

  pen.on(3);
  counter(pen, p, sari, random);
}
