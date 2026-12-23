import {
  curve,
  glow,
  halftone,
  move,
  onRope,
  oval,
  poly,
  rect,
  rope,
  roundRect,
  star,
} from './kit.js';
import { filming, fromBehind } from './people.js';

// The weekly cloth market at night. One big lit stall under a low moon: the
// seller in the middle holds a sari open, and it falls over his counter towards
// the people in front.

const n = (value) => Math.round(value * 100) / 100;
// One shape between two lines that run the opposite way round.
const between = (there, back) => `${there}${back.replace('M', 'L')}Z`;
const mirror = (d) => move(d, { x: 100, flip: true });

// ---- Lights on a string ----
const BULB =
  'M-0.5 0.7C-0.55 1.5 -1.3 1.9 -1.3 2.9C-1.3 3.75 -0.72 4.3 0 4.3C0.72 4.3 1.3 3.75 1.3 2.9C1.3 1.9 0.55 1.5 0.5 0.7Z';
const SOCKET = poly([[-0.62, -0.3], [0.62, -0.3], [0.62, 1], [-0.62, 1]]);
const NEAR = { line: [-12, -9, 112, -8.4, 18], count: 15, from: 0.06, to: 0.94, size: 1.15 };
const FAR = { line: [7, 23.2, 94.4, 19.4, 2.6], count: 9, from: 0.243, to: 0.743, size: 0.9 };

const bulbsOn = ({ line, count, from, to }) =>
  Array.from({ length: count }, (_, i) => onRope(...line, from + ((to - from) * i) / (count - 1)));

function lights(pen, p, string) {
  const { line, size } = string;
  const places = bulbsOn(string);
  const put = (d, list = places) => list.map(([x, y]) => move(d, { x, y, size })).join('');
  pen.line(p.deep, 0.42, rope(...line));
  pen.fill(p.sun, put(oval(0, 2.9, 2.7)), 0.26);
  [p.pop2, p.pop].forEach((color, which) =>
    pen.fill(color, put(BULB, places.filter((_, i) => i % 2 === which))),
  );
  pen.line(p.light, 0.5 * size, put('M-0.45 2.3L-0.45 2.9'), 0.85);
  pen.fill(p.deep, put(SOCKET));
}

// ---- Layer 0: sky, moon and stars ----
function sky(pen, p, random) {
  glow(pen, p.sky, 50, 28, [62, 46, 31]);
  pen.dot(p.sun, 50, 25.6, 19);
  pen.fill(p.sky[3], oval(42.5, 18.6, 3) + oval(57.6, 19.4, 2) + oval(50.6, 17, 1.2), 0.28);

  // Stars only where nothing hangs in front of them.
  const taken = [[50, 25.6, 22], [6.6, 20, 13], [94, 18, 13], [20, 20, 6], [81, 17.6, 6]].concat(
    [NEAR, FAR].flatMap(bulbsOn).map(([x, y]) => [x, y + 3, 4.8]),
    [NEAR, FAR].flatMap(({ line }) => Array.from({ length: 50 }, (_, i) => [...onRope(...line, i / 49), 2.2])),
  );
  let stars = '';
  for (let i = 0; i < 90; i += 1) {
    const x = 2 + random() * 96;
    const y = 2 + random() * 22;
    if (taken.every(([cx, cy, r]) => Math.hypot(x - cx, y - cy) > r)) {
      stars += star(x, y, 0.7 + random());
      taken.push([x, y, 6]);
    }
  }
  pen.fill(p.sun, stars, 0.9);
}

// ---- Layer 1: palms, far roofs and the inside of the stall ----

// One coconut leaf, from the crown to its tip: a thin arch with fingers that hang
// from it and get shorter towards the tip. Upright leaves have them on both sides.
function frond([dx, dy, lift, both]) {
  const bend = [dx * 0.42, dy * 0.42 - lift];
  const spine = (t) => [0, 1].map((i) => 2 * (1 - t) * t * bend[i] + t * t * [dx, dy][i]);
  const count = 12;
  const fingers = (across, length) => {
    const points = [];
    for (let i = 1; i < count; i += 1) {
      const t = i / count;
      const [x, y] = spine(t);
      const [ax, ay] = spine(t + 0.01);
      const step = Math.hypot(ax - x, ay - y);
      const [ux, uy] = [(ax - x) / step, (ay - y) / step];
      const reach = length * Math.sin(Math.PI * t ** 0.7) ** 0.8 + 0.25;
      const [rx, ry] = spine(t - 0.4 / count);
      points.push([rx - uy * across * 0.25, ry + ux * across * 0.25]);
      // No finger at the last step, so the leaf ends in a point.
      if (i === count - 1) break;
      points.push([
        x + (ux * 0.75 - uy * across * 0.7) * reach,
        y + (uy * 0.75 + ux * across * 0.7) * reach,
      ]);
    }
    return points;
  };
  const down = Math.sign(dx);
  const top = both ? fingers(-down, 2.6) : [0.3, 0.6, 0.85].map((t) => [spine(t)[0], spine(t)[1] - 0.4]);
  const leaf = [[0, -0.6], ...top, [dx, dy], ...fingers(down, both ? 2.6 : 4.4).reverse(), [0, 0.8]];
  // All leaves run the same way round, so they join without holes.
  return poly(dx < 0 ? leaf.reverse() : leaf);
}

