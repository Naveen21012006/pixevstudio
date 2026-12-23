import { arc, curve, glow, halftone, move, oval, petal, rect, spot, wedge } from './kit.js';

// "Metre coffee" at sunrise: a right hand pours filter coffee from a height, out
// of a brass tumbler into its davara. The filter, a cup that is ready and a plate
// of snacks wait on the counter.

// ---- Paths ----

// Joins open paths into one closed shape.
const join = (...parts) => `${parts.map((d, i) => (i ? d.replace('M', 'L') : d)).join('')}Z`;

// Several ovals as one shape: [x, y, rx, ry] each, ry is optional.
const ovals = (list) => list.map((o) => oval(...o)).join('');

// A band along a line of points. Its width is given at every point.
function ribbon(points, wide) {
  const side = (sign) =>
    points.map(([x, y], i) => {
      const [ax, ay] = points[Math.max(0, i - 1)];
      const [bx, by] = points[Math.min(points.length - 1, i + 1)];
      const off = (wide[i] / 2 / (Math.hypot(bx - ax, by - ay) || 1)) * sign;
      return [x + (by - ay) * off, y - (bx - ax) * off];
    });
  return join(curve(side(1)), curve(side(-1).reverse()));
}

// Like curve(), but it keeps close to the points where a long side meets a
// short corner.
function outline(points) {
  const xy = (x, y) => `${x.toFixed(2)} ${y.toFixed(2)}`;
  const tangent = (i) => {
    const [ax, ay] = points[Math.max(0, i - 1)];
    const [bx, by] = points[Math.min(points.length - 1, i + 1)];
    const length = Math.hypot(bx - ax, by - ay) || 1;
    return [(bx - ax) / length, (by - ay) / length];
  };
  return points.reduce((d, [x, y], i) => {
    if (!i) return `M${xy(x, y)}`;
    const [px, py] = points[i - 1];
    const reach = Math.hypot(x - px, y - py) / 3;
    const [ax, ay] = tangent(i - 1);
    const [bx, by] = tangent(i);
    return `${d}C${xy(px + ax * reach, py + ay * reach)} ${xy(x - bx * reach, y - by * reach)} ${xy(x, y)}`;
  }, '');
}

// ---- Brass vessels, standing on 0,0 ----
// A vessel is a profile of [radius, height] points turned round its middle. k is
// how far we look down on it. A strip runs down its front from u0 to u1 (-1 is
// the left edge, 1 the right).
function strip(profile, u0, u1, k) {
  const side = (u) => profile.map(([r, y]) => [r * u, y + k * r * Math.sqrt(1 - u * u)]);
  const angle = (u) => (Math.acos(u) * 180) / Math.PI;
  const across = ([r, y], from, to) => arc(0, y, r, angle(from), angle(to), k * r);
  return join(
    outline(side(u0)),
    across(profile.at(-1), u0, u1),
    outline(side(u1).reverse()),
    across(profile[0], u1, u0),
  );
}

// One narrow highlight, one narrow shade.
function brass(pen, p, put, profile, k) {
  pen.fill(p.gold, put(strip(profile, -1, 1, k)));
  pen.fill(p.light, put(strip(profile, -0.66, -0.52, k)));
  pen.fill(p.umber, put(strip(profile, 0.68, 0.84, k)));
}

// Lines turned into the metal: [radius, height] each. They have round ends, so
// they stop half a line short of the edge.
const turned = (pen, p, put, k, width, ...rings) =>
  pen.line(
    p.umber,
    width,
    put(
      rings
        .map(([r, y]) => {
          const end = (Math.acos(1 - width / 2 / r) * 180) / Math.PI;
          return arc(0, y, r, end, 180 - end, r * k);
        })
        .join(''),
    ),
  );

const TUMBLER = [[8, -21.4], [7.3, -20.2], [7.1, -18.4], [6.5, -9], [5.9, -1.8], [5.5, 0]];
const DAVARA = [[15, -12], [13.8, -10.9], [13.5, -9.4], [13.2, -5], [12.7, 0]];

