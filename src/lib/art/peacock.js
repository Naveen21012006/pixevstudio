import { curve, glow, move, oval, petal, rect, roundRect } from './kit.js';

// A silk sari shop in its sale week. A peacock with its tail open stands on a
// stack of folded saris on the counter, and one sari sweeps round to the front.
// Beside it are a small pile of saris and a loose string of jasmine.

// The middle of the fan, and the plain disc the bird stands in front of.
const CX = 50;
const CY = 65;
const DISC = 34.5;

const rad = (degrees) => (degrees * Math.PI) / 180;
// Short numbers keep the paths small.
const xy = (x, y, fine = 100) => `${Math.round(x * fine) / fine} ${Math.round(y * fine) / fine}`;

// ---- Which ink plays which part. The two accents swap roles from one colour
// set to the next, so sort them by what they are: cool, red or golden. ----
const rgb = (color) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));

function kind(color) {
  const [r, g, b] = rgb(color);
  if (b > r) return 'cool';
  return g > 140 ? 'golden' : 'red';
}

function parts(p) {
  const accent = { [kind(p.pop)]: p.pop, [kind(p.pop2)]: p.pop2 };
  // On a light sheet the sun is a strong red and the sky is pale.
  const day = kind(p.sun) === 'red';
  const tail = day ? p.strong : p.sky[1];
  const red = accent.red ?? p.strong;
  // On zari, red is easily lost: a dark blue or green shows better.
  const dark = accent.cool && Math.max(...rgb(accent.cool)) < 160;
  return {
    ...p,
    tail,
    red,
    // The bird never has the colour of its feathers. Without a cool accent it is
    // green.
    bird: accent.cool ?? p.leaf,
    // Never green inside a white and an orange ring: that is a flag.
    heart: accent.cool ?? p.deep,
    silk: accent.red ?? p.mid,
    weave: dark ? accent.cool : p.strong,
    disc: accent.golden ?? (day ? p.sky[3] : p.sun),
    // The halftone on the disc, and how strong it is.
    haze: accent.golden ? [red, 0.35] : [day ? p.mid : p.gold, 0.8],
    bright: accent.golden ?? (day ? p.sky[1] : p.gold),
    stock: [accent.cool ?? p.strong, p.kumkum, p.mid, p.leaf, p.strong],
  };
}