const FRONDS = [
  [16, 1, 8], [12, -7.2, 4], [2.4, -10.6, 0, true], [-10, -9.5, 3], [-16, -1, 8], [-13.5, 8.5, 9], [-5.5, 12.5, 6], [6.5, 11.5, 6],
].map(frond);

function palm(pen, p, { base, x, y, size, flip = false, leaves = FRONDS }) {
  const lean = x - base;
  const trunk = (side) => [
    [x + side * 0.7, y],
    [base + lean * 0.4 + side, y + 26],
    [base + side * 1.8, 92],
  ];
  pen.fill(p.deep, between(curve(trunk(1)), curve(trunk(-1).reverse())));
  pen.fill(p.deep, leaves.map((d) => move(d, { x, y, size, flip })).join(''));
  pen.fill(p.deep, oval(x - 1.1, y + 1.7, 1.3) + oval(x + 1.3, y + 1.9, 1.3));
}

// Far roofs: a house with a water tank, and a temple tower.
function roofs(pen, p, random) {
  const tiers = [0, 1, 2, 3].map((i) => {
    const w = 4.7 - i * 0.62;
    return poly([[88.9 - w, 41 - i * 2.9], [88.3 - w + 1, 38.3 - i * 2.9], [89.5 + w - 1, 38.3 - i * 2.9], [88.9 + w, 41 - i * 2.9]]);
  });
  pen.fill(
    p.sky[0],
    rect(-12, 36, 11, 40) +
      rect(-1.2, 33, 9, 40) +
      rect(7.6, 36.4, 14, 40) +
      roundRect(1.6, 29.6, 4.6, 3.8, 0.6) +
      tiers.join('') +
      roundRect(86.4, 27.6, 5, 2.2, [1.6, 1.6, 0, 0]) +
      [87.4, 88.9, 90.4].map((x) => poly([[x - 0.3, 27.8], [x, 26.2], [x + 0.3, 27.8]])).join('') +
      rect(80, 40, 20, 36) +
      rect(94, 35, 19, 40),
  );
  pen.fill(p.gold, [39.2, 36.3, 33.4, 30.6].map((y, i) => rect(n(88.4 + i * 0.05), y, n(1 - i * 0.1), 1.2)).join(''), 0.85);
  let windows = '';
  [[0.8, 35], [4.4, 35], [9.6, 38], [12.4, 38], [96.4, 37], [99, 37]].forEach(([x, y]) => {
    if (random() < 0.6) windows += rect(x, y, 1.3, 1.7);
  });
  pen.fill(p.gold, windows, 0.85);
}

// The hanging edge of the awning, one scallop for each stripe.
const SCALLOPS = Array.from({ length: 11 }, (_, i) =>
  [i, i + 1].map((k) => n(14.6 + (k * 70.8) / 11)),
);
const scallop = ([a, b]) => `M${a} 40L${b} 40L${b} 41.2C${b} 44 ${a} 44 ${a} 41.2Z`;

// A length of cloth folded over the rail: a sari, a veshti or a checked lungi.
function hanging(pen, p, x, { body, edge, checks }) {
  pen.fill(body, roundRect(x, 45, 3.7, 22, [0.7, 0.7, 0, 0]));
  if (checks) {
    // Bands both ways, darker where they cross.
    pen.fill(checks, [0.35, 1.5, 2.65].map((dx) => rect(x + dx, 45.2, 0.7, 22)).join(''), 0.5);
    pen.fill(checks, [46.4, 48.1, 49.8, 51.5, 53.2, 54.9, 56.6, 58.3, 60].map((y) => rect(x, y, 3.7, 0.75)).join(''), 0.5);
    return;
  }
  pen.fill(edge, rect(x + 2.5, 45.1, 0.85, 22) + rect(x + 0.35, 45.1, 0.35, 22));
  pen.fill(p.deep, rect(x + 1.5, 46.2, 0.35, 21), 0.3);
}