function tumbler(pen, p, put, k) {
  brass(pen, p, put, TUMBLER, k);
  // A plain foot keeps the shade apart from the hand behind it.
  pen.line(p.gold, 0.6, put(arc(0, -0.25, 5.5, 18, 162, 5.5 * k)));
  turned(pen, p, put, k, 0.4, [5.95, -2.9], [5.85, -1.9]);
  turned(pen, p, put, k, 0.6, [7.35, -20.4]);
  pen.fill(p.gold, put(oval(0, -21.4, 8.5, 8.5 * k + 0.35)));
  pen.line(p.light, 0.45, put(arc(0, -21.4, 8, 200, 320, 8 * k + 0.15)));
  pen.fill(p.umber, put(oval(0, -21.4, 7.3, 7.3 * k)));
}

function davaraBack(pen, p, put, k) {
  pen.fill(p.gold, put(oval(0, -12, 15.8, 15.8 * k + 0.2)));
  pen.fill(p.umber, put(oval(0, -12, 14.2, 14.2 * k)));
}

function davaraFront(pen, p, put, k) {
  brass(pen, p, put, DAVARA, k);
  turned(pen, p, put, k, 0.9, [13.8, -11]);
  turned(pen, p, put, k, 0.4, [13.2, -5.6]);
  pen.beads(p.umber, 0.6, 1.5, put(arc(0, -7.5, 13.2, 14, 168, 13.2 * k)));
  // The near half of the rolled rim.
  pen.fill(p.gold, put(join(arc(0, -12, 15.8, 0, 180, 15.8 * k), arc(0, -12, 14.2, 180, 0, 14.2 * k))));
  pen.line(p.light, 0.5, put(arc(0, -11.9, 15, 112, 158, 15 * k)));
}

function filterPot(pen, p, put) {
  const k = 0.17;
  brass(pen, p, put, [[7, -13.6], [6.8, -12], [6.8, -1.2], [6.4, 0]], k);
  brass(pen, p, put, [[7.6, -27], [7.1, -25.8], [7.1, -15.6], [6.9, -13.4]], k);
  turned(pen, p, put, k, 0.7, [7, -13.5]);
  turned(pen, p, put, k, 0.4, [7.1, -23.6], [6.8, -3.4]);
  pen.beads(p.umber, 0.5, 1.3, put(arc(0, -22, 7.1, 22, 166, 7.1 * k) + arc(0, -5, 6.8, 22, 166, 6.8 * k)));
  brass(pen, p, put, [[1.2, -31.4], [4.6, -30.6], [7.2, -28.8], [8.1, -27.2]], k);
  turned(pen, p, put, k, 0.7, [8.1, -27]);
  pen.fill(p.umber, put(rect(-0.8, -32.6, 1.6, 1.8)));
  pen.fill(p.gold, put(oval(0, -34, 2.1, 1.9)));
  pen.fill(p.light, put(oval(-0.7, -34.6, 0.55)));
}

// ---- The coffee plant ----
const RIBS = [[3.6, 3], [6.8, 3.1], [10, 2.5], [13, 1.4]];

// Glossy leaves: one half lit, one half in shade.
function leaf(pen, p, x, y, turn, size, flip) {
  const put = (d) => move(d, { x, y, turn, size });
  const s = flip ? -1 : 1;
  const half = (side) =>
    put(`M0 0C4 ${5.4 * side * s} 12 ${5.6 * side * s} 20 ${1.2 * s}C13 ${-0.4 * s} 6 ${-0.6 * s} 0 0Z`);
  const ribs = (list, side) =>
    put(list.map(([v, h]) => `M${v} ${-0.3 * s}Q${v + 1.2} ${h * 0.6 * side * s} ${v + 2.8} ${h * side * s}`).join(''));
  pen.fill(p.leaf, half(1) + half(-1));
  pen.fill(p.deep, half(1), 0.55);
  pen.line(p.deep, 0.36, ribs(RIBS, -1), 0.7);
  pen.line(p.leaf, 0.36, ribs(RIBS.slice(0, 3), 0.9));
}

// Coffee flowers look like jasmine: five narrow white petals.
function blossom(pen, p, x, y, size, turn) {
  let petals = '';
  for (let i = 0; i < 5; i += 1) petals += petal(x, y, turn + i * 72, 3.6 * size, 1.7 * size, 0.6);
  pen.fill(p.light, petals);
  pen.dot(p.gold, x, y, 0.6 * size);
}

