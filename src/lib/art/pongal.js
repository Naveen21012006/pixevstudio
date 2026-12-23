import { arc, curve, halftone, move, onRope, oval, petal, poly, rect, rope, spot, wedge } from './kit.js';

// Pongal morning: milk boils over in a painted clay pot on a stove of three
// bricks. The sun is up behind it, sugarcane makes the arch, and a sikku kolam is
// drawn on the swept ground in front.

const sin = (degrees) => Math.sin((degrees * Math.PI) / 180);
const cos = (degrees) => Math.cos((degrees * Math.PI) / 180);
const range = (from, to, steps) => Array.from({ length: steps + 1 }, (_, i) => from + ((to - from) * i) / steps);
const text = ([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`;
const mirror = ([x, y]) => [100 - x, y];

// Small round dots of one size, as one path for pen.line.
const specks = (list) => list.map(([x, y]) => `M${text([x, y])}L${text([x + 0.02, y])}`).join('');

// Points along a bent line from a to b, pulled towards c.
const bow = (a, c, b, steps = 6) =>
  range(0, 1, steps).map((t) => [0, 1].map((k) => (1 - t) ** 2 * a[k] + 2 * (1 - t) * t * c[k] + t * t * b[k]));

// A ribbon along a line of points: running milk, cane blades, bananas. left and
// right are the half widths at each point, seen from its start. A minus width lies
// across the line, which gives a strip down one side.
function ribbon(points, left, right = left) {
  const edge = (widths, side) =>
    points.map(([x, y], i) => {
      const [ax, ay] = points[Math.max(0, i - 1)];
      const [bx, by] = points[Math.min(points.length - 1, i + 1)];
      const k = (side * widths[i]) / Math.hypot(bx - ax, by - ay);
      return [x + (by - ay) * k, y - (bx - ax) * k];
    });
  return `${curve(edge(left, 1))}${curve(edge(right, -1).reverse()).replace('M', 'L')}Z`;
}

// Fire, grain, bananas and marigolds need a true yellow and a true orange. They
// have another name in every colour set, so take the closest one.
function closest(p, [r, g, b]) {
  const far = (hex) => {
    const [r2, g2, b2] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    return Math.hypot(r - r2, g - g2, b - b2);
  };
  return [...p.sky, p.sun, p.pop, p.pop2, p.gold, p.kumkum].reduce((best, hex) => (far(hex) < far(best) ? hex : best));
}

// Broad leaves: [x, y, angle, length, width, bend]. The half that faces down is
// darker, the rib and the veins are light. dark puts a whole row further back.
function leaves(pen, p, list, { belly = 0.5, veins = 0, dark = 0 } = {}) {
  let body = '';
  let shade = '';
  let ribs = '';
  let lines = '';
  list.forEach(([x, y, angle, length, width, bend = 0]) => {
    // The same corners as petal() has. side is 0 for the rib, -1 or 1 for an edge.
    const at = (along, across) => [x + along * cos(angle) - across * sin(angle), y + along * sin(angle) + across * cos(angle)];
    const near = (side) => at(length * belly * 0.55, (side * width) / 1.5 + bend * 0.4);
    const far = (side) => at(length * belly * 1.25, (side * width) / 1.5 + bend);
    const tip = at(length, bend);
    const down = cos(angle) < 0 ? -1 : 1;
    body += petal(x, y, angle, length, width, belly, bend);
    shade += `M${text([x, y])}C${text(near(down))} ${text(far(down))} ${text(tip)}C${text(far(0))} ${text(near(0))} ${text([x, y])}Z`;
    ribs += `M${text([x, y])}C${text(near(0))} ${text(far(0))} ${text(at(length * 0.95, bend))}`;
    // Veins start on the rib and stop short of the edge.
    const on = (t, side) =>
      [0, 1].map(
        (k) => (1 - t) ** 3 * [x, y][k] + 3 * (1 - t) ** 2 * t * near(side)[k] + 3 * (1 - t) * t * t * far(side)[k] + t ** 3 * tip[k],
      );
    for (let i = 0; i < veins; i += 1) {
      const t = 0.2 + (i * 0.6) / veins;
      lines += `M${text(on(t + 0.15, -0.82))}L${text(on(t, 0))}L${text(on(t + 0.15, 0.82))}`;
    }
  });
  pen.fill(p.leaf, body);
  pen.fill(p.deep, dark ? body : shade, dark || 0.26);
  if (lines) pen.line(p.light, 0.35, lines, 0.3);
  pen.line(p.light, 0.42, ribs, dark ? 0.5 : 0.85);
}

// ---- Far away: sky, sun, fields and a hut ----
const SUN = [50, 41];

function sunrise(pen, p) {
  const [x, y] = SUN;
  pen.fill(p.sky[0], rect(-12, -12, 124, 124));
  let rays = '';
  let points = '';
  for (let a = 0; a < 360; a += 15) rays += wedge(x, y, 20, 96, a - 3.7, a + 3.7);
  for (let a = 0; a < 360; a += 10) {
    points += poly([spot(x, y, 33, a - 3.6), spot(x, y, a % 20 ? 40.5 : 44, a), spot(x, y, 33, a + 3.6)]);
  }
  pen.fill(p.sky[1], rays);
  pen.dot(p.sky[2], x, y, 46);
  pen.fill(p.sky[3], points);
  pen.dot(p.sky[3], x, y, 35);
  pen.dot(p.sun, x, y, 32);
  // Blue and green sets have a cool p.mid, but the sun is always warm.
  const [red, green, blue] = [1, 3, 5].map((i) => parseInt(p.mid.slice(i, i + 2), 16));
  pen.dot(red > Math.max(green, blue) ? p.mid : p.gold, x, y, 28.5);
  // The next field, far off.
  pen.fill(p.sky[1], `${curve([[-14, 53], [18, 52], [50, 53.4], [82, 52], [114, 53]])}L114 114L-14 114Z`);
}

// A low mound keeps the hut dry when the field is flooded.
function hut(pen, p, x, y) {
  pen.fill(
    p.leaf,
    `M${x - 12} ${y + 3}C${x - 7.5} ${y + 1.4} ${x - 6} ${y - 0.8} ${x} ${y - 0.8}C${x + 6} ${y - 0.8} ${x + 7.5} ${y + 1.4} ${x + 12} ${y + 3}C${x + 6} ${y + 4.6} ${x - 6} ${y + 4.6} ${x - 12} ${y + 3}Z`,
  );
  const put = (d) => move(d, { x, y, size: 0.48 });
  pen.fill(p.light, put(rect(-6.4, -9, 12.8, 9)));
  pen.fill(p.kumkum, put(rect(-6.4, -1.8, 12.8, 1.8)));
  pen.fill(p.deep, put(rect(-4.8, -5.4, 3.2, 5.4) + rect(1.6, -5, 3, 2.6)));
  // Thatch, thick and a little shaggy at the edge.
  const edge = range(9.2, -9.2, 14).map((dx, i) => [dx, -6.2 + (i % 2) * 0.9]);
  pen.fill(p.umber, put(`M-9.2 -6.2C-7.4 -9.8 -5.4 -12.8 -4 -16L4 -16C5.4 -12.8 7.4 -9.8 9.2 -6.2${poly(edge).replace('M', 'L')}`));
  pen.line(p.brown, 0.35, put('M-4.4 -13.8L4.4 -13.8M-3.4 -12.4L-6.4 -7.8M-1.2 -12.4L-2.2 -7.8M1.2 -12.4L2.2 -7.8M3.4 -12.4L6.4 -7.8'));
}

// Ripe paddy: green stalks, and ears bent down with grain.
function paddy(pen, p) {
  let stalks = '';
  let ears = '';
  [[62, 85, 5.2, 0.86], [66.6, 67, 6.1, 1.06]].forEach(([y, from, gap, size]) => {
    for (let x = from; x < 113; x += gap) {
      [false, true].forEach((flip) => {
        const at = { x: flip ? 100 - x : x, y, size, flip };
        stalks += move('M0 0Q0.2 -3.6 2 -4.8M0 0Q-0.2 -3 -1.6 -4M0 0Q-1 -1.4 -2.6 -1.8', at);
        ears += move('M1.9 -4.9Q3.7 -5.9 4.3 -3.2M-1.5 -4.1Q-3 -5 -3.6 -2.8', at);
      });
    }
  });
  pen.line(p.leaf, 0.5, stalks);
  pen.beads(p.yellow, 0.95, 0.75, ears);
}

// There is a white egret in every paddy field. (x, y) is where its feet are.
function egret(pen, p, x, y) {
  const put = (d) => move(d, { x, y, size: 0.66 });
  pen.line(p.deep, 0.35, put('M-0.6 -4L-0.8 0M0.7 -4L1.6 -2L0.9 0'));
  pen.fill(p.gold, put('M3 -11.9L6.6 -10.8L3.1 -10.7Z'));
  pen.fill(p.light, put(`${petal(2.4, -5.8, 168, 8.4, 3, 0.4, 0.5)}${oval(2.7, -11.3, 0.95, 0.75)}`));
  pen.line(p.light, 0.62, put('M1.6 -5.8C4 -7 0.6 -9 2.5 -11.2'));
}

function fields(pen, p) {
  const land = `${curve([[-14, 56.4], [16, 55.8], [50, 57.4], [84, 55.8], [114, 56.4]])}L114 114L-14 114Z`;
  pen.fill(p.leaf, land);
  pen.fill(p.deep, land, 0.4);
  hut(pen, p, 74.4, 55.6);
  paddy(pen, p);
  egret(pen, p, 23.2, 62.4);
}

// ---- Sugarcane: dark red, with a ring of white bloom at every joint ----
function cane(pen, p, [a, b, c, d], joints, width) {
  const at = (t) =>
    [0, 1].map((k) => (1 - t) ** 3 * a[k] + 3 * (1 - t) ** 2 * t * b[k] + 3 * (1 - t) * t * t * c[k] + t ** 3 * d[k]);
  const stalk = `M${text(a)}C${text(b)} ${text(c)} ${text(d)}`;
  // Straight across the cane, for the strips of light and shade and the joints.
  const long = Math.hypot(d[0] - a[0], d[1] - a[1]);
  const nx = (a[1] - d[1]) / long;
  const ny = (d[0] - a[0]) / long;
  const strip = (k) => move(stalk, { x: nx * k * width, y: ny * k * width });
  pen.line(p.kumkum, width, stalk);
  pen.line(p.deep, width, stalk, 0.3);
  pen.line(p.deep, width * 0.4, strip(0.3), 0.42);
  pen.line(p.light, width * 0.17, strip(-0.22), 0.3);
  const across = (k) =>
    range(1 / joints, 1 - 1 / joints, joints - 2)
      .map((t) => {
        const [x, y] = at(t);
        const w = width / 2;
        return `M${text([x + ny * k - nx * w, y - nx * k - ny * w])}L${text([x + ny * k + nx * w, y - nx * k + ny * w])}`;
      })
      .join('');
  pen.line(p.light, 0.8, across(-0.55));
  pen.line(p.deep, 0.6, across(0.3));
}

function canes(pen, p) {
  // Long blades rise from the joints and hang down at the tip.
  const blades = [
    [[17, 12], [7, -2], [0, 24], 1.5],
    [[10.4, 34], [2, 20], [-8, 46], 1.5],
    [[30.4, 20], [20, 8], [13, 35], 1.5],
  ];
  let body = '';
  let shade = '';
  let ribs = '';
  blades.flatMap(([a, c, b, w]) => [[a, c, b, w], [mirror(a), mirror(c), mirror(b), w]]).forEach(([a, c, b, w]) => {
    const points = bow(a, c, b, 5);
    const wide = [0.5, 1, 1, 0.8, 0.5, 0].map((v) => v * w);
    const none = wide.map(() => 0);
    body += ribbon(points, wide);
    shade += b[0] < a[0] ? ribbon(points, wide, none) : ribbon(points, none, wide);
    ribs += curve(points.slice(0, 5));
  });
  pen.fill(p.leaf, body);
  pen.fill(p.deep, shade, 0.26);
  pen.line(p.light, 0.42, ribs, 0.85);
  const outer = [[-1, 114], [1, 74], [5, 34], [27, -14]];
  const inner = [[9, 114], [11, 72], [17, 32], [52, -14]];
  [outer, outer.map(mirror)].forEach((path) => cane(pen, p, path, 11, 2.8));
  [inner, inner.map(mirror)].forEach((path) => cane(pen, p, path, 12, 3.2));
}

// ---- The pot ----
const POT = { x: 50, y: 56, rx: 18.8, ry: 12.8 };

// How wide the pot is at a height: lip, neck, shoulder, then the round belly.
const NECK = [[34, 12.4], [37.6, 13.4], [40.8, 13.4], [41.6, 12.2], [43.6, 10.4], [45.2, 11.2], [46.6, 12.76]];
function radius(y) {
  if (y >= 46.6) return POT.rx * Math.sqrt(Math.max(0, 1 - ((y - POT.y) / POT.ry) ** 2));
  const i = Math.max(1, NECK.findIndex(([height]) => height >= y));
  const [[y1, r1], [y2, r2]] = [NECK[i - 1], NECK[i]];
  return r1 + ((r2 - r1) * (y - y1)) / (y2 - y1);
}

// A point on the pot, seen a little from above. turn goes round it: -90 is the
// left edge, 0 the front, 90 the right edge.
const onPot = (y, turn, r = radius(y)) => [POT.x + r * sin(turn), y + r * 0.16 * cos(turn)];

// A patch of the pot between two heights and two turns.
const patch = (y1, y2, from = -90, to = 90) =>
  poly([
    ...range(from, to, 14).map((a) => onPot(y1, a)),
    ...range(y1, y2, 5).map((y) => onPot(y, to)),
    ...range(to, from, 14).map((a) => onPot(y2, a)),
    ...range(y2, y1, 5).map((y) => onPot(y, from)),
  ]);

const hoop = (y) => curve(range(-80, 80, 8).map((a) => onPot(y, a)));

// Rice flour patterns for the red band. The name picks one. The long streams of
// milk run down at about 30 degrees, between two motifs.
const BAND = 55.5;
const PATTERNS = [
  // Flowers of six dots, thinner towards the sides, and dots between them.
  (pen, p) => {
    [15, 45, 70].forEach((turn) => {
      const petals = [-turn, turn].flatMap((a) => {
        const [x, y] = onPot(BAND, a);
        return range(0, 300, 5).map((b) => [x + cos(b) * 1.8 * cos(a), y + sin(b) * 1.8]);
      });
      pen.line(p.light, 2 * cos(turn), specks(petals));
    });
    pen.line(p.yellow, 1.1, specks([-45, -15, 15, 45].map((a) => onPot(BAND, a))));
    pen.line(p.light, 0.85, specks([-60, 0, 60].flatMap((a) => [-1.8, 0, 1.8].map((dy) => onPot(BAND + dy, a)))));
  },
  // Diamonds, and four dots between them.
  (pen, p) => {
    const gem = (size) =>
      range(-75, 75, 5).map((a) => {
        const [x, y] = onPot(BAND, a);
        return poly([[x, y - size], [x + size * cos(a), y], [x, y + size], [x - size * cos(a), y]]);
      }).join('');
    pen.fill(p.light, gem(2.6));
    pen.fill(p.kumkum, gem(1.1));
    const dots = [[-1.7, 0], [0, -5], [0, 5], [1.7, 0]];
    pen.line(p.light, 0.95, specks([-60, 0, 60].flatMap((a) => dots.map(([dy, turn]) => onPot(BAND + dy, a + turn)))));
  },
  // A row of dots with one line looped round them.
  (pen, p) => {
    const wave = (side) => curve(range(-75, 75, 20).map((a, i) => onPot(BAND + [0, 2, 0, -2][i % 4] * side, a)));
    pen.line(p.light, 0.6, wave(1) + wave(-1));
    pen.line(p.light, 1.5, specks(range(-52.5, 52.5, 7).map((a) => onPot(BAND, a))));
  },
];

function clay(pen, p, pattern) {
  const { x, y, rx, ry } = POT;
  pen.fill(p.brown, `${oval(x, y, rx, ry)}M38 40L62 40C61 41.6 60.3 42.4 60.4 43.6C60.5 45.2 62 45.8 64 47L36 47C38 45.8 39.5 45.2 39.6 43.6C39.7 42.4 39 41.6 38 40Z`);
  // The painted band, with a white line on each side and a row of dots below.
  pen.fill(p.kumkum, patch(51.8, 59.2));
  pen.line(p.light, 0.5, hoop(51.8) + hoop(59.2));
  pattern(pen, p);
  pen.line(p.light, 1.1, specks(range(-66, 66, 11).map((a) => onPot(60.9, a))));
  // Shade on the right, and soot from the fire over the end of it.
  pen.fill(p.umber, patch(50, 62.8, 50, 90), 0.5);
  const low = (from, to) => arc(x, y, rx, from, to, ry);
  const right = (angle) => text(spot(x, y, rx, angle, ry));
  const soot = `${low(34, 146)}Q50 67 ${right(34)}Z`;
  pen.fill(p.umber, soot);
  pen.fill(p.deep, soot, 0.45);
  // The flames light up the lowest edge.
  pen.fill(p.gold, `${low(34, 146)}C41 68.8 59 68.8 ${right(34)}Z`);
  // The neck is in the shade of the lip, with the thread round it.
  pen.fill(p.umber, 'M38 40L62 40C61 41.6 60.3 42.4 60.4 43.6C60.5 44.6 60.9 45.1 61.6 45.6Q50 49 38.4 45.6C39.1 45.1 39.5 44.6 39.6 43.6C39.7 42.4 39 41.6 38 40Z');
  pen.line(p.yellow, 0.7, curve([[37.4, 44.6], [43, 45.5], [50, 45.9], [57, 45.5], [62.6, 44.6]]));
  // The lip, with a red line painted on it.
  pen.fill(p.brown, `${arc(x, 37.8, 13.5, 180, 360, 2.1)}${arc(x, 41.1, 13.5, 0, 180, 2.15).replace('M', 'L')}Z`);
  pen.fill(p.umber, oval(x, 37.8, 12.7, 1.6));
  pen.line(p.kumkum, 0.5, arc(x, 40.7, 13.2, 8, 172, 2.15));
}

// The milk rises out of the mouth as froth and runs down the pot.
function milk(pen, p, random) {
  const more = (n) => random() * n;
  // Each stream is [turn, middle of its last drop, size of that drop]. The first
  // two leave the pot as one.
  const streams = [
    [-30, 60 + more(1.6), 1.5],
    [-15.5, 50.6 + more(1.8), 1.2],
    [7, 44.6 + more(0.6), 0.85],
    [29, 55 + more(1.8), 1.35],
    [48, 42.4 + more(0.4), 0.7],
  ];
  // It falls past the neck, then keeps to the round of the belly.
  const flow = (y, turn) => {
    const t = Math.max(0, Math.min(1, (y - 43) / 13));
    return onPot(y, turn, 12.8 + (POT.rx - 12.8) * t * t * (3 - 2 * t));
  };
  let runs = '';
  let shade = '';
  streams.forEach(([turn, end, size]) => {
    // Wide where it leaves the froth, thinner on the way down, then a round drop.
    const neck = end - 2.1 * size;
    const upper = [37, 38.7, 40, 41.5, 45, 49, 53].filter((y) => y < neck - 0.4);
    const wide = upper.map((y, i) => ([1.5, 0.7, 0.2][i] ?? 0) + size * (0.92 - (0.28 * (y - 37)) / (neck - 37)));
    const drop = [[-2.1, 0.64], [-1.1, 0.82], [-0.3, 1], [0.35, 0.92], [0.8, 0.55]];
    // The drop hangs straight down from the end of the stream.
    const on = (y) => [flow(Math.min(y, end - 2.4 * size), turn)[0], flow(y, turn)[1]];
    const points = [...upper, ...drop.map(([k]) => end + k * size)].map(on);
    wide.push(...drop.map(([, k]) => k * size));
    const side = (k) => points.map(([x, y], i) => [x + wide[i] * k, y]);
    runs += `${curve([...side(1), on(end + size), ...side(-1).reverse()])}Z`;
    shade += curve(side(0.5).slice(Math.min(4, upper.length), -1));
  });
  // A thin dark edge keeps the milk apart from the white patterns.
  pen.line(p.deep, 0.8, runs, 0.34);
  pen.fill(p.light, `${oval(50, 38.2, 12.5, 2.2)}${oval(50, 36, 11.6, 5.6)}${runs}`);
  // Froth: big bubbles on top, small ones along the rim.
  const froth = [
    [39.6, 36.6, 1.5], [40.9, 33.8, 2], [43.5, 31.6, 2.3], [46.8, 30.1, 2.6], [50.8, 29.6, 2.9], [54.6, 30.8, 2.5], [57.4, 32.8, 2.2], [59.4, 35, 1.9], [60.7, 37.2, 1.3],
    [38.4, 38.4, 0.9], [62, 38, 0.6], [48.9, 41.2, 0.9], [53.9, 41, 0.8],
    [39.6, 40.5, 0.6], [40.7, 41.2, 0.4], [61.5, 40, 0.5],
  ];
  froth.forEach(([x, y, r]) => pen.dot(p.light, x, y, r));
  // The shaded side of a few of them.
  const moon = ([x, y, r]) =>
    `${arc(x, y, r * 0.86, -30, 115)}Q${text(spot(x, y, r * 0.95, 42.5))} ${text(spot(x, y, r * 0.86, -30))}Z`;
  const shaded = [froth[2], froth[4], froth[5], froth[6], froth[7], [46.6, 35.4, 1.5], [52.4, 35.6, 1.9], [56.4, 37.6, 1.1], [42.6, 37.4, 1]];
  pen.fill(p.mid, shaded.map(moon).join(''), 0.75);
  pen.line(p.mid, 0.42, shade, 0.7);
  // Drops in the air, their tails pointing back at the pot.
  const splash = 'M0 -1.8C0.6 -0.8 1 -0.1 1 0.5C1 1.1 0.5 1.5 0 1.5C-0.5 1.5 -1 1.1 -1 0.5C-1 -0.1 -0.6 -0.8 0 -1.8Z';
  const air = [[37.6, 28.6, 0.75, 135], [43.4, 26.4, 0.6, 160], [57.8, 26.2, 0.85, 205], [62.6, 30, 0.65, 230], [52, 25.2, 0.45, 185]];
  pen.fill(p.light, air.map(([x, y, size, turn]) => move(splash, { x: x + more(1) - 0.5, y, size, turn })).join(''));
}

// Fresh turmeric tied to the neck on both sides: leaves and roots grow from the
// same knot.
const KNOT = [36.4, 44.8];
const both = (d) => [false, true].map((flip) => move(d, { x: flip ? 100 - KNOT[0] : KNOT[0], y: KNOT[1], size: 0.9, flip })).join('');

function turmericLeaves(pen, p) {
  const [x, y] = KNOT;
  [[-170, 14, 3.6, -2], [-104, 17, 3.9, 1], [-126, 19, 4.6, -1], [-150, 18.6, 4.4, -1.6]].forEach(([angle, length, width, bend]) =>
    leaves(pen, p, [[x, y, angle, length, width, bend], [100 - x, y, 180 - angle, length, width, -bend]], { belly: 0.6, veins: 7 }),
  );
}

function turmericRoots(pen, p) {
  // One knobbly root: a thick middle, fingers, and buds on the fingers. Each part
  // is [start, pull, end].
  const parts = [
    [2.7, [[[0, 0.6], [-0.1, 2.4], [-0.5, 4]]]],
    [1.8, [[[-0.4, 2.2], [-2.6, 1.8], [-4.6, 3.8]], [[-0.6, 3.6], [-2, 4.8], [-2.8, 7.2]], [[0, 3.8], [0.6, 6], [0.3, 8.6]], [[0.4, 2.8], [2.2, 3.2], [2.7, 5.4]]]],
    [1.2, [[[-3.2, 2.6], [-3.6, 1.8], [-3.7, 1.1]], [[-2.3, 5.8], [-3.4, 5.8], [-4.4, 6.5]], [[0.5, 6.8], [1.4, 6.9], [2.1, 7.6]]]],
  ];
  const draw = (color, more) =>
    parts.forEach(([width, list]) => pen.line(color, width + more, both(list.map(([a, c, b]) => `M${text(a)}Q${text(c)} ${text(b)}`).join(''))));
  draw(p.umber, 0.6);
  draw(p.gold, 0);
  let rings = '';
  let shine = '';
  parts.slice(0, 2).forEach(([width, list]) =>
    list.forEach(([a, c, b]) => {
      const points = bow(a, c, b, 5);
      points.slice(1, 5).forEach(([x, y], i) => {
        const [x2, y2] = points[i + 2];
        const long = Math.hypot(x2 - x, y2 - y);
        const [ux, uy] = [(x2 - x) / long, (y2 - y) / long];
        const on = (k, along) => text([x - uy * k * width + ux * along, y + ux * k * width + uy * along]);
        rings += `M${on(0.36, 0)}Q${on(0, 0.45)} ${on(-0.36, 0)}`;
      });
      shine += curve(points.slice(2).map(([x, y]) => [x - width * 0.22, y - width * 0.1]));
    }),
  );
  pen.line(p.light, 0.42, both(shine), 0.5);
  pen.line(p.umber, 0.3, both(rings));
  // The thread, wound round the stem and tied in a bow.
  pen.line(p.yellow, 0.55, both('M-1.3 -0.4L1.3 -0.1M-1.3 0.5L1.3 0.8M0 0.2C-2.4 -1.6 -3.2 1 0 0.2C2.4 -1.4 2.8 1.4 0 0.2'));
}

// ---- The stove ----
function bricks(pen, p) {
  const each = (d) => d + move(d, { x: 100, flip: true });
  // Swept earth in the light of the fire, and the long brick at the back.
  pen.fill(p.umber, oval(50, 75.6, 26, 2.8), 0.6);
  pen.fill(p.umber, rect(40.6, 66.4, 18.8, 8.4));
  const top = each(poly([[32, 68.2], [33.8, 66], [42, 66], [40.8, 68.2]]));
  pen.fill(p.brown, top);
  pen.fill(p.gold, top, 0.55);
  pen.fill(p.brown, each(rect(32, 68.2, 8.8, 6.8)));
  pen.fill(p.umber, each(rect(32, 74.1, 8.8, 0.9)));
  pen.fill(p.gold, each(rect(39.9, 68.2, 0.9, 6.8)));
  // The pattern of the pot again, in rice flour.
  const wave = (side) => curve(range(32.9, 39, 6).map((x, i) => [x, 71.2 + [0, 1.25, 0, -1.25][i % 4] * side]));
  pen.line(p.light, 0.4, each(wave(1) + wave(-1)));
  pen.line(p.light, 0.8, each(specks([33.92, 35.95, 37.98].map((x) => [x, 71.2]))));
}

function fire(pen, p, random) {
  [[28.8, 76.4, 46, 73.8], [71.2, 76.4, 54, 73.8]].forEach(([x1, y1, x2, y2]) => {
    pen.line(p.umber, 2.7, `M${x1} ${y1}L${x2} ${y2}`);
    pen.line(p.brown, 1.2, `M${x1} ${y1 - 0.6}L${x2} ${y2 - 0.6}`);
    // The sawn end, with two rings in the wood.
    pen.dot(p.brown, x1, y1, 1.35);
    pen.dot(p.light, x1, y1, 1.35, 0.55);
    pen.line(p.umber, 0.35, oval(x1, y1, 0.85) + oval(x1, y1, 0.25));
  });
  // The wind leans every tongue the same way. Hotter flames inside, each with a
  // shape of its own. Gold and yellow are close in some sets, so the yellow one
  // is made lighter.
  const at = { x: 50, y: 76.4, flip: random() < 0.5 };
  const hot = 'M-3.8 -0.1C-5.2 -1.8 -4.2 -3 -3 -4C-2.3 -4.6 -2 -5.2 -2 -6.2C-0.7 -4.9 -0.3 -3.5 -0.7 -2.3C0.8 -3.4 1.9 -4.8 2 -6.8C3.8 -4.8 5.2 -2 3.8 -0.1C2.2 0.6 -2.2 0.6 -3.8 -0.1Z';
  const flames = [
    [p.orange, 'M-8.2 0.2C-10.8 -2.4 -10.2 -5 -8.4 -6.8C-7.2 -8 -6.5 -9 -6.3 -10.8C-4.9 -9 -4.5 -7.2 -4.9 -5.4C-3 -7.2 -1.6 -9.8 -1.5 -13.8C0.9 -11.4 1.9 -8.6 1.3 -5.8C2.4 -6.8 3 -7.9 3.1 -9.4C4.3 -8 4.7 -6.6 4.5 -5C5.9 -6.6 6.7 -8.6 6.6 -11.6C9.2 -8.8 11 -3.6 8.2 0.2C5 1.4 -5 1.4 -8.2 0.2Z'],
    [p.gold, 'M-6.2 0C-8 -2.2 -7 -4 -5.7 -5.3C-4.9 -6.1 -4.7 -6.9 -4.7 -8C-3.4 -6.6 -3 -5 -3.5 -3.4C-1.7 -4.8 -0.6 -6.8 -0.7 -10C1.2 -8 2 -5.6 1.4 -3.4C3 -4.6 4.3 -6 4.6 -8.2C6.6 -6 8 -2.4 6.2 0C3.6 1 -3.6 1 -6.2 0Z'],
    [p.yellow, hot],
    [p.light, hot, 0.35],
    [p.light, 'M-1.9 -0.2C-2.8 -1.4 -1.8 -2.3 -1.1 -3.7C0 -2.8 0.3 -1.9 0.1 -1.2C0.9 -1.7 1.4 -2.4 1.5 -3.6C2.7 -2.3 3 -1.1 2 -0.2C1 0.2 -1 0.2 -1.9 -0.2Z'],
  ];
  flames.forEach(([color, d, opacity]) => pen.fill(color, move(d, at), opacity));
  // Sparks, in front of the soot.
  pen.line(p.yellow, 0.65, move(specks([[-9.2, -11.1], [-4.1, -10.4], [4.6, -10.6], [9.5, -11]]), at));
}

// ---- The kolam: rows of dots, and one line that goes round every dot, crosses
// itself between them and comes back to where it began. ----
const DOTS = [2, 4, 6, 4, 2];

// From the drawing, where the dots are 2 apart, to the ground seen at a slant.
const ground = ([x, y]) => {
  const near = 1 / (1 - y * 0.026);
  return [50 + x * 3 * near, 89 + y * 1.48 * near];
};

function kolam(pen, p) {
  const isDot = (x, y) => Math.abs(x) < (DOTS[(y + DOTS.length - 1) / 2] ?? 0);
  // The line passes the middle of every side between two dots. Where there is no
  // dot on the other side it turns back, a little wider than it came.
  let [x, y, dx, dy] = [0, 0, 1, 1];
  const line = [];
  do {
    const flat = x % 2 !== 0;
    const [a, b] = flat ? [isDot(x, y - 1), isDot(x, y + 1)] : [isDot(x - 1, y), isDot(x + 1, y)];
    const out = a === b ? 0 : a ? 0.2 : -0.2;
    const way = a === b ? [dx * 0.7, dy * 0.7] : flat ? [dx, 0] : [0, dy];
    line.push({ at: flat ? [x, y + out] : [x + out, y], way });
    if (out && flat) dy = -dy;
    if (out && !flat) dx = -dx;
    x += dx;
    y += dy;
  } while (x || y || dx !== 1 || dy !== 1);
  const step = ({ at, way }, k) => text(ground([at[0] + way[0] * k, at[1] + way[1] * k]));
  const loops = line.map((from, i) => {
    const to = line[(i + 1) % line.length];
    return `C${step(from, 0.66)} ${step(to, -0.66)} ${step(to, 0)}`;
  });
  // A border of red earth curls round the outer dots, clockwise.
  const outer = [[-1, -4], [1, -4], [3, -2], [5, 0], [3, 2], [1, 4], [-1, 4], [-3, 2], [-5, 0], [-3, -2]];
  const R = 1.95;
  const border = outer.flatMap(([bx, by], i) => {
    // Where the circle round this dot meets the circle round the next or the last.
    const meet = (side) => {
      const [cx, cy] = outer[(i + side + outer.length) % outer.length];
      return Math.atan2(cy - by, cx - bx) - side * Math.acos(Math.hypot(cx - bx, cy - by) / 2 / R);
    };
    const from = meet(-1);
    const turn = (meet(1) - from + Math.PI * 4) % (Math.PI * 2);
    return range(0.1, 0.9, 4).map((t) => ground([bx + Math.cos(from + turn * t) * R, by + Math.sin(from + turn * t) * R]));
  });
  pen.line(p.kumkum, 0.7, curve(border, true));
  pen.line(p.light, 0.7, `M${step(line[0], 0)}${loops.join('')}Z`);
  const dots = DOTS.flatMap((n, row) => range(1 - n, n - 1, n - 1).map((dot) => ground([dot, row * 2 - DOTS.length + 1])));
  pen.line(p.light, 1.15, specks(dots));
}

// ---- In front: offerings on banana leaves, and the thoranam ----
// Marigolds of one size and colour: two rings of petals round a heart.
function marigolds(pen, p, color, heart, r, list) {
  const petals = (tone, count, ring, size, opacity) => {
    const rings = list.map(([x, y]) => oval(x, y, r * ring)).join('');
    pen.beads(tone, r * size, (r * ring * 2 * Math.PI) / count, rings, opacity);
  };
  petals(color, 9, 0.72, 0.62);
  pen.line(color, r * 1.44, specks(list));
  petals(p.deep, 7, 0.38, 0.62, 0.26);
  petals(color, 7, 0.38, 0.4);
  pen.line(heart, r * 0.56, specks(list));
}

function bananaLeaf(pen, p, put) {
  pen.fill(p.leaf, put('M-27 3C-20 -8 -4 -12 10 -10C20 -8.6 26 -4 30 1.5C24 7.6 12 11.4 -2 11C-14 10.6 -23 7.6 -27 3Z'));
  pen.fill(p.deep, put('M-27 3Q0 0 30 1.5C24 7.6 12 11.4 -2 11C-14 10.6 -23 7.6 -27 3Z'), 0.26);
  let veins = '';
  for (let x = -19; x < 17; x += 3.6) {
    const s = 1 - ((x - 2) / 30) ** 2;
    veins += `M${text([x + 4.4, -9 * s])}Q${text([x + 1, -4 * s])} ${text([x, 1.6])}Q${text([x + 1, 6 * s])} ${text([x + 4.4, 9.4 * s])}`;
  }
  pen.line(p.light, 0.35, put(veins), 0.3);
  pen.fill(p.light, put('M-31 2.8Q0 -0.6 29.4 1.5Q0 0.5 -31 4Z'), 0.85);
}

// A hand of bananas on its side. The last number tells how far a banana lies on
// the one before it. A thin dark line, thinner at its end, keeps those two apart.
function bananas(pen, p, put) {
  const wide = [1, 1.9, 2.5, 2.6, 2.3, 1.5, 0.7];
  const times = (k, from = 0, to = 7) => wide.slice(from, to).map((w) => w * k);
  [
    [[10.4, -8.4], [4, -4.4], [-6.6, -11.4], 0],
    [[10.2, -7.8], [2.6, 0.6], [-10.4, -5.6], 5],
    [[10.4, -7], [5.4, 6.4], [-11.4, 1], 5],
    [[10.9, -6.6], [10.4, 12.4], [-8.4, 8.4], 4],
  ].forEach(([a, c, b, on]) => {
    const points = bow(a, c, b);
    const line = times(1, 0, on).map((w, i) => w + 0.55 - (0.45 * i) / (on - 1));
    if (on) pen.fill(p.umber, put(ribbon(points.slice(0, on), times(-1, 0, on), line)));
    pen.fill(p.yellow, put(ribbon(points, wide)));
    pen.fill(p.orange, put(ribbon(points, wide, times(-0.2))), 0.38);
    pen.fill(p.light, put(ribbon(points.slice(1, 6), times(-0.35, 1, 6), times(0.75, 1, 6))), 0.5);
    const [[x, y], [x2, y2]] = [points[5], points[6]];
    pen.line(p.umber, 1.1, put(`M${text([x2, y2])}L${text([x2 + (x2 - x) * 0.3, y2 + (y2 - y) * 0.3])}`));
  });
  // The green crown they all grow from, cut at the end.
  pen.fill(p.leaf, put('M8.6 -9C10 -9.8 10.9 -11.2 11.4 -13.4L14.6 -12.4C14.2 -9.6 13.4 -7.2 12.4 -5C11.2 -5.4 9.4 -7 8.6 -9Z'));
  pen.line(p.light, 0.5, put('M11.8 -13L14.2 -12.2'), 0.6);
}

function coconut(pen, p, put) {
  [[-5.4, -2.6, -14], [6, 0.6, 12]].forEach(([x, y, turn]) => {
    const at = (d) => put(move(d, { x, y, turn }));
    pen.fill(p.umber, at(oval(0, 1.1, 7, 6.4)));
    pen.fill(p.brown, at(oval(0, 0, 7, 5.6)));
    pen.fill(p.light, at(oval(0, 0, 6.1, 4.7)));
    pen.fill(p.gold, at(oval(0, 0.3, 4.1, 2.9)), 0.26);
    pen.fill(p.brown, at(oval(0, 0.3, 4.1, 2.9)), 0.14);
    pen.fill(p.light, at(oval(-1.5, -0.5, 1, 0.6)));
  });
}

function offerings(pen, p) {
  bananaLeaf(pen, p, (d) => move(d, { x: 3.4, y: 90, turn: -14, size: 0.86 }));
  bananaLeaf(pen, p, (d) => move(d, { x: 96.6, y: 90, turn: 14, size: 0.86, flip: true }));
  coconut(pen, p, (d) => move(d, { x: 14, y: 81.6, size: 0.9 }));
  bananas(pen, p, (d) => move(d, { x: 83, y: 82.4, size: 0.8 }));
  marigolds(pen, p, p.gold, p.orange, 2.9, [[25.6, 91], [79.4, 95.2]]);
  marigolds(pen, p, p.orange, p.yellow, 2.9, [[20.2, 95.2], [74.2, 91.2]]);
}

// Mango leaves on a string of jasmine, with marigolds.
function thoranam(pen, p) {
  const swags = [[-10, -5, 50, 3.4, 2.4], [110, -5, 50, 3.4, 2.4]];
  const back = [];
  const front = [];
  const flowers = [];
  swags.forEach((swag, side) => {
    range(0, 1, 7).forEach((t, i) => {
      // Both strings end at one flower in the middle.
      if (i < 7 || side) flowers.push([...onRope(...swag, t), i % 2]);
      // The bunch hangs there, so no leaves.
      if (i > 5) return;
      const [x, y] = onRope(...swag, t + 0.5 / 7);
      back.push([x, y, 109, 9.6, 3.2, 0.5], [x, y, 71, 9.6, 3.2, -0.5]);
      front.push([x, y - 0.4, 90, 10.6, 3.8, 0]);
    });
  });
  leaves(pen, p, back, { belly: 0.46, dark: 0.42 });
  leaves(pen, p, front, { belly: 0.46 });
  kaappu(pen, p, 50, 4.6);
  pen.beads(p.light, 1.2, 1, swags.map((swag) => rope(...swag)).join(''));
  const of = (kind) => flowers.filter((flower) => flower[2] === kind).map(([x, y]) => [x, y + 0.4]);
  marigolds(pen, p, p.gold, p.orange, 2.5, of(0));
  marigolds(pen, p, p.orange, p.yellow, 2.5, of(1));
}

// The bunch that every house here ties up on the day before Pongal: neem leaves,
// white poolai and yellow aavaram flowers.
function kaappu(pen, p, x, y) {
  const at = (angle, r) => spot(x, y, r, angle);
  const neem = [140, 90, 40].map((angle) => {
    const pairs = [4, 5.9, 7.8].flatMap((r) => [-40, 40].map((side) => petal(...at(angle, r), angle + side, 3.3, 1.05, 0.5, side / 90)));
    return pairs.join('') + petal(...at(angle, 9), angle, 3.4, 1.1);
  });
  pen.fill(p.leaf, neem.join(''));
  pen.line(p.leaf, 0.4, [140, 90, 40].map((angle) => poly([at(angle, 0), at(angle, 9.4)], false)).join(''));
  // Poolai is white wool all along the stalk.
  const wool = [162, 115, 65, 18].map((angle) => poly([at(angle, 3.4), at(angle, 7.6)], false)).join('');
  pen.beads(p.light, 1.45, 1.05, wool);
  const flowers = [[-3, 0.8], [3, 0.8], [-1.3, 2.6], [1.3, 2.6]].map(([dx, dy]) => [x + dx, y + dy]);
  pen.line(p.yellow, 1.1, specks(flowers.flatMap(([fx, fy]) => range(0, 288, 4).map((turn) => spot(fx, fy, 0.85, turn - 90)))));
  pen.line(p.orange, 0.8, specks(flowers));
}

export default function pongal(pen, random, colors) {
  const p = { ...colors, yellow: closest(colors, [255, 205, 60]), orange: closest(colors, [240, 80, 30]) };

  pen.on(0);
  sunrise(pen, p);

  pen.on(1);
  fields(pen, p);
  canes(pen, p);

  pen.on(2);
  pen.fill(p.deep, `${curve([[-14, 67.6], [20, 66.6], [50, 65.8], [80, 66.6], [114, 67.6]])}L114 114L-14 114Z`);
  halftone(pen, p.strong, { x: -8, y: 70, w: 116, rows: 5, gap: 3, size: 1.9, up: false, opacity: 0.55 });
  kolam(pen, p);
  bricks(pen, p);
  turmericLeaves(pen, p);
  clay(pen, p, PATTERNS[Math.floor(random() * PATTERNS.length)]);
  milk(pen, p, random);
  turmericRoots(pen, p);
  fire(pen, p, random);

  pen.on(3);
  offerings(pen, p);
  thoranam(pen, p);
}