function inside(pen, p) {
  // The lit back wall, brightest behind the seller. At the corners it stops just
  // below the edge of the awning, so it never shows past it when the layers slide.
  const wall = rect(21, 37.5, 58, 5) + rect(15.4, 41, 69.2, 27.6);
  pen.fill(p.light, wall);
  pen.fill(p.gold, wall, 0.42);
  pen.fill(p.light, oval(50, 52, 23, 11.6), 0.4);
  pen.fill(p.light, oval(50, 52, 14, 11.4), 0.6);

  pen.line(p.umber, 0.8, 'M12 45.6L32.6 45.6M66.8 45.6L88 45.6');
  hanging(pen, p, 19.3, { body: p.strong, edge: p.gold });
  hanging(pen, p, 23.4, { body: p.light, checks: p.strong });
  hanging(pen, p, 27.5, { body: p.mid, edge: p.strong });
  hanging(pen, p, 68.8, { body: p.mid, edge: p.strong });
  hanging(pen, p, 72.9, { body: p.strong, edge: p.gold });
  hanging(pen, p, 77, { body: p.light, checks: p.strong });

  // The shadow of the awning on all of it.
  const edge = move(SCALLOPS.map(scallop).join(''), { x: 0.8, y: 2.6 });
  pen.fill(p.deep, rect(21, 37.5, 58, 5) + rect(15.4, 41, 69.2, 1.7) + edge, 0.2);

  // Two bare bulbs.
  const bulbs = [[40.8, 45.6], [58.8, 44.8]];
  const put = (d) => bulbs.map(([x, y]) => move(d, { x, y, size: 0.85 })).join('');
  pen.line(p.deep, 0.35, bulbs.map(([x, y]) => `M${x} 40L${x} ${y}`).join(''));
  pen.fill(p.light, put(oval(0, 2.7, 3.4)), 0.7);
  pen.fill(p.gold, put(BULB));
  pen.fill(p.deep, put(SOCKET));
}

// ---- Layer 2: the stalls ----

// The stall next door: dark, quiet and mostly out of the picture. It is drawn for
// the left side; turned puts it on the right.
function neighbour(pen, p, turned) {
  const put = turned ? mirror : (d) => d;
  pen.fill(p.deep, put(rect(-12, 41, 29.4, 71)));
  pen.fill(p.strong, put(rect(-4.4, 48, 4.4, 13) + rect(5.6, 48, 4.4, 11.4)), 0.3);
  pen.fill(p.strong, put(rect(0.6, 48, 4.4, 14.4) + rect(10.6, 48, 4.4, 12.6)), 0.46);
  pen.fill(p.strong, put(rect(-12, 66, 28.2, 15.6)), 0.5);
  pen.fill(p.umber, put(rect(-12, 64.6, 28.2, 1.4)), 0.8);

  const stripes = ['', ''];
  for (let i = 0; i < 6; i += 1) {
    const top = -12 + i * 4.4;
    const low = -12 + i * 4.65;
    stripes[i % 2] +=
      `M${n(top)} 40.6L${n(top + 4.4)} 40.6L${n(low + 4.65)} 48.4C${n(low + 4.65)} 51.2 ${n(low)} 51.2 ${n(low)} 48.4Z`;
  }
  pen.fill(p.deep, put(stripes.join('')));
  pen.fill(p.strong, put(stripes[0]), 0.36);
  pen.fill(p.strong, put(stripes[1]), 0.62);
  pen.fill(p.deep, put(roundRect(-14, 39.8, 29, 1.3, 0.5)));
}

// Stripes that widen towards the front, with a gold edge.
function awning(pen, p) {
  const roof = ['', ''];
  SCALLOPS.forEach(([a, b], i) => {
    const top = 20 + (i * 60) / SCALLOPS.length;
    const next = 20 + ((i + 1) * 60) / SCALLOPS.length;
    roof[i % 2] += `M${n(top)} 30.6L${n(next)} 30.6L${b} 40L${a} 40Z${scallop([a, b])}`;
  });
  // White at both ends: red ones would vanish against a red sky.
  pen.fill(p.light, roof[0]);
  pen.fill(p.strong, roof[1]);
  pen.fill(p.deep, SCALLOPS.map(scallop).join(''), 0.14);
  const trim = SCALLOPS.map(([a, b]) => `M${b} 41.2C${b} 44 ${a} 44 ${a} 41.2`).join('');
  pen.line(p.gold, 0.5, `${trim}M14.6 41.2L14.6 40L85.4 40L85.4 41.2`);
  pen.fill(p.deep, roundRect(18.6, 29.6, 62.8, 1.7, 0.7));
}

function posts(pen, p) {
  pen.fill(p.umber, rect(17.2, 41, 1.7, 22) + rect(81.1, 41, 1.7, 22));
  pen.fill(p.brown, rect(18.3, 41, 0.6, 22) + rect(81.1, 41, 0.6, 22));
}

// Green chillies and a lemon on a thread, hung up against the evil eye.
const CHILLI =
  'M-1.5 -0.32C-0.6 -0.64 0.9 -0.5 2.1 0.45C0.8 0.42 -0.5 0.62 -1.5 0.34C-1.75 0.2 -1.75 -0.15 -1.5 -0.32ZM-2.4 -0.5L-1.5 -0.18L-1.5 0.12L-2.5 -0.2Z';