// Cherries come in threes: two ripe ones and one still yellow. A thin dark edge
// keeps them apart.
function cherries(pen, p, list) {
  [p.kumkum, p.kumkum, p.gold].forEach((color, n) => {
    const some = list.filter((_, i) => i % 3 === n);
    if (!some.length) return;
    pen.fill(p.deep, ovals(some.map(([x, y, r]) => [x, y, r + 0.32, r * 1.06 + 0.32])));
    pen.fill(color, ovals(some.map(([x, y, r]) => [x, y, r, r * 1.06])));
  });
  pen.fill(p.light, ovals(list.map(([x, y, r]) => [x - r * 0.35, y - r * 0.4, r * 0.24])));
}

// A twig through its points, leaves as [x, y, turn, size], cherries as [x, y, r].
function branch(pen, p, twig, leaves, fruit) {
  pen.line(p.umber, 1.2, curve(twig));
  leaves.forEach(([x, y, turn, size], i) => leaf(pen, p, x, y, turn, size, i % 2 === 1));
  cherries(pen, p, fruit);
}

// ---- The arm and the hand ----
// The right hand of someone who faces us. Arm and palm are behind the tumbler;
// the fingers come over the top of it and down its near side.
const HELD = { x: 25, y: 32, turn: 102 };
const held = (d) => move(d, HELD);

function arm(pen, p) {
  const sleeve = (d) => move(d, { x: 5.2, y: 43.4, turn: -35 });
  const bangle = (from, to) => move(arc(0, 0, 1.7, from, to, 5.22), { x: 18, y: 34.5, turn: -35 });
  pen.fill(p.deep, sleeve(oval(0, 0, 2.4, 7.4)));
  pen.line(p.gold, 1.3, bangle(-90, 90));

  // Forearm, wrist and the back of the hand, then the four knuckles.
  const top = [
    [-7, 45.6], [7, 36.4], [15, 31], [19.4, 27.4], [24, 24.5], [28.4, 23.5], [31.4, 23.8],
    [33, 23.7], [34.2, 23.9], [34.9, 24.3],
    [35.7, 24.1], [36.9, 24.2], [38, 24.5], [38.5, 24.8],
    [39.2, 24.7], [40.5, 24.9], [41.4, 25.3], [41.8, 25.6],
    [42.6, 25.6], [43.7, 26.2], [44.4, 27.6], [43.9, 30.4],
  ];
  const bottom = [[-1, 55.4], [12.6, 44.8], [17.4, 41], [21.2, 37.8], [25, 35.4], [36, 34]];
  pen.fill(p.brown, join(curve(top), curve([...bottom].reverse())));
  const shade = [[0, 51.4], [12, 42], [17.6, 36.8], [21.4, 31.8], [25.4, 28.4]];
  pen.fill(p.umber, join(curve(shade), curve(bottom.slice(0, 5).reverse())));

  pen.line(p.umber, 1.3, move(bangle(-90, -270), { x: -0.7, y: 0.3 }));
  pen.line(p.gold, 1.3, bangle(-90, -270));
  pen.line(p.light, 0.4, bangle(-120, -165));

  // The sleeve, with the arm coming out of it.
  pen.fill(p.pop, sleeve(`${arc(0, 0, 2.4, -90, -270, 7.4)}L-34 9.6L-34 -9.6Z`));
  pen.fill(p.light, sleeve(join(arc(0, 0, 2.4, -90, -270, 7.4), arc(-3, 0, 2.4, -270, -90, 7.65))));
}