// ---- Lines ----
// A point on the smooth line through a list of points: t runs from 0 to the
// last one. A point may carry more numbers than x and y.
function through(list, t) {
  const i = Math.min(list.length - 2, Math.floor(t));
  const f = t - i;
  const [a, b, c, d] = [-1, 0, 1, 2].map((n) => list[Math.max(0, Math.min(list.length - 1, i + n))]);
  return b.map(
    (_, k) =>
      0.5 *
      (2 * b[k] +
        (c[k] - a[k]) * f +
        (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f +
        (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f),
  );
}

// The same line measured by its length, for things set along it in even steps.
function track(list) {
  const steps = [];
  let length = 0;
  for (let n = 0; n <= (list.length - 1) * 12; n += 1) {
    const [x, y] = through(list, n / 12);
    if (n) length += Math.hypot(x - steps[n - 1].x, y - steps[n - 1].y);
    steps.push({ x, y, length });
  }
  // `off` is a distance to the right of the line.
  const at = (far, off = 0) => {
    const i = Math.max(1, steps.findIndex((step) => step.length >= far));
    const [a, b] = [steps[i - 1], steps[i]];
    const f = (far - a.length) / (b.length - a.length);
    const turn = Math.atan2(b.y - a.y, b.x - a.x);
    return {
      x: a.x + (b.x - a.x) * f - Math.sin(turn) * off,
      y: a.y + (b.y - a.y) * f + Math.cos(turn) * off,
      turn: (turn * 180) / Math.PI,
    };
  };
  // The whole line moved sideways. `off` may change along the way.
  const beside = (off) =>
    Array.from({ length: 13 }, (_, i) => {
      const { x, y } = at((length * i) / 12, typeof off === 'function' ? off(i / 12) : off);
      return [x, y];
    });
  return { length, at, beside };
}

// One shape with several smooth sides, each a list of points.
const sides = (...lists) => `${lists.map((list) => curve(list)).join('').replace(/(?!^)M/g, 'L')}Z`;
const between = (one, two) => sides(one, [...two].reverse());

// ---- The tail ----
// Every feather is drawn along its own ray: `along` is the distance from the
// middle of the fan, `across` is sideways.
const ray = (angle) => {
  const c = Math.cos(rad(angle));
  const s = Math.sin(rad(angle));
  return (along, across) => xy(CX + along * c - across * s, CY + along * s + across * c, 10);
};

// A drop with its point towards the bird and a full round end.
const drop = (at, from, to, w) => {
  const belly = from + (to - from) * 0.45;
  return (
    `M${at(from, 0)}C${at(belly, -w * 0.72)} ${at(to, -w * 0.68)} ${at(to, 0)}` +
    `C${at(to, w * 0.68)} ${at(belly, w * 0.72)} ${at(from, 0)}Z`
  );
};

const STEP = 12.5; // degrees from one feather to the next

function featherRow(pen, c, r, shift, dark) {
  const w = r * rad(STEP);
  const last = (Math.floor(100 / STEP - shift) + shift) * STEP;
  const d = { base: '', shade: '', gaps: '', barbs: '', gold: '', ring: '', pale: '', heart: '' };
  for (let angle = -last; angle <= last + 0.1; angle += STEP) {
    const at = ray(angle - 90);
    const gap = ray(angle - 90 + STEP / 2);
    const end = (more) => {
      const [neck, tip] = [r + w * 0.4 + more, r + w * 0.93 + more];
      return `L${at(neck, -w * 0.5)}C${at(tip, -w * 0.43)} ${at(tip, w * 0.43)} ${at(neck, w * 0.5)}`;
    };
    d.base += end(0);
    d.shade += end(0.7);
    d.gaps += `M${gap(r - w * 0.5, 0)}L${gap(r + w * 0.36, 0)}`;
    // The loose barbs at the tip.
    [-50, -25, 0, 25, 50].forEach((lean) => {
      const x = Math.cos(rad(lean)) * w;
      const y = Math.sin(rad(lean)) * w;
      d.barbs += `M${at(r + 0.52 * x, 0.42 * y)}L${at(r + 0.7 * x, 0.54 * y)}`;
    });
    // The eye, in four tones.
    d.gold += drop(at, r - w * 0.6, r + w * 0.46, w * 0.84);
    d.ring += drop(at, r - w * 0.45, r + w * 0.36, w * 0.64);
    d.pale += drop(at, r - w * 0.33, r + w * 0.25, w * 0.45);
    d.heart += drop(at, r - w * 0.2, r + w * 0.15, w * 0.27);
  }
  const base = `M${xy(CX, CY)}${d.base}Z`;
  // A soft shadow on the row behind, not an outline.
  pen.fill(c.deep, `M${xy(CX, CY)}${d.shade}Z`, 0.35);
  pen.fill(c.tail, base);
  if (dark) pen.fill(c.deep, base, 0.45);
  pen.line(c.deep, 0.35, d.gaps, 0.6);
  pen.line(c.mid, 0.4, d.barbs);
  pen.fill(c.bright, d.gold);
  pen.fill(c.red, d.ring);
  pen.fill(c.light, d.pale);
  pen.fill(c.heart, d.heart);
}

// The fan is cut in two, so that it has depth of its own.
const OUTER = [74.4, 60.7];
const INNER = [49.5, 40.4];
const fan = (pen, c, rows) => rows.forEach((r, i) => featherRow(pen, c, r, i % 2 ? 0.5 : 0, i % 2 === 0));

function disc(pen, c) {
  pen.dot(c.disc, CX, CY, DISC);
  // A halftone haze that thins out well below the bird's head.
  const [color, strength] = c.haze;
  for (let row = 0; row < 11; row += 1) {
    const y = 79 - row * 1.9;
    const half = Math.sqrt(DISC * DISC - (y - CY) ** 2) - 0.8;
    const start = -half + ((half + (row % 2 ? 1.1 : 0)) % 2.2);
    pen.beads(color, 1.7 - row * 0.13, 2.2, `M${xy(CX + start, y)}L${xy(CX + half, y)}`, strength);
  }
}

// ---- The bird. Drawn around x = 0, looking left. ----
// Neck and body in one shape. BACK is its right side, from the belly up to the
// back of the head; the shade shares it.
const BACK = 'M0.6 70.4C4.8 70.4 8.1 67.6 8.1 63.9C8.1 60.6 7.3 55.4 5.2 50.4C3.5 46.35 -0.4 43.6 -3.6 41.2';
const BODY = `${BACK}L-5.2 45.4C-3.2 46.3 -0.2 49 -0.1 52C-0.05 55.2 -6.7 57.4 -6.7 63.2C-6.7 67.3 -3.5 70.4 0.6 70.4Z`;
const SHADE = `${BACK}C-0.6 44.2 2.4 47.4 3.8 51C5.3 55 5.7 59.6 5.4 63.6C5.2 67 3.6 69.6 0.6 70.4Z`;
const LIGHT =
  'M-2.4 46.6C-0.8 47.8 0.5 49.7 0.5 52.2C0.5 55.4 -5.9 58 -5.9 63C-5.9 65.4 -5 67.3 -3.9 68.4C-4.6 66.6 -4.8 64.8 -4.6 63C-4 58.6 1.6 56.2 1.5 52.2C1.4 49.4 -0.4 47.6 -2.4 46.6Z';

// The middle line of it, for the feathers: x, y, half the width.
const SPINE = [
  [-5.8, 42.4, 2.2],
  [-2.9, 44.2, 2],
  [0.3, 47.2, 2.15],
  [2.5, 51.2, 2.75],
  [2.8, 55.2, 4],
  [1.9, 58.9, 5.9],
  [0.9, 62.4, 7.3],
  [0.5, 65.6, 6.9],
  [0.4, 68.3, 4.9],
  [0.4, 69.7, 2.7],
];
const LAST = SPINE.length - 1.001;

// A point on the bird: t down its length, u from its right side (-1) to its
// left side (1).
function onBird(t, u) {
  const [x, y, w] = through(SPINE, t);
  const [x1, y1] = through(SPINE, Math.max(0, t - 0.05));
  const [x2, y2] = through(SPINE, Math.min(LAST, t + 0.05));
  const l = Math.hypot(x2 - x1, y2 - y1);
  return [x - ((y2 - y1) / l) * w * u, y + ((x2 - x1) / l) * w * u];
}

function wing(pen, c, put, side) {
  const turn = (a) => (side > 0 ? a : 180 - a);
  const size = side > 0 ? 0.88 : 0.8;
  const x = side > 0 ? 4 : -1.8;
  // Long brown feathers, hanging down as they do when the tail is open.
  [12.6, 15, 16.2, 16.2, 14.6].forEach((length, i) => {
    const [px, py] = [x + side * i * 0.5, 58.4 - i * 0.7];
    // A dark line only where a feather lies on the next one.
    if (i) pen.fill(c.umber, put(petal(px, py + 0.2, turn(84.4 - i * 9), length * size, 4.7 * size, 0.66)));
    pen.fill(c.brown, put(petal(px, py, turn(82 - i * 9), length * size, 4.6 * size, 0.66)));
  });
  // Short barred feathers over the shoulder.
  const a = turn(54);
  const [sx, sy] = [x - side * 1.2, 54.4 - side * 0.4];
  pen.fill(c.umber, put(petal(sx, sy, a, 13.4 * size, 7.6 * size, 0.55)));
  pen.fill(c.light, put(petal(sx, sy, a, 12.9 * size, 6.8 * size, 0.55)));
  const bars = [2.2, 2.5, 2.4, 2.1, 1.6, 1].map((half, i) => {
    const r = (4.6 + i * 1.4) * size;
    const [px, py] = [sx + Math.cos(rad(a)) * r, sy + Math.sin(rad(a)) * r];
    const [dx, dy] = [Math.sin(rad(a)) * half * size, -Math.cos(rad(a)) * half * size];
    return `M${xy(px - dx, py - dy)}L${xy(px + dx, py + dy)}`;
  });
  pen.line(c.umber, 0.5, put(bars.join('')));
}

function legs(pen, c, put) {
  [[-2.9, 0.6], [3.7, -0.5]].forEach(([x, dy]) => {
    pen.fill(c.umber, put(petal(x + Math.sign(x) * 0.4, 63.4 + dy, 90, 8.6, 5.4, 0.45)));
    pen.fill(c.brown, put(petal(x, 63.4 + dy, 90, 8.6, 5.4, 0.45)));
    const [ax, ay] = [x - 0.2, 74.4 + dy];
    const toes = [[-3.4, 0.7], [-1.1, 1.8], [2, 1.2]].map(([a, b]) => `M${xy(ax, ay)}L${xy(ax + a, ay + b)}`);
    pen.line(c.umber, 1.1, put(`M${xy(x, 71.2 + dy)}L${xy(ax, ay)}${toes.join('')}`));
  });
}

function crest(pen, c, put) {
  let pins = '';
  let tips = '';
  let hearts = '';
  for (let a = -112; a <= -32; a += 16) {
    const on = (r) => [-5 + Math.cos(rad(a)) * r, 41.2 + Math.sin(rad(a)) * r];
    pins += `M${xy(...on(0))}L${xy(...on(6))}`;
    tips += petal(...on(4.6), a, 3.5, 1.7, 0.7);
    hearts += oval(...on(7), 0.42);
  }
  pen.line(c.deep, 0.42, put(pins));
  pen.fill(c.bird, put(tips));
  pen.fill(c.light, put(hearts));
}

function bird(pen, c) {
  const put = (d) => move(d, { x: CX });
  // Its shadow on the silk.
  pen.fill(c.umber, put(oval(1.2, 75.2, 9.5, 0.95)), 0.3);
  wing(pen, c, put, -1);
  wing(pen, c, put, 1);
  legs(pen, c, put);
  crest(pen, c, put);

  // Neck and body, with light from the left.
  pen.fill(c.bird, put(BODY));
  pen.fill(c.light, put(LIGHT), 0.28);
  pen.fill(c.deep, put(SHADE), 0.25);
  // Feathers: small on the neck, wide on the chest. Each one hangs between the
  // tips of the two above it.
  const place = (t, k) => onBird(t, Math.sin(k * 1.35) * 0.96);
  let scales = '';
  let spots = '';
  let t = 2.9;
  for (let row = 0; t < 7; row += 1) {
    const [x, y, w] = through(SPINE, t);
    const [x2, y2] = through(SPINE, t + 0.1);
    const next = t + (w * 0.32 + 0.35) / (Math.hypot(x2 - x, y2 - y) * 10);
    const low = t + (next - t) / 0.75;
    // They start in a point on the neck and stay clear of both sides.
    const spare = [2, 1][row] ?? (row % 2 ? 0 : 1);
    for (let i = (row % 2 ? 0.5 : 0) + spare; i < 4.5 - spare; i += 1) {
      const [from, to] = [i * 0.4 - 1, i * 0.4 - 0.6];
      scales += `M${xy(...place(t, from))}C${xy(...place(low, from))} ${xy(...place(low, to))} ${xy(...place(t, to))}`;
      if (t > 4 && Math.abs(from + to) < 1.4) {
        spots += oval(...place((t + next) / 2, (from + to) / 2), w * 0.06, w * 0.085);
      }
    }
    t = next;
  }
  pen.line(c.light, 0.36, put(scales));
  pen.fill(c.gold, put(spots));

  // Head
  const on = (d) => move(d, { x: CX + 0.4, y: -4.6, size: 1.15 });
  pen.fill(c.umber, on('M-7.6 39.5C-9.4 39.7 -10.9 40.9 -11.5 42.7C-10.3 42.2 -9 42.3 -7.6 42.8Z'));
  pen.fill(
    c.bird,
    on(
      'M-1.8 43C-1.7 40.6 -2.9 38 -5.3 37.9C-7.3 37.8 -8.6 39.3 -8.6 40.9C-8.6 42.6 -7.2 43.9 -5.4 44.1C-4 44.3 -1.9 44.4 -1.8 43Z',
    ),
  );
  pen.fill(
    c.light,
    on(
      'M-7.5 39.7C-6.7 38.4 -4.3 38.3 -3.2 39.8C-4.4 39.1 -6.3 39 -7.5 39.7ZM-7.3 42C-6.1 42.5 -4.5 42.3 -3.2 41.6C-3.6 43.2 -6.4 43.8 -7.3 42Z',
    ),
  );
  pen.fill(c.deep, on(oval(-5.4, 40.8, 0.92)));
  pen.fill(c.light, on(oval(-5.7, 40.5, 0.32)));
}

// ---- Folded saris ----
// One folded sari seen from the front: the fold is on the left, and the zari
// border runs along the lower edge.
function pack(pen, c, x, y, w, h, color) {
  const at = (along, down) => xy(x + along, y + h * down);
  pen.fill(color, roundRect(x, y, w, h * 0.56, [h * 0.5, h * 0.34, 0, 0]));
  pen.line(c.deep, 0.35, `M${at(h * 0.6, 0.27)}L${at(w - 0.6, 0.27)}`, 0.35);
  pen.fill(c.gold, roundRect(x, y + h * 0.54, w, h * 0.46, [0, 0, h * 0.34, h * 0.46]));
  const gap = h * 0.34;
  const first = ((w - gap) % gap) / 2 + gap / 2;
  pen.beads(color, h * 0.17, gap, `M${at(first, 0.77)}L${at(w - gap / 2, 0.77)}`);
}

// The top of a folded sari, seen from a little above.
function lid(pen, c, x, y, w, h, color) {
  const d =
    `M${xy(x + 1, y + 1.4)}C${xy(x + 0.6, y - h * 0.3)} ${xy(x + 2.4, y - h)} ${xy(x + 4.8, y - h)}` +
    `L${xy(x + w - 4.2, y - h)}C${xy(x + w - 2, y - h)} ${xy(x + w - 0.4, y - h * 0.3)} ${xy(x + w - 0.8, y + 1.4)}Z`;
  pen.fill(color, d);
  pen.fill(c.light, d, 0.2);
}

// The reverse of the big sari: one darker tone, with the back of its border.
function reverse(pen, c, whole, edge, inner) {
  pen.fill(c.silk, whole);
  pen.fill(c.umber, whole, 0.5);
  // Dull zari, so nobody takes it for the wood of the counter.
  pen.fill(c.gold, between(edge, inner));
  pen.fill(c.umber, between(edge, inner), 0.38);
}

// The wooden shop counter, the big sari coming round from behind, and the stack
// the bird stands on. Its lower saris end behind the fold of the sari in front.
function stack(pen, c) {
  pen.fill(c.umber, rect(-12, 76.8, 124, 36));
  pen.fill(c.brown, rect(-12, 76.8, 124, 1.5));
  const edge = track([[56, 77.6], [70, 75.8], [82, 70], [94, 60.4], [106, 49.2], [118, 38]]);
  reverse(pen, c, sides(edge.beside(0), [[118, 100], [56, 100]]), edge.beside(0), edge.beside(2.6));
  pack(pen, c, 31, 86.2, 27, 4.7, c.kumkum);
  pack(pen, c, 33.4, 81.3, 25, 4.7, c.strong);
  lid(pen, c, 31.6, 76.4, 37.4, 3.9, c.silk);
  pack(pen, c, 31.6, 76.4, 37.4, 4.7, c.silk);
}

function pile(pen, c) {
  // Dark between one sari and the next.
  pen.fill(c.deep, rect(9, 68, 17.6, 26));
  lid(pen, c, 7.4, 66, 22.4, 3.6, c.stock[0]);
  pen.beads(c.gold, 0.6, 3, 'M12.4 64.8L26.6 64.8');
  c.stock.forEach((color, i) => {
    pack(pen, c, 6.8 + [0.6, -0.4, 0.3, -0.7, 0][i], 66 + i * 4.9, 22.4, 4.7, color);
  });
}

// ---- The sari in front ----
// Woven figures, about 7 wide: an annapakshi and a paisley. The second path is
// a line inside the figure.
const WOVEN = [
  [
    'M-3.5 -2.3C-3.2 -3 -2.7 -3.6 -2 -3.6C-1.1 -3.6 -0.9 -2.8 -1.2 -1.9C-1.5 -1 -1.9 -0.1 -1 0.2C-0.1 0.5 0.7 -0.1 0.9 -0.9C1.2 -2.3 2 -3.3 3.1 -3.1C4.1 -2.9 4.2 -1.7 3.4 -1.4C2.9 -1.3 2.5 -1.6 2.7 -2.1C2.1 -1.7 2.1 -0.9 2.6 -0.5C3.5 -0.6 4.2 0 4 0.7C3.8 1.2 3.2 1.1 3.2 0.7C2.8 0.8 2.7 1.2 2.4 1.6C1.9 2.4 1.2 2.8 0.4 2.9C-1 3.1 -2.5 2.6 -2.8 1.3C-3 0.3 -2.4 -0.6 -2.2 -1.6C-2.1 -2.2 -2.6 -2.3 -3.5 -2.3Z',
    'M-1.7 1.1C-1 2 0.4 1.9 0.9 0.9',
  ],
  [
    'M3.1 -2.2C2.5 -3.6 0.5 -4 -1 -3.1C-2.6 -2.1 -3.4 -0.4 -3.2 1C-2.9 2.7 -1.5 3.6 0 3.5C1.7 3.4 3 2.3 2.9 0.8C2.8 -0.6 1.3 -0.8 1.1 -1.6C1 -2.4 2.1 -2.8 3.1 -2.2Z',
    'M-0.5 -1.5C-1.9 -0.6 -2.3 0.6 -1.7 1.5C-1.1 2.5 0.7 2.6 1.3 1.6C1.9 0.5 0.1 0.2 -0.5 -1.5Z',
  ],
];

// The right-hand end of a border, bent out where the cloth folds over.
const bend = (edge, wide, from = 0) =>
  [0, 1, 2, 3, 4].map((n) => {
    const v = from + ((1 - from) * n) / 4;
    const { x, y, turn } = edge.at(edge.length, v * wide);
    const out = 1.1 * Math.sin(v * Math.PI);
    return [x + Math.cos(rad(turn)) * out, y + Math.sin(rad(turn)) * out];
  });

// The zari border along an edge of the sari. `wide` is its width at both ends,
// `far` where its figures go.
function border(pen, c, edge, wide, far, woven) {
  const size = (f) => wide[0] + (wide[1] - wide[0]) * f;
  const line = (v) => edge.beside((f) => v * size(f));
  const strip = (v) => sides(line(v), bend(edge, wide[1], v), line(1).reverse());
  pen.fill(c.gold, strip(0));
  pen.fill(c.weave, strip(0.85));
  pen.beads(c.gold, 0.65, 1.6, curve(line(0.925)));
  pen.line(c.weave, 0.38, curve(line(0.1)));
  const spots = far.map((n) => {
    const w = size(n / edge.length);
    return { ...edge.at(n, w * 0.49), size: w * 0.095 };
  });
  const [figure, inside] = woven;
  pen.fill(c.weave, spots.map((spot) => move(figure, spot)).join(''));
  pen.line(c.gold, 0.35, spots.map((spot) => move(inside, spot)).join(''));
}

function sari(pen, c, woven) {
  // From the right it comes down towards the middle.
  const right = track([[46, 89], [62, 85.4], [76, 78.8], [89, 69.6], [102, 59], [116, 47]]);
  pen.fill(c.silk, sides(right.beside(0), [[118, 118], [40, 118]]));
  border(pen, c, right, [9.4, 7.8], [33.4, 42.6, 51.8, 61, 70.2], woven);
  // Folds, in one shadow tone.
  pen.fill(
    c.deep,
    between(
      [[116, 58], [103, 71], [91, 82], [84, 88], [79, 91]],
      [[116, 65], [105, 75.6], [94, 85.2], [86.6, 90.4], [79, 91]],
    ) +
      between([[116, 76], [106, 87], [97, 95.6], [87, 104]], [[116, 84], [109, 91.4], [100, 99], [87, 104]]),
    0.2,
  );

  // There it folds over and goes on to the left, nearer to us, with a shadow
  // beside it. Inside the fold is its reverse.
  const left = track([[-14, 80], [4, 84.8], [21, 87.4], [37, 87.6], [50, 85.6], [59.5, 82.2]]);
  const crease = [...bend(left, 9.5), [65.2, 97], [70.4, 106], [80, 114], [92, 120]];
  const shadow = [right.at(16), right.at(20.6)].map(({ x, y }) => [x, y]);
  pen.fill(
    c.umber,
    sides(shadow, [shadow[1], [68.6, 92], [71.8, 99], [78, 107], [88, 114], [100, 120]], [...crease].reverse()),
    0.32,
  );
  const rim = [[36, 87.7], [42, 84.2], [49, 81.6], [55.6, 80.8], [59.5, 82.2]];
  const under = rim.map(([x, y], i) => [x, y + [0, 1.4, 2, 2, 0.4][i]]);
  reverse(pen, c, sides(rim, [[59.5, 88], [36, 90]]), rim, under);
  pen.fill(c.silk, sides(left.beside(0), crease, [[-14, 118]]));
  border(pen, c, left, [9.6, 9.5], [5.4, 14.3, 23.2, 32.1, 41, 49.9, 58.8, 67.7], woven);
}

function jasmine(pen, c, random) {
  const thread = [
    [61.6, 75.4], [66.6, 76.2], [70.7, 79.4], [73.4, 84.8],
    [76.8, 90], [82, 91.8], [86.8, 89.4], [89.6, 85],
  ];
  const string = track(thread);
  const gap = 1.7;
  let buds = '';
  // Four buds to a knot, two on each side.
  for (let far = 0; far < string.length; far += gap) {
    const { x, y, turn } = string.at(far);
    [-88, -38, 38, 88].forEach((a) => {
      buds += petal(x, y, turn + a, 2.5, 1.2, 0.7);
    });
  }
  // The loose end of the thread
  pen.line(c.light, 0.4, 'M89.6 85C90.6 83.2 92.4 83 93.4 84C94.2 85 93.4 86.4 92.2 86');
  pen.fill(c.light, buds);
  pen.beads(c.leaf, 0.6, gap, curve(thread));
  // A few flowers are open already
  for (let far = 3 + random() * 5; far < string.length - 2; far += 11 + random() * 5) {
    const { x, y } = string.at(far);
    const first = random() * 72;
    pen.dot(c.umber, x + 0.2, y + 0.3, 2.2, 0.35);
    pen.fill(c.light, [0, 72, 144, 216, 288].map((a) => petal(x, y, first + a, 2.5, 1.7, 0.7)).join(''));
    pen.dot(c.gold, x, y, 0.42);
  }
}

export default function peacock(pen, random, p) {
  const c = parts(p);
  const woven = WOVEN[random() < 0.65 ? 0 : 1];

  pen.on(0);
  glow(pen, p.sky, CX, CY, [92, 80]);
  fan(pen, c, OUTER);

  pen.on(1);
  // Runs on behind the counter, so no gap opens above it when the layers slide.
  pen.fill(c.deep, rect(-12, 74, 32, 10));
  fan(pen, c, INNER);
  disc(pen, c);

  pen.on(2);
  stack(pen, c);
  bird(pen, c);

  pen.on(3);
  pile(pen, c);
  sari(pen, c, woven);
  jasmine(pen, c, random);
}