const LEMON =
  'M0 -0.9C0.55 -0.9 1 -0.55 1 0C1 0.5 0.6 0.8 0.25 0.92L0 1.2L-0.25 0.92C-0.6 0.8 -1 0.5 -1 0C-1 -0.55 -0.55 -0.9 0 -0.9Z';

function charm(pen, p, x, y) {
  const chillies = [0, 1.3, 2.6, 3.9].map((dy, i) =>
    move(CHILLI, { x, y: y + dy, size: 0.82, flip: i % 2 > 0, turn: i % 2 ? -4 : 4 }),
  );
  pen.line(p.brown, 0.3, `M${x} ${y - 2}L${x} ${n(y + 5)}`);
  pen.fill(p.leaf, chillies.join(''));
  pen.fill(p.gold, move(LEMON, { x, y: y + 5.7 }));
}

function counter(pen, p) {
  pen.fill(p.strong, rect(16.2, 63.6, 67.6, 18));
  pen.fill(
    p.deep,
    [20.6, 27.4, 72.6, 79.4].map((x) => rect(x, 64.4, 0.4, 17.2)).join('') + rect(16.2, 63.6, 67.6, 0.9),
    0.35,
  );
  pen.fill(p.umber, rect(15.4, 62.2, 69.2, 1.7));
  pen.fill(p.brown, rect(15.4, 62.2, 69.2, 0.5));
}

// Folded saris in a pile, from the counter up: the fold is at the left, the open
// ends are at the right, and the border runs along the front.
function pile(pen, p, { x, w, base, colors, trims }) {
  colors.forEach((color, i) => {
    const y = n(base - 1.7 * (i + 1));
    const left = n(x + [0, 0.7, -0.2, 0.5, 0.1][i % 5]);
    const right = n(left + w - [0, 0.5, 0.1, 0.8, 0.3][i % 5]);
    pen.fill(color, roundRect(left, y, n(right - left), 1.7, [0.85, 0.4, 0.4, 0.85]));
    pen.fill(trims[i], roundRect(n(left + 0.5), n(y + 1.05), n(right - left - 0.7), 0.35, 0.17));
    pen.line(p.deep, 0.3, `M${n(left + 1.1)} ${n(y + 0.55)}L${n(right - 0.2)} ${n(y + 0.55)}`, 0.4);
  });
}

// A roll of cloth, seen end on.
function roll(pen, p, x, y, color) {
  const turns = Array.from({ length: 14 }, (_, i) => {
    const angle = i * 0.9 + 0.6;
    const reach = 0.5 + i * 0.065;
    return [x + Math.cos(angle) * reach, y + Math.sin(angle) * reach];
  });
  pen.dot(color, x, y, 1.75);
  pen.line(p.deep, 0.35, curve(turns), 0.55);
  pen.dot(p.umber, x, y, 0.45);
}

function goods(pen, p, silk, other) {
  pile(pen, p, {
    x: 19.8,
    w: 10,
    base: 62.2,
    colors: [p.mid, silk, p.strong, p.light, other],
    trims: [p.strong, p.gold, p.gold, p.strong, p.strong],
  });
  roll(pen, p, 79.3, 60.45, p.mid);
  roll(pen, p, 82.8, 60.45, silk);
  roll(pen, p, 81.05, 57.42, other);
}

// ---- Layer 2: the two sellers ----

// A tapered limb from one joint to the next, round at both ends.
function limb([ax, ay], [bx, by], a, b) {
  const length = Math.hypot(bx - ax, by - ay);
  const nx = (by - ay) / length;
  const ny = (ax - bx) / length;
  return (
    poly([
      [ax + nx * a, ay + ny * a],
      [bx + nx * b, by + ny * b],
      [bx - nx * b, by - ny * b],
      [ax - nx * a, ay - ny * a],
    ]) +
    oval(ax, ay, a) +
    oval(bx, by, b)
  );
}

// A smiling face around 0,0.
function face(pen, p, put) {
  pen.fill(
    p.brown,
    put(
      'M-2.9 -0.6C-2.9 -3 -1.8 -3.8 0 -3.8C1.8 -3.8 2.9 -3 2.9 -0.6C2.9 1.6 2.1 3.9 0 3.9C-2.1 3.9 -2.9 1.6 -2.9 -0.6Z' +
        oval(-3, 0.3, 0.62, 0.95) +
        oval(3, 0.3, 0.62, 0.95),
    ),
  );
  pen.fill(p.kumkum, put(oval(-1.85, 1.25, 0.75, 0.5) + oval(1.85, 1.25, 0.75, 0.5)), 0.2);
  pen.line(p.deep, 0.4, put('M-2 0.1Q-1.35 -0.75 -0.7 0.1M0.7 0.1Q1.35 -0.75 2 0.1'));
  pen.line(p.umber, 0.35, put('M-0.35 1.1Q0.05 1.4 0.4 1.05'));
}