// The fingers from the little one, near the base, to the first one, near the rim.
// Each is a line from the knuckle to the tip, with its width at every point.
const FINGERS = [
  { line: [[-7.8, -6.5], [-4.6, -6.4], [-2.2, -6], [-0.4, -5.5]], wide: [3, 2.9, 2.7, 2.5] },
  { line: [[-7.8, -9.7], [-4.8, -9.6], [-1.9, -9.2], [0.7, -8.6]], wide: [3.3, 3.2, 3, 2.7] },
  { line: [[-7.8, -13.1], [-5, -13], [-1.9, -12.6], [1.1, -12]], wide: [3.4, 3.3, 3.1, 2.8] },
  { line: [[-7.8, -16.5], [-5, -16.4], [-2, -16], [0.4, -15.4]], wide: [3.2, 3.2, 3, 2.7] },
];
// The lines between them, from the second joint to where the tips part.
const GAPS =
  'M-5.6 -7.98Q-3.4 -7.9 -1.2 -7.34M-5.6 -11.32Q-3.1 -11.19 -0.6 -10.63M-5.6 -14.77Q-2.75 -14.59 0.1 -13.9';

function fingers(pen, p) {
  const shape = ({ line, wide }, from, dx, dy) => {
    const points = line.slice(from).map(([x, y]) => [x + dx, y + dy]);
    return ribbon(points, wide.slice(from)) + oval(...points.at(-1), wide[3] / 2);
  };
  pen.fill(p.umber, held(FINGERS.map((f) => shape(f, 1, 0.7, -0.6)).join('')));
  // The block behind the fingers closes the gaps at their roots.
  pen.fill(p.brown, held(FINGERS.map((f) => shape(f, 0, 0, 0)).join('') + rect(-7.8, -16.7, 2.2, 11)));
  pen.line(p.umber, 0.42, held(GAPS));
  const nails = FINGERS.map(({ line, wide }) => [...line[3], 1.05, wide[3] * 0.33]);
  pen.fill(p.light, held(ovals(nails)), 0.7);
}

// ---- Something to eat ----
const SNACKS = {
  // Two medu vadai: a rough, crisp crust, a hole in the middle, bits of pepper.
  vadai(pen, p, x, y) {
    const crust = (cx, cy, rx, ry, turn) =>
      curve(
        [1, 0.97, 1.03, 0.98, 1.02, 0.96, 1.01, 0.98, 1.03, 0.98, 1.02, 0.97, 1.02].map((rough, i, all) =>
          spot(cx, cy, rx * rough, (i * 360) / all.length + turn, ry * rough),
        ),
        true,
      );
    [
      [4.6, -2, 10, [[2.6, 0.9], [0.8, 1.7], [-1.9, 1.4], [3.5, -0.3], [1.9, -1.3]]],
      [-4.5, -1.6, 150, [[3.1, 0.4], [1.9, 1.4], [-0.6, 1.8], [2.6, -1], [-2.6, 1]]],
    ].forEach(([dx, dy, turn, pepper]) => {
      const [cx, cy] = [x + dx, y + dy - 0.6];
      pen.fill(p.umber, crust(cx, cy + 0.6, 5.3, 3.4, turn));
      pen.fill(p.brown, crust(cx, cy, 4.9, 2.8, turn));
      pen.line(p.gold, 0.45, arc(cx, cy, 3.7, 176, 226, 1.9) + arc(cx, cy, 3.7, 248, 282, 1.9));
      pen.fill(p.umber, oval(cx, cy, 1.4, 0.75));
      pen.fill(p.umber, ovals(pepper.map(([px, py]) => [cx + px, cy + py, 0.26, 0.2])));
    });
  },
  // Two murukku.
  murukku(pen, p, x, y) {
    [[4.9, -2.2, 150], [-4.8, -1.7, 10]].forEach(([dx, dy, turn]) => {
      const coil = [];
      for (let i = 0; i <= 21; i += 1) coil.push(spot(x + dx, y + dy, 0.4 + i * 0.205, turn + i * 45, 0.3 + i * 0.145));
      pen.fill(p.umber, oval(x + dx, y + dy + 0.5, 5.2, 3.6));
      pen.beads(p.gold, 0.95, 0.6, curve(coil));
    });
  },
};

function plate(pen, p, x, y) {
  pen.fill(p.umber, oval(x, y + 0.7, 13, 3.7));
  pen.fill(p.gold, oval(x, y, 13, 3.6));
  pen.fill(p.leaf, oval(x, y, 10.8, 2.7));
  pen.line(p.light, 0.4, arc(x, y, 12, 120, 170, 3.1));
}