// Where he holds the sari, and the height of its top edge: pulled up at the two
// hands, hanging low between them.
const HANDS = [[34.6, 52.9], [64.6, 52.2]];
const LOW = 61.3;

function topEdge(x) {
  const [[ax, ay], [bx, by]] = HANDS;
  const middle = (ax + bx) / 2;
  const reach = (x - middle) / (middle - ax);
  const hand = reach < 0 ? ay : by;
  return LOW - (LOW - hand) * Math.min(1, Math.abs(reach)) ** 5;
}

// The hem hangs in six soft folds. lift: a line on the cloth that far above it.
const FOLDS = [31.2, 37.2, 43.9, 50.4, 56.6, 62.4, 67.8];

function hem(lift, { back = false, from = FOLDS[0], to = FOLDS[6] } = {}) {
  const drop = 2.2 * Math.max(0.2, 1 - lift / 8);
  const y = n(74 - lift);
  const low = n(y + drop);
  const xs = [from, ...FOLDS.slice(1, -1), to];
  if (back) xs.reverse();
  return xs
    .map((x, i) => {
      if (!i) return `M${x} ${y}`;
      const step = (x - xs[i - 1]) * 0.2;
      return `C${n(xs[i - 1] + step)} ${low} ${n(x - step)} ${low} ${x} ${y}`;
    })
    .join('');
}
// The same line without its first point, to carry on from another one.
const onward = (d) => d.slice(d.indexOf('C'));

const PAISLEY =
  'M0.1 -1C0.75 -0.75 0.85 0.1 0.6 0.5C0.35 0.95 -0.4 0.95 -0.6 0.45C-0.75 0 -0.4 -0.35 -0.05 -0.35C0.25 -0.35 0.35 -0.65 0.1 -1Z';

function sari(pen, p, silk, weave) {
  const [[ax, ay], [bx, by]] = HANDS;
  const xs = [35.2, 36, 37.2, 39, 42, 46, 49.6, 53, 57, 60, 62, 63.2, 64];
  const top = curve([HANDS[0], ...xs.map((x) => [x, topEdge(x)]), HANDS[1]]);
  // Outside his hands the corners fall in a soft curve.
  const left = `C31.4 69 31.6 64 31.8 59.6C31.9 56 32.6 53.6 ${ax} ${ay}`;
  const right = 'C66.6 52.9 67.3 55.4 67.4 59C67.5 63.6 67.6 69 67.8 74';

  // Its shadow on the counter, then the cloth.
  const shadow = move(hem(0, { back: true }), { x: 1.3, y: 1.4 });
  pen.fill(p.deep, `M40 64L68.5 64L69.1 75.4${onward(shadow)}L40 70Z`, 0.3);
  pen.fill(silk, `${top}L66.6 58L67.5 74${onward(hem(0, { back: true, from: 31.5, to: 67.5 }))}L32.4 58Z`);

  // Small gold motifs woven all over it.
  let motifs = '';
  [0.12, 0.39, 0.66].forEach((v, row) => {
    for (let x = row % 2 ? 38.2 : 36.4; x < 63.6; x += 3.6) {
      const y = topEdge(x) + (68.2 - topEdge(x)) * v + 0.7;
      motifs += row % 2 ? poly([[x, y - 0.8], [x + 0.55, y], [x, y + 0.8], [x - 0.55, y]]) : move(PAISLEY, { x, y });
    }
  });
  let temples = '';
  for (let x = 35.4; x < 63; x += 1.5) temples += poly([[x, 69.3], [x + 0.75, 67.7], [x + 1.5, 69.3]]);
  pen.fill(p.gold, motifs + temples);

  // The rich end of the sari along the hem, with tassels.
  const inner = { from: 32.4, to: 66.8 };
  pen.line(p.gold, 0.4, hem(3.7, inner) + hem(4.5, inner));
  const wide = { from: 31.35, to: 67.65 };
  pen.fill(p.gold, between(hem(3, wide), hem(0.2, { ...wide, back: true })));
  pen.beads(weave, 0.8, 1.7, hem(1.5, inner));
  pen.beads(p.gold, 0.75, 1.2, hem(-0.6, inner));

  // The gold borders down both sides, narrow at the hands.
  pen.fill(
    p.gold,
    `M${ax} ${ay}L35.3 54.6C35 60 34.7 68 34.4 74.4L31.2 74${left}Z` +
      `M${bx} ${by}${right}L64.8 74.4C64.6 68 64.3 60 63.9 54Z`,
  );
  pen.line(
    weave,
    0.35,
    'M33.6 55C32.9 58 32.7 66 32.2 73.6M34.5 55.4C34 60 33.8 67 33.4 73.8M65.6 54.4C66.4 58 66.5 66 66.8 73.6M64.8 55C65.3 60 65.5 67 65.8 73.8',
  );

  // Folds: they start at his hands and open towards the hem.
  const fold = (x, tx, ty, cx, cy) =>
    `M${n(x - 0.8)} 74.6L${x} 73.9L${n(x + 0.8)} 74.6Q${n(cx + 0.5)} ${cy} ${tx} ${ty}Q${n(cx - 0.5)} ${cy} ${n(x - 0.8)} 74.6Z`;
  pen.fill(
    p.deep,
    fold(37.2, 35.2, 56, 36, 65) +
      fold(43.9, 36.2, 58.4, 40, 65) +
      fold(50.4, 48.8, 64.6, 49.4, 69) +
      fold(56.6, 63, 57.8, 59.4, 65) +
      fold(62.4, 64.1, 55.4, 63.2, 65),
    0.3,
  );
}

// Four fingers over the edge of the cloth, and the thumb beside them.
const FIST =
  'M-1.7 -0.2C-1.8 -1.3 -1.1 -1.9 0 -1.95C1.1 -2 1.95 -1.4 2 -0.4L1.7 1L-1.65 1Z' +
  roundRect(-1.72, -0.6, 0.8, 2.7, 0.4) +
  roundRect(-0.86, -0.6, 0.8, 3.1, 0.4) +
  roundRect(0, -0.6, 0.8, 3.1, 0.4) +
  roundRect(0.86, -0.6, 0.8, 2.7, 0.4);
const GAPS = 'M-0.89 -0.3L-0.89 2M-0.03 -0.4L-0.03 2.3M0.83 -0.3L0.83 2M1.6 -0.5L2.3 1.1';
const THUMB = move(roundRect(-0.5, -0.4, 1, 2.7, 0.5), { x: 1.95, y: -0.75, turn: -24 });

const ELBOWS = [[39.2, 58.7], [60, 58.2]];

// The seller, up to his shoulders. The sari and his hands come later, in front
// of the counter.
function man(pen, p) {
  const wrist = ([x, y], side) => [x + side * 0.6, y + 0.6];
  pen.fill(
    p.brown,
    limb([42.4, 58.7], ELBOWS[0], 1.4, 1.2) +
      limb([57, 58.4], ELBOWS[1], 1.4, 1.2) +
      limb(ELBOWS[0], wrist(HANDS[0], 1), 1.2, 0.9) +
      limb(ELBOWS[1], wrist(HANDS[1], -1), 1.2, 0.9),
  );
  pen.fill(
    p.strong,
    'M47.5 55L51.7 55C52.8 55.8 54.4 55.8 55.6 56.2C57 56.6 58 56.9 58.9 57L58.1 60.4C57 60.4 56 60.2 55.2 59.9L55.6 68L43.6 68L44 60.2C43.2 60.6 42.2 60.8 41.2 60.8L40.2 57.4C41.2 57.1 42.4 56.8 43.6 56.3C44.8 55.8 46.4 55.8 47.5 55Z',
  );
  pen.line(p.deep, 0.35, 'M44.3 58.1L44.1 60M54.9 57.9L55.1 59.7M49.6 57.4L49.6 61.6M51.4 59.2L53.8 59.2', 0.4);
  pen.fill(p.light, roundRect(53, 57.9, 0.4, 1.2, 0.2));
  pen.fill(p.brown, 'M48.2 52L51 52L51 55L49.6 57L48.2 55Z');
  pen.fill(p.umber, 'M48.2 53C49 54 50.2 54 51 53L51 53.8C50.2 54.9 49 54.9 48.2 53.8Z');
  pen.fill(
    p.light,
    poly([[48, 54.6], [49.6, 57], [48.4, 58], [46.8, 55.4]]) + poly([[51.2, 54.6], [52.4, 55.4], [50.8, 58], [49.6, 57]]),
  );

  const put = (d) => move(d, { x: 49.6, y: 49.4, turn: 4 });
  face(pen, p, put);
  // Side-parted hair, brows, moustache and a smile.
  pen.fill(
    p.deep,
    put(
      'M-3.15 0.3C-3.7 -3.2 -2.3 -4.8 0.2 -4.8C2.8 -4.8 3.75 -3 3.15 0.3C2.95 0.2 2.75 0 2.65 -0.4C2.6 -1.4 2.3 -2.1 1.8 -2.4C0.6 -2.1 -0.8 -2.4 -1.6 -3.1C-2.1 -2.6 -2.6 -1.6 -2.65 -0.4C-2.75 0 -2.95 0.2 -3.15 0.3Z' +
        'M0 1.55C0.6 1.2 1.5 1.5 2 2.35C1.4 2.2 0.6 2.25 0 2.1C-0.6 2.25 -1.4 2.2 -2 2.35C-1.5 1.5 -0.6 1.2 0 1.55Z',
    ),
  );
  pen.line(p.deep, 0.35, put('M-2.1 -1.1Q-1.4 -1.6 -0.7 -1.2M0.7 -1.2Q1.4 -1.6 2.1 -1.1M-0.8 2.75Q0 3.3 0.8 2.75'));
}