function beans(pen, p, list, tone) {
  const at = ([x, y, turn]) => (d) => move(d, { x, y, turn, size: 0.85 });
  pen.fill(tone, list.map((b) => at(b)(oval(0, 0, 2.5, 1.7))).join(''));
  pen.line(p.deep, 0.45, list.map((b) => at(b)('M-2.2 0.2C-0.8 -1.1 0.8 1.1 2.2 -0.2')).join(''));
}

export default function coffee(pen, random, p) {
  // ---- Morning ----
  pen.on(0);
  const sun = [50, 45];
  glow(pen, p.sky, ...sun, [64, 49]);
  let rays = '';
  for (let i = 0; i < 24; i += 1) rays += wedge(...sun, 30, 110, i * 15 - 3, i * 15 + 3);
  pen.fill(p.sky[3], rays, 0.22);
  pen.dot(p.sky[3], ...sun, 36.5);
  pen.dot(p.sun, ...sun, 31.5);
  pen.beads(p.light, 0.9, 2.967, arc(...sun, 34, 0, 360));

  // ---- The coffee plant ----
  pen.on(1);
  branch(
    pen, p,
    [[112, -6], [94, 5], [76, 9], [61, 6]],
    [
      [61, 6, 185, 0.62], [67, 7.4, 128, 0.85], [67, 7.4, 285, 0.85],
      [80, 8.6, 78, 0.95], [80, 8.6, 232, 0.95], [96, 4, 75, 1], [96, 4, 215, 1],
    ],
    [
      [66, 5.6, 1.7], [68.7, 7.4, 1.7], [66, 9, 1.7],
      [78.6, 6.8, 1.9], [81.8, 8.4, 1.9], [79, 10.4, 1.9],
      [94, 3.4, 2], [97.4, 2.2, 2], [96.6, 6, 2],
    ],
  );
  blossom(pen, p, 74.6, 9, 0.95, 20);
  branch(
    pen, p,
    [[112, 66], [101, 54], [96, 43], [94.5, 33]],
    [[94.5, 33, -100, 0.62], [95.6, 41, 195, 0.85], [95.6, 41, 340, 0.85], [100, 53, 140, 0.95], [100, 53, 330, 0.95]],
    [[94, 39.8, 1.7], [97, 39.6, 1.7], [94.6, 42.6, 1.7], [98, 53, 1.9], [101, 51, 1.9]],
  );
  branch(
    pen, p,
    [[-12, 2], [4, 6], [16, 7], [27, 4]],
    [[27, 4, -8, 0.62], [2, 5.6, 65, 1], [2, 5.6, 300, 1], [16, 7, 55, 0.7], [16, 7, 310, 0.85]],
    [[0.6, 4, 2], [4, 5.4, 2], [1.4, 7.6, 2], [15, 5.6, 1.7], [17.6, 7, 1.7], [15.4, 8.8, 1.7]],
  );
  blossom(pen, p, 9.2, 6.6, 0.9, 50);

  // ---- The counter ----
  pen.on(2);
  pen.fill(p.deep, rect(-12, 76, 124, 36));
  halftone(pen, p.strong, { x: -14, y: 79, w: 128, rows: 5, gap: 3, size: 2.2, up: false, opacity: 0.6 });

  // ---- The davara, the steam and the froth ----
  const k = 0.28;
  const bowl = (d) => move(d, { x: 55, y: 82.4 });
  davaraBack(pen, p, bowl, k);
  pen.fill(p.coffee, bowl(oval(0, -11.2, 13.6, 13.6 * k)));
  const wisps = [
    [
      [
        [63.6, 69.6], [67.2, 64.6], [68.2, 58.6], [65.9, 52.4], [64.5, 46.8], [65.9, 41.6],
        [69.7, 39], [73.4, 40.4], [73.9, 43.9], [71.5, 45.7], [69.6, 44.5], [70.1, 42.8],
      ],
      [0.15, 0.9, 1.5, 1.6, 1.45, 1.25, 1.1, 1, 0.85, 0.7, 0.5, 0.2],
    ],
    [[[66.2, 70.2], [70.4, 66.6], [72.2, 62], [71.1, 57.6], [72.8, 53.8]], [0.15, 0.8, 1.2, 0.9, 0.15]],
  ];
  pen.fill(p.light, wisps.map((wisp) => ribbon(...wisp)).join(''), 0.8);
  const lumps = [
    [-8.9, -11.8, 1.7], [-6.4, -12.2, 2.2], [-3.4, -12.8, 2.5], [0, -13.1, 2.6],
    [3.4, -12.9, 2.5], [6.4, -12.3, 2.2], [8.9, -11.8, 1.7], [0, -11.7, 10.4, 2.2], [0, -12.4, 7.6, 2.4],
  ];
  pen.fill(p.light, bowl(ovals(lumps)));

  // ---- The pour ----
  arm(pen, p);
  tumbler(pen, p, held, k);
  pen.fill(p.coffee, held(`${arc(0, -21.4, 7.3, -70, 58, 7.3 * k)}Z`));
  pen.fill(p.light, ribbon([[43.7, 40.1], [45.4, 39.9], [47.4, 39.5]], [0.1, 0.5, 0.1]));
  const outer = [[47.3, 39.3], [49, 40.9], [50.7, 43.8], [52.9, 49], [54.9, 56], [56.3, 63.4], [57.2, 72]];
  const inner = [
    [53.3, 72], [51.9, 62.2], [50.2, 55.6], [48.3, 50.6], [46.8, 47.9],
    [45.5, 46.2], [44.3, 45], [43.6, 43.5], [43.5, 41.4],
  ];
  const cream = [[48.2, 41.8], [49.9, 44.4], [51.9, 49.4], [53.8, 56.2], [55.2, 63.5], [56.1, 72]];
  pen.fill(p.coffee, join(curve(outer), curve(inner)));
  pen.fill(p.light, ribbon(cream, [0.1, 0.6, 0.65, 0.65, 0.6, 0.55]));
  fingers(pen, p);

  // The front of the froth hides the end of the stream.
  const collar = [[-2.6, -11.9, 1.7, 1.5], [-0.2, -11.5, 1.9, 1.6], [2.4, -11.9, 1.8, 1.5], [0, -10.9, 4.2, 1.2]];
  pen.fill(p.light, bowl(ovals(collar)));
  const bubbles = (list) => bowl(ovals(list.map(([x, y, r]) => [x, y, r * (0.75 + random() * 0.5)])));
  const onFroth = [
    [-8.3, -11.6, 0.8], [-6.2, -13, 1.05], [-5.6, -10.8, 0.55], [-3.2, -14.2, 0.6],
    [4.6, -11, 0.75], [6.7, -12.6, 1.1], [3.6, -14.1, 0.5],
  ];
  const onCoffee = [[-11.8, -10.9, 0.6], [-10.4, -9.6, 0.4], [10.6, -9.9, 0.65], [12, -11.2, 0.4], [-1.8, -8.8, 0.35]];
  pen.line(p.umber, 0.3, bubbles(onFroth));
  pen.line(p.light, 0.3, bubbles(onCoffee));
  davaraFront(pen, p, bowl, k);

  // ---- On the counter ----
  pen.on(3);
  filterPot(pen, p, (d) => move(d, { x: 22, y: 91 }));
  const saucer = (d) => move(d, { x: 82.5, y: 93, size: 0.8 });
  const second = (d) => move(d, { x: 82.5, y: 90, size: 0.86 });
  davaraBack(pen, p, saucer, k);
  tumbler(pen, p, second, 0.22);
  pen.fill(p.coffee, second(oval(0, -21.2, 6.8, 1.4)));
  const froth = [[-2.8, -21.5, 2.3, 0.95], [0.3, -21.9, 2.8, 1.2], [3.1, -21.4, 2, 0.85], [0, -21.1, 5.1, 0.95]];
  pen.fill(p.light, second(ovals(froth)));
  davaraFront(pen, p, saucer, k);

  plate(pen, p, 46.5, 93);
  SNACKS[random() < 0.5 ? 'vadai' : 'murukku'](pen, p, 46.5, 92.6);
  beans(pen, p, [[4, 96.4, 160], [32.6, 97.4, 110], [63.4, 95.4, 110]], p.umber);
  beans(pen, p, [[8.6, 94.2, 60], [9.6, 97.6, 10], [59.8, 97.6, 200], [66.6, 97.8, 15]], p.brown);
}