function hands(pen, p) {
  HANDS.forEach(([x, y], i) => {
    const put = (d) => move(d, { x, y, flip: i === 1 });
    pen.fill(p.brown, put(FIST));
    pen.fill(p.brown, put(THUMB));
    pen.line(p.umber, 0.32, put(GAPS));
  });
}

// The second seller: she holds out two folded saris.
function woman(pen, p, cloth, trim) {
  const at = { x: 72.8, y: 50.9, size: 0.96 };
  const put = (d) => move(d, at);
  pen.fill(p.deep, put(oval(0, -0.3, 3.8, 4.3)));
  pen.fill(p.brown, put(limb([-4.6, 8.6], [-5.6, 11], 1.05, 1.05) + limb([4.6, 8.6], [5.6, 11], 1.05, 1.05)));
  pen.fill(
    p.strong,
    put('M-1.5 5.2L1.5 5.2C2.6 6 3.9 6 4.6 6.8C5.4 7.6 5.8 8.6 6.1 9.4L3.7 10.3L4 17L-4 17L-3.7 10.3L-6.1 9.4C-5.8 8.6 -5.4 7.6 -4.6 6.8C-3.9 6 -2.6 6 -1.5 5.2Z'),
  );
  // Her sari crosses from the waist and goes over her left shoulder.
  pen.fill(cloth, put('M1.8 5.4C2.8 6 3.9 6 4.6 6.8L4.2 10.2L4 17L-4 17L-3.8 11.6C-1.2 10.4 0.8 8.4 1.8 5.4Z'));
  pen.line(trim, 0.6, put('M1.8 5.5C0.8 8.4 -1.2 10.4 -3.3 11.35'));
  pen.beads(p.light, 1.15, 1, put('M-1.7 4.3C-2.9 5.2 -3.6 6.6 -3.5 9'));
  pen.fill(p.brown, put('M-1.35 3L1.35 3L1.4 5.3C1.6 6.3 0.9 7.3 0 7.3C-0.9 7.3 -1.6 6.3 -1.4 5.3Z'));
  pen.fill(p.umber, put('M-1.35 3.8C-0.6 4.7 0.6 4.7 1.35 3.8L1.35 4.5C0.6 5.5 -0.6 5.5 -1.35 4.5Z'));
  pen.line(p.gold, 0.4, put('M-1.5 5.6C-1.2 7.4 1.2 7.4 1.5 5.6'));

  face(pen, p, put);
  pen.fill(
    p.deep,
    put('M-3.3 0.6C-4 -3 -2.4 -4.7 0 -4.7C2.4 -4.7 4 -3 3.3 0.6C3.1 0 2.9 -0.4 2.8 -0.8C2.2 -2.2 1.2 -2.9 0 -3.5C-1.2 -2.9 -2.2 -2.2 -2.8 -0.8C-2.9 -0.4 -3.1 0 -3.3 0.6Z'),
  );
  pen.line(p.deep, 0.35, put('M-2.1 -1.1Q-1.4 -1.6 -0.8 -1.1M0.8 -1.1Q1.4 -1.6 2.1 -1.1'));
  pen.fill(p.kumkum, put(oval(0, -1.35, 0.42)));
  pen.line(p.kumkum, 0.45, put('M-0.9 2.3Q0 3 0.9 2.3'));
  pen.fill(p.gold, put(oval(-3.1, 1.75, 0.5, 0.6) + oval(3.1, 1.75, 0.5, 0.6)));

  pile(pen, p, { x: 69.6, w: 6.4, base: 61.8, colors: [p.mid, p.light], trims: [p.strong, p.gold] });
  // Forearms, and hands round the ends of the pile.
  pen.fill(p.brown, put(limb([-5.6, 11], [-3.9, 9.9], 1.05, 0.85) + limb([5.6, 11], [3.9, 9.9], 1.05, 0.85)));
  [-1, 1].forEach((side) => {
    const hand = (d) => put(move(d, { x: side * 3.5, y: 9.6, flip: side > 0 }));
    pen.fill(
      p.brown,
      hand(
        roundRect(-0.9, -1.2, 1.5, 2.6, 0.6) +
          [-1.1, -0.45, 0.2, 0.85].map((y) => roundRect(-0.4, y, 1.7, 0.6, 0.3)).join(''),
      ),
    );
    pen.line(p.umber, 0.26, hand('M-0.1 -0.48L1.1 -0.48M-0.1 0.17L1.1 0.17M-0.1 0.82L1.1 0.82'));
  });
}

// ---- Layer 3: the people in front ----

// Short hair as people.js draws it, to turn it grey.
const HAIR =
  'M-3.3 0.2C-3.7 -3.2 -2.2 -4.5 0 -4.5C2.2 -4.5 3.7 -3.2 3.3 0.2C3.2 1.5 2.7 2.6 2 3.2C0.8 3.6 -0.8 3.6 -2 3.2C-2.7 2.6 -3.2 1.5 -3.3 0.2Z';

// Whoever stands nearer is drawn later. The middle stays open for the sari.
function crowd(pen, p, silk, other) {
  fromBehind(pen, p, { x: 34, y: 76, size: 0.88, hair: 'plait', flowers: true, top: p.sky[1] });
  fromBehind(pen, p, { x: 10.6, y: 75, size: 1, hair: 'bun', flowers: true, top: p.strong, sari: p.mid });
  fromBehind(pen, p, { x: -2, y: 76.5, size: 1.12, hair: 'short', top: silk });
  filming(pen, p, { x: 22.6, y: 78, px: 24, py: 68.4, size: 0.95, sleeve: other, screen: p.light });
  // On his screen: the seller and the sari.
  pen.fill(silk, roundRect(22.6, 67.6, 2.8, 3, 0.2));
  pen.fill(p.brown, oval(24, 66.6, 0.6));
  fromBehind(pen, p, { x: 22.6, y: 78, size: 0.95, hair: 'cap', top: other, cap: p.light });

  fromBehind(pen, p, { x: 66.2, y: 76.4, size: 0.92, hair: 'bun', flowers: true, top: other, sari: p.strong });
  fromBehind(pen, p, { x: 89.6, y: 76.6, size: 0.96, hair: 'plait', flowers: true, top: p.strong });
  fromBehind(pen, p, { x: 101.6, y: 76, size: 1.14, hair: 'short', top: other });

  // An old man with silver hair and a towel on his shoulder.
  const old = { x: 78, y: 74.6, size: 1.05 };
  fromBehind(pen, p, { ...old, hair: 'short', top: p.mid, skin: p.umber });
  pen.fill(p.light, move(HAIR, old), 0.68);
  pen.line(p.deep, 0.35, move('M0.4 -3C-1.4 -2.6 -2.4 -1 -2.3 0.8M0.6 -2.4C-0.6 -1.6 -1 -0.2 -0.9 1.8M0.9 -2.4C1.3 -1.2 1.3 0.4 0.7 2.2M1.2 -3C2.2 -2.2 2.6 -0.8 2.3 0.9', old), 0.3);
  pen.fill(p.light, move('M-7.1 9C-5.9 7.6 -4.4 7.2 -3 6.7L-2.6 18L-6.5 18Z', old));
  pen.fill(p.strong, move(rect(-6.6, 15.4, 3.85, 0.5) + rect(-6.55, 16.4, 3.85, 0.5), old));

  // A small girl looks up at the sari.
  fromBehind(pen, p, { x: 50, y: 89, size: 0.62, hair: 'plait', flowers: true, top: p.mid });

  // Away from the light of the stall they sink into the dark.
  [[-12, 52.5], [60, 52]].forEach(([x, w]) =>
    halftone(pen, p.deep, { x, y: 111, w, rows: 16, gap: 1.9, size: 2.5, opacity: 0.55 }),
  );
}

export default function market(pen, random, p) {
  // The sari in his hands has a gold border, so it takes the accent that is not
  // close to gold. If that one is still warm, the border gets darker lines.
  const parts = (color) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  const gold = parts(p.gold);
  const fromGold = (color) => Math.hypot(...parts(color).map((part, i) => part - gold[i]));
  const [silk, other] = fromGold(p.pop) > 60 ? [p.pop, p.pop2] : [p.pop2, p.pop];
  const weave = fromGold(silk) > 150 ? silk : p.strong;

  pen.on(0);
  sky(pen, p, random);

  pen.on(1);
  roofs(pen, p, random);
  palm(pen, p, { base: 2.6, x: 6.6, y: 22, size: 1.02 });
  // This one goes without the leaf that would hang over the temple tower.
  palm(pen, p, { base: 97.4, x: 94.6, y: 19.6, size: 1.04, flip: true, leaves: FRONDS.slice(0, -1) });
  lights(pen, p, FAR);
  inside(pen, p);

  pen.on(2);
  pen.fill(p.deep, rect(-12, 80, 124, 32));
  neighbour(pen, p, false);
  neighbour(pen, p, true);
  halftone(pen, p.strong, { x: 38, y: 84.9, w: 24, rows: 8, gap: 1.9, size: 1.7, up: false, opacity: 0.75 });
  posts(pen, p);
  man(pen, p);
  woman(pen, p, other, fromGold(other) > 60 ? p.gold : p.strong);
  counter(pen, p);
  goods(pen, p, silk, other);
  sari(pen, p, silk, weave);
  hands(pen, p);
  charm(pen, p, 83.5, 45);
  awning(pen, p);

  pen.on(3);
  lights(pen, p, NEAR);
  crowd(pen, p, silk, other);
}
