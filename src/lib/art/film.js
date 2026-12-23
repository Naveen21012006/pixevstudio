import {
  arc,
  curve,
  glow,
  halftone,
  move,
  oval,
  petal,
  poly,
  rect,
  roundRect,
  star,
  wedge,
} from './kit.js';
import { fromBehind } from './people.js';

// An evening shoot by the river: a film camera on a wooden tripod in front of a
// huge low sun. Its film runs out of the reel and sweeps round behind the camera
// in one loop, with a small scene in every frame. In front, the director calls
// to the actors and the clapper girl holds up her board.

const near = (value) => Math.round(value * 100) / 100;

// Runs every point of a path through a function, to bend a flat drawing.
const bend = (d, to) =>
  d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => {
    const [x, y] = to(Number(a), Number(b));
    return `${near(x)} ${near(y)}`;
  });

// A hole in a kit shape: the same shape wound the other way.
const hole = (x, y, r) => move(oval(0, 0, r), { x, y, flip: true });

// ---- Behind: water, the far shore and coconut palms ----
function river(pen, p, random) {
  pen.fill(p.sky[2], rect(-12, 66, 124, 46));
  // The sun on the water: long bands near the shore, short ones close to us.
  let wide = '';
  let bright = '';
  for (let row = 0; row < 11; row += 1) {
    const y = 67.2 + row * 2.05;
    const half = 27 - row * 1.3;
    const shift = (random() - 0.5) * 5;
    wide += roundRect(50 - half - 5 + shift, y, half * 2 + 10, 1.15, 0.57);
    bright += roundRect(50 - half * 0.72 - shift, y, half * 1.44, 1.15, 0.57);
  }
  pen.fill(p.sky[3], wide);
  pen.fill(p.sun, bright);
  let ripples = '';
  for (let i = 0; i < 12; i += 1) {
    const side = i % 2 ? 1 : -1;
    const x = 50 + side * (35 + random() * 20);
    ripples += roundRect(x - 3, 68 + i * 1.6, 4 + random() * 5, 0.6, 0.3);
  }
  pen.fill(p.sky[1], ripples, 0.7);
}

// A hill on the right that runs down to the water, and only a low line of trees
// on the left. Behind the camera the shore is empty, so its dark parts stand out.
function farShore(pen, p, random) {
  const lift = () => random() * 2;
  pen.fill(
    p.sky[1],
    `${curve([[114, 47], [104, 49 - lift()], [94, 53.6], [86, 56.4 - lift()], [78, 61], [70, 66.4]])}L70 67L114 67Z` +
      `${curve([[-14, 59.4], [-8, 60.6], [-2, 58.8], [4, 58.2], [10, 60], [16, 63.2], [23, 66.4]])}L23 67L-14 67Z`,
  );
  pen.fill(p.sky[0], `${curve([[114, 57], [104, 58.6], [95, 58 - lift()], [86, 62.6], [76, 67.4]])}L114 67.4Z`);
}

// A coracle, the round basket boat of the Kaveri, with a boatman and a passenger.
function coracle(pen, p, x, y) {
  const put = (d) => move(d, { x, y, size: 0.8 });
  pen.fill(
    p.sky[0],
    put(
      'M-4.6 -2C-4.4 0.4 -2.4 1.2 0 1.2C2.4 1.2 4.4 0.4 4.6 -2Z' +
        `${oval(-1.6, -8.1, 0.85, 1)}M-2.6 -2L-2.8 -6C-2.8 -7 -2.2 -7.3 -1.6 -7.3C-1 -7.3 -0.4 -7 -0.4 -6L-0.6 -2Z` +
        `${oval(2.1, -4.6, 0.8, 0.95)}M0.8 -2C0.8 -3.4 1.3 -3.9 2.1 -3.9C2.9 -3.9 3.4 -3.4 3.4 -2Z`,
    ),
  );
  pen.line(p.sky[0], 0.45, put('M-6.4 1.6L-3.6 -8M-1.8 -6.6L-4 -5.6'));
  pen.fill(p.sky[1], roundRect(x - 4.4, y + 1.7, 8, 0.6, 0.3) + roundRect(x - 2.2, y + 3.1, 5.4, 0.6, 0.3), 0.7);
}

// One coconut frond, growing to the right: a rib that bends under its own
// weight, smooth on top, with leaflets hanging from it.
function frond(angle, length, weight) {
  const a = (angle * Math.PI) / 180;
  const rib = (t) => [Math.cos(a) * length * t, Math.sin(a) * length * t + weight * t * t];
  const hang = (t, amount) => {
    const [x, y] = rib(t);
    const dx = Math.cos(a) * length;
    const dy = Math.sin(a) * length + 2 * weight * t;
    const long = Math.hypot(dx, dy);
    const width = amount * length * 0.27 * Math.sin((0.16 + t * 0.8) ** 0.8 * Math.PI);
    return [x - (dy / long) * width, y + (dx / long) * width];
  };
  const count = 9;
  const top = [];
  const teeth = [];
  for (let i = 0; i <= count; i += 1) top.push(hang(i / count, i === 0 || i === count ? 0 : -0.22));
  for (let i = count - 1; i >= 0; i -= 1) {
    teeth.push(hang((i + 0.95) / count, 1), hang((i + 0.35) / count, 0.3));
  }
  return `${curve(top)}${poly(teeth, false).replace('M', 'L')}Z`;
}

// Angle, length, weight, and whether it grows to the left.
const FRONDS = [
  [-68, 17, 8, 0], [-40, 19, 11, 0], [-12, 16, 10, 0], [18, 12, 9, 0],
  [-62, 17, 9, 1], [-34, 18.5, 10, 1], [-6, 15, 10, 1], [24, 11, 9, 1],
];

function palm(pen, color, x, base, height, lean, size) {
  const tx = x + lean;
  const ty = base - height;
  const edge = (offset) => [
    [x + offset * 2, base],
    [x + lean * 0.18 + offset * 1.05, base - height * 0.45],
    [tx + offset * 0.7, ty],
  ];
  const back = curve(edge(1).reverse()).replace('M', 'L');
  pen.fill(
    color,
    `${curve(edge(-1))}${back}Z` +
      oval(tx, ty - 0.2, 1.2) + oval(tx - 1.2, ty + 1.7, 1.35) + oval(tx + 1.3, ty + 1.9, 1.35) + oval(tx, ty + 2.6, 1.3),
  );
  pen.fill(
    color,
    FRONDS.map(([angle, length, weight, flip]) =>
      move(frond(angle, length, weight), { x: tx, y: ty + 0.5, size, flip: Boolean(flip) }),
    ).join(''),
  );
}

function birds(pen, p, random) {
  const flock = [[20, 19], [25, 14], [17, 13], [69, 11], [75, 15], [64, 15]];
  const d = flock
    .slice(random() < 0.5 ? 0 : 1)
    .map(([x, y]) =>
      move('M-2.6 -0.9Q-1.2 -1.7 0 0.2Q1.2 -1.7 2.6 -0.9', {
        x: x + random() * 3, y: y + random() * 3, turn: random() * 16 - 8, size: 0.75 + random() * 0.5,
      }),
    )
    .join('');
  pen.line(p.deep, 0.6, d);
}

// ---- The film ----
// Points the strip runs through, from behind the right reel to the left edge.
const ROUTE = [
  [58.6, 33.8], [67.5, 31.8], [76.5, 34], [83.2, 40.7], [85.6, 49.6], [83, 58.4], [76.4, 65.3], [68, 69.7],
  [58.6, 72.3], [49.1, 73.1], [39.5, 72.6], [30.2, 70.2], [21.6, 66.1], [13.8, 60.6], [6.2, 54.6],
  [-1.8, 49.2], [-10.4, 45.2], [-20, 43],
];
const HALF = 4.4;
// The width of a frame, the distance to the next one, and where the first one
// starts. With these, a gap falls behind the middle of the tripod, so the frames
// on either side of it can be seen.
const FRAME = 7.6;
const PITCH = 8.525;
const FIRST = 8.14;

function measure(route) {
  const steps = [];
  let length = 0;
  for (let i = 0; i < route.length - 1; i += 1) {
    const get = (n) => route[Math.max(0, Math.min(route.length - 1, n))];
    const [a, b, c, d] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
    for (let j = 0; j < 24; j += 1) {
      const t = j / 24;
      const [x, y] = [0, 1].map(
        (k) =>
          0.5 *
          (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
            (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t),
      );
      const last = steps[steps.length - 1];
      if (last) length += Math.hypot(x - last.x, y - last.y);
      steps.push({ x, y, at: length });
    }
  }
  return { steps, length };
}

// Small scenes, 10 wide and 7 high. Each part: colour, path. Wide shapes have
// extra points along them, so they follow the bend of the strip.
const band = (top, bottom) =>
  poly([
    ...[0, 2.5, 5, 7.5, 10].map((x) => [x, top]),
    ...[10, 7.5, 5, 2.5, 0].map((x) => [x, bottom]),
  ]);
const ALL = band(0, 7);
const TO_FLOOR = 'L10 7L7.5 7L5 7L2.5 7L0 7Z';

// These look right any way up, so they go where the strip is steep.
const ANY_WAY_UP = [
  // A flower.
  (p) => [
    [p.pop, ALL],
    [p.light, [0, 60, 120, 180, 240, 300].map((turn) => petal(5, 3.5, turn, 3, 1.9, 0.6)).join('')],
    [p.strong, oval(5, 3.5, 0.95)],
  ],
  // Fireworks.
  (p) => [
    [p.sky[1], ALL],
    [p.sun, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => move(petal(0.8, 0, 0, 2.1, 0.55, 0.7), { x: 5, y: 3.5, turn: i * 36 })).join('')],
    [p.pop, [0, 1, 2, 3, 4].map((i) => oval(5 + 3 * Math.cos(i * 1.257 + 0.3), 3.5 + 2.8 * Math.sin(i * 1.257 + 0.3), 0.32)).join('')],
  ],
  // Two kites with their tails.
  (p) => [
    [p.strong, ALL],
    [p.light, poly([[3.6, 0.6], [5.4, 2.6], [3.6, 5.2], [1.8, 2.6]]) + poly([[3.5, 5.1], [3.8, 5.1], [2.7, 6.6], [2.4, 6.5]])],
    [p.pop, poly([[7.5, 1.9], [8.8, 3.4], [7.5, 5.4], [6.2, 3.4]]) + poly([[7.4, 5.3], [7.7, 5.3], [6.8, 6.6], [6.5, 6.5]])],
    [p.strong, rect(3.53, 0.6, 0.14, 4.6) + rect(1.8, 2.53, 3.6, 0.14) + rect(7.43, 1.9, 0.14, 3.5) + rect(6.2, 3.33, 2.6, 0.14)],
  ],
];

const SCENES = [
  // The sun going down in the sea. The horizon stays flat: a sun between two humps
  // is a party symbol.
  (p) => [
    [p.sky[3], ALL],
    [p.sun, oval(5, 3.9, 2.4)],
    [p.sky[1], band(3.9, 7)],
    [p.sun, rect(3.1, 4.6, 3.8, 0.42) + rect(3.8, 5.4, 2.4, 0.42) + rect(4.4, 6.15, 1.2, 0.4)],
  ],
  // A steam train.
  (p) => [
    [p.pop2, ALL],
    [p.light, oval(3.2, 0.9, 0.62) + oval(4.6, 0.75, 0.5) + oval(5.7, 0.7, 0.35)],
    [
      p.deep,
      roundRect(1.3, 2.7, 5, 2.6, [1.1, 0.2, 0.2, 0.3]) + rect(6, 1.9, 2.6, 3.4) + rect(5.5, 1.4, 3.6, 0.6) +
        poly([[1.9, 1.3], [3.3, 1.3], [2.9, 3], [2.3, 3]]) + poly([[1.4, 4.4], [1.8, 6], [0.4, 6]]) +
        oval(2.8, 5.3, 0.85) + oval(4.9, 5.3, 0.85) + oval(7.4, 5.1, 1.05) + band(6.2, 6.6),
    ],
    [p.sun, rect(6.7, 2.6, 1.3, 1.2) + oval(2.8, 5.3, 0.32) + oval(4.9, 5.3, 0.32) + oval(7.4, 5.1, 0.42)],
  ],
  // The countdown before a film starts.
  (p) => [
    [p.light, ALL],
    [p.mid, wedge(5, 3.5, 0, 2.7, -90, 40)],
    [p.deep, oval(5, 3.5, 2.9) + hole(5, 3.5, 2.62) + band(3.4, 3.6) + rect(4.9, 0, 0.2, 7)],
    [p.strong, wedge(5, 2.6, 0.5, 1.15, -160, 90) + wedge(5, 4.25, 0.5, 1.15, -90, 160)],
  ],
  // Two under one umbrella.
  (p) => [
    [p.mid, ALL],
    [
      p.light,
      [[0.8, 0.6], [1.2, 3.2], [0.7, 5], [2.4, 4.6], [8, 4.4], [8.9, 2.6], [9.3, 0.5], [9.4, 5]]
        .map(([x, y]) => poly([[x, y], [x + 0.3, y], [x - 0.2, y + 1.4], [x - 0.5, y + 1.4]]))
        .join(''),
    ],
    [
      p.deep,
      oval(4.05, 4.5, 0.68, 0.78) + oval(6.05, 4.3, 0.68, 0.78) + rect(4.9, 2.6, 0.24, 3) +
        'M2.9 7C2.9 5.9 3.3 5.4 4.05 5.4C4.8 5.4 5.05 5.8 5.05 7ZM5.05 7C5.05 5.7 5.3 5.2 6.05 5.2C6.9 5.2 7.2 5.8 7.2 7Z',
    ],
    [p.strong, 'M1.6 3.7C1.6 1.7 3.2 0.7 5 0.7C6.8 0.7 8.4 1.7 8.4 3.7Q7.55 3 6.7 3.7Q5.85 3 5 3.7Q4.15 3 3.3 3.7Q2.45 3 1.6 3.7Z'],
  ],
  // A hut in the paddy fields.
  (p) => [
    [p.sun, ALL],
    [p.leaf, `M0 5.2Q5 4.6 10 5.2${TO_FLOOR}${[195, 235, 270, 305, 345].map((turn) => petal(7.9, 2.1, turn, 2.1, 0.8, 0.5, turn < 270 ? -0.5 : 0.5)).join('')}`],
    [p.brown, rect(2, 3.6, 3.4, 1.9)],
    [p.umber, poly([[2.8, 1.8], [4.6, 1.8], [6.3, 3.8], [1.1, 3.8]]) + poly([[7.8, 2], [8.05, 2], [8.5, 5.4], [8, 5.4]]) + rect(3.3, 4.2, 0.9, 1.3)],
  ],
  // A fishing boat.
  (p) => [
    [p.mid, ALL],
    [p.light, poly([[5.3, 0.6], [8.4, 4.4], [5.3, 4.4]])],
    [p.pop, poly([[4.8, 1.3], [4.8, 4.4], [2.4, 4.4]])],
    [p.deep, 'M1.3 4.8L8.9 4.8L7.6 6.2L2.7 6.2Z'],
    [p.strong, `M0 6Q1.25 5.5 2.5 6Q3.75 6.5 5 6Q6.25 5.5 7.5 6Q8.75 6.5 10 6${TO_FLOOR}`],
  ],
  // A bus on the road.
  (p) => [
    [p.light, band(0, 6.4)],
    [p.strong, roundRect(0.9, 1.2, 8.2, 4.1, 0.8)],
    [p.deep, band(5.9, 7) + oval(2.9, 5.3, 0.95) + oval(7.1, 5.3, 0.95)],
    [
      p.light,
      rect(1.6, 2, 1.5, 1.4) + rect(3.6, 2, 1.5, 1.4) + rect(5.6, 2, 1.5, 1.4) + rect(7.6, 2, 0.9, 2.2) +
        oval(2.9, 5.3, 0.35) + oval(7.1, 5.3, 0.35),
    ],
  ],
  // A couple.
  (p) => [
    [p.sky[3], ALL],
    [p.strong, 'M0.9 7C0.9 5.6 1.8 5 3.1 5C4.4 5 5.2 5.6 5.2 7Z'],
    [p.light, 'M5.1 7C5.1 5.3 6 4.6 7.2 4.6C8.5 4.6 9.4 5.3 9.4 7Z'],
    [p.brown, oval(3.2, 3.4, 1, 1.25) + rect(2.8, 4.3, 0.8, 1) + oval(7.1, 3, 1.05, 1.3) + rect(6.7, 3.9, 0.8, 1)],
    [
      p.deep,
      'M2.1 3.6C1.8 1.8 4.6 1.6 4.3 3.4C4 2.8 3.7 2.6 3.3 2.6C2.8 2.7 2.4 3 2.1 3.6ZM5.95 3C5.7 1 8.6 1 8.25 3C8.1 2.4 7.8 2.2 7.2 2.2C6.6 2.2 6.2 2.4 5.95 3Z' +
        oval(1.75, 3.6, 0.7),
    ],
  ],
];

function filmStrip(pen, p, random) {
  const { steps, length } = measure(ROUTE);
  // A point on the strip: s runs along it, v across it from -1 to 1.
  const place = (s, v) => {
    const goal = Math.min(length - 0.01, s);
    const i = steps.findIndex((step) => step.at > goal);
    const [a, b] = [steps[i - 1], steps[i]];
    const t = (goal - a.at) / (b.at - a.at);
    const from = steps[Math.max(0, i - 3)];
    const to = steps[Math.min(steps.length - 1, i + 2)];
    const w = (v * HALF) / Math.hypot(to.x - from.x, to.y - from.y);
    return [a.x + (b.x - a.x) * t + (to.y - from.y) * w, a.y + (b.y - a.y) * t - (to.x - from.x) * w];
  };

  pen.line(p.deep, HALF * 2, curve(ROUTE));
  let holes = '';
  for (let s = 1; s < length - 2; s += 1.95) {
    [0.8, -0.8].forEach((v) => {
      holes += poly([place(s, v + 0.1), place(s + 1, v + 0.1), place(s + 1, v - 0.1), place(s, v - 0.1)]);
    });
  }
  pen.fill(p.light, holes);

  // Same-coloured parts of all the frames are drawn together.
  const passes = [];
  const stride = 1 + 2 * Math.floor(random() * 4);
  let flat = Math.floor(random() * SCENES.length);
  let steep = Math.floor(random() * ANY_WAY_UP.length);
  for (let s = FIRST; s + FRAME < length; s += PITCH) {
    const [from, to] = [place(s, 0), place(s + FRAME, 0)];
    let scene;
    if (Math.abs(to[1] - from[1]) > FRAME * 0.8) {
      scene = ANY_WAY_UP[steep % ANY_WAY_UP.length];
      steep += 1;
    } else {
      scene = SCENES[flat % SCENES.length];
      flat += stride;
    }
    // Past the bend the strip runs back, so its pictures are turned to stand up.
    const back = to[0] < from[0];
    const put = (x, y) =>
      place(s + ((back ? 10 - x : x) / 10) * FRAME, (0.62 - (y / 7) * 1.24) * (back ? -1 : 1));
    scene(p).forEach(([color, d], pass) => {
      passes[pass] ??= new Map();
      passes[pass].set(color, (passes[pass].get(color) ?? '') + bend(d, put));
    });
  }
  passes.forEach((pass) => pass.forEach((d, color) => pen.fill(color, d)));
}

// ---- The camera, seen from its side, looking left ----
function reel(pen, p, cx, cy, turn, wound, rim) {
  const r = 12;
  pen.dot(p.mid, cx, cy, r - 0.5);
  pen.dot(p.deep, cx, cy, wound);
  let rings = '';
  for (let at = wound - 0.9; at > 3; at -= 1.3) rings += arc(cx, cy, at, 0, 359.9);
  pen.line(p.strong, 0.3, rings);
  // The front plate, with five round windows.
  const angles = [0, 72, 144, 216, 288].map((a) => a + turn);
  const on = (radius, angle) => [
    cx + Math.cos((angle * Math.PI) / 180) * radius,
    cy + Math.sin((angle * Math.PI) / 180) * radius,
  ];
  pen.fill(p.light, oval(cx, cy, r - 0.4) + angles.map((a) => hole(...on(6.9, a), 2.95)).join(''));
  pen.line(p.deep, 0.5, angles.map((a) => oval(...on(6.9, a), 2.95)).join(''));
  pen.line(rim, 1.1, arc(cx, cy, r - 1.1, 0, 359.9));
  pen.line(p.deep, 0.9, arc(cx, cy, r - 0.3, 0, 359.9));
  pen.fill(p.deep, angles.map((a) => oval(...on(4.2, a + 36), 0.42)).join(''));
  pen.dot(p.deep, cx, cy, 2.7);
  pen.dot(rim, cx, cy, 1.9);
  pen.fill(p.deep, move(rect(-0.45, -1.3, 0.9, 2.6), { x: cx, y: cy, turn }));
}

function lens(pen, p) {
  // Rods under the matte box.
  pen.line(p.deep, 0.9, 'M33 63L20 63');
  pen.fill(p.deep, rect(30.4, 49.6, 3.4, 12.4));
  pen.fill(p.pop, rect(26.8, 51.4, 4, 8.8));
  pen.fill(p.deep, rect(27.9, 51.4, 0.6, 8.8) + rect(29.4, 51.4, 0.6, 8.8));
  // Folded bellows, then the front frame and its sun flap.
  pen.fill(p.deep, poly([[27.2, 50.4], [20.6, 46.4], [20.6, 65], [27.2, 61.2]]));
  pen.line(p.mid, 0.55, 'M25.5 51L25.5 60.6M23.8 50L23.8 61.6M22.1 49L22.1 62.7');
  pen.fill(p.deep, `${roundRect(18, 45, 2.9, 21.4, 0.7)}${poly([[18, 45.8], [13.4, 41.6], [14.2, 40.6], [20.6, 45.4]])}`);
  pen.fill(p.pop, rect(18.8, 47, 0.9, 17.4));
}

function tripod(pen, p) {
  const leg = (x1, y1, x2, y2) => {
    const long = Math.hypot(x2 - x1, y2 - y1);
    const at = (t, side) => [
      x1 + (x2 - x1) * t - ((y2 - y1) / long) * side,
      y1 + (y2 - y1) * t + ((x2 - x1) / long) * side,
    ];
    const bar = (a, b, side) => poly([at(a, side), at(b, side)], false);
    pen.line(p.deep, 2.4, bar(0.6, 1, 0));
    pen.line(p.brown, 1.4, bar(0.6, 0.98, 0));
    pen.line(p.deep, 1.9, bar(0, 0.56, -1.15) + bar(0, 0.56, 1.15));
    pen.line(p.brown, 1.2, bar(0, 0.56, -1.15) + bar(0, 0.56, 1.15));
    // The shaded side of the wood.
    pen.line(p.umber, 0.5, bar(0.6, 0.98, -0.45) + bar(0, 0.56, -1.5) + bar(0, 0.56, 0.8));
    pen.line(p.deep, 2.3, poly([at(0.6, -1.5), at(0.6, 1.5)], false));
  };
  leg(50, 71, 50, 92);
  leg(46.6, 71, 33.8, 95);
  leg(53.4, 71, 66.2, 95);
  // Pan handle.
  pen.line(p.deep, 1.1, 'M55 66.2L69 61');
  pen.line(p.pop, 2, 'M69.3 60.9L72.8 59.6');
  // The plate under the camera, a brass turntable and the wooden crown.
  pen.fill(p.deep, roundRect(42, 63, 16, 2.6, 0.7) + poly([[43.6, 68.6], [56.4, 68.6], [59, 74.2], [41, 74.2]]));
  pen.fill(p.brown, poly([[44.2, 69.2], [55.8, 69.2], [57.9, 73.6], [42.1, 73.6]]));
  pen.fill(p.umber, poly([[42.7, 72.4], [57.3, 72.4], [57.9, 73.6], [42.1, 73.6]]));
  pen.fill(p.gold, roundRect(45, 65.8, 10, 2.9, 0.5));
  pen.fill(p.deep, oval(45.6, 71, 0.55) + oval(50, 71, 0.55) + oval(54.4, 71, 0.55) + rect(45, 67, 10, 0.4));
}

function camera(pen, p, random) {
  tripod(pen, p);
  lens(pen, p);
  // Eyepiece.
  pen.fill(p.deep, rect(66, 50.6, 5.4, 4.4) + poly([[71, 50.4], [75, 48.8], [75, 56.8], [71, 55.2]]));
  pen.fill(p.pop, rect(68, 50.6, 1, 4.4));

  reel(pen, p, 38, 37.6, random() * 72, 7.6 + random() * 1.4, p.pop2);
  reel(pen, p, 62.5, 37.6, random() * 72, 9.8 + random(), p.pop2);
  pen.fill(p.deep, poly([[42, 49], [48.2, 40.4], [52.3, 40.4], [58.5, 49]]));
  // Sandal paste and kumkum, as on every camera on the first day of a shoot.
  pen.dot(p.gold, 50.25, 44, 1.5);
  pen.dot(p.kumkum, 50.25, 44, 0.75);

  pen.fill(p.deep, roundRect(33, 47.6, 34, 16, 1.7));
  pen.fill(p.pop2, roundRect(34.2, 48.8, 31.6, 11.2, 0.9));
  pen.fill(p.light, rect(34.2, 60.9, 31.6, 1.1));
  pen.fill(p.light, roundRect(35.4, 49.5, 29.2, 0.5, 0.25), 0.45);
  pen.fill(p.deep, [[35.4, 50], [64.6, 50], [35.4, 58.8], [64.6, 58.8]].map(([x, y]) => oval(x, y, 0.42)).join(''));

  // A round window on the sprocket and the running film.
  pen.dot(p.deep, 43, 54.4, 4.9);
  pen.dot(p.sun, 43, 54.4, 4);
  pen.line(p.deep, 0.75, 'M39.8 56.9L40.6 54.6C40.9 50.9 45.1 50.9 45.4 54.6L46.2 56.9');
  pen.fill(p.deep, star(43, 54.9, 1.95, 10, 0.74, 0));
  pen.dot(p.sun, 43, 54.9, 0.6);

  // Footage dial.
  pen.dot(p.deep, 52.2, 52.2, 2.2);
  pen.dot(p.light, 52.2, 52.2, 1.6);
  pen.line(p.strong, 0.45, move('M0 0L0 -1.2', { x: 52.2, y: 52.2, turn: random() * 280 - 140 }));
  pen.fill(p.deep, roundRect(50.4, 56, 3.6, 1.1, 0.5) + roundRect(50.4, 57.8, 3.6, 1.1, 0.5));

  // Crank.
  const turn = 20 + random() * 60;
  const put = (d) => move(d, { x: 60, y: 54.4, turn });
  pen.dot(p.deep, 60, 54.4, 2.9);
  pen.line(p.deep, 2.4, put('M0 0L7 0'));
  pen.line(p.light, 1.2, put('M0 0L7 0'));
  pen.dot(p.pop, 60, 54.4, 1.7);
  pen.fill(p.deep, put(oval(7, 0, 1.9)));
  pen.fill(p.pop, put(oval(7, 0, 1.25)));
}

// ---- In front: the crew ----
// The director in his folding chair, his back to us and his head turned to call
// to the actors. The same measures as the people in people.js.
function director(pen, p, spot) {
  const put = (d) => move(d, spot);
  const line = (color, width, d) => pen.line(color, width * spot.size, put(d));
  line(p.brown, 1.5, 'M-7.6 20.6L7.8 30M7.6 20.6L-7.8 30M-9 30.4L9 30.4');
  pen.fill(p.umber, put(rect(-7.6, 17, 15.2, 3)));
  // His right arm: the sleeve over the upper arm, the elbow out, the hand up.
  line(p.brown, 2.1, 'M9.4 13.2L11.8 16');
  pen.fill(
    p.light,
    put(
      'M-2.4 5.4C-2.8 6.4 -3.6 7 -4.8 7.4C-6.9 8 -7.7 9.5 -7.9 11.8L-8 17.7L8 17.7L8 14.4L9 15.6L11.2 13L8.6 9.6C7.6 8.3 6.6 7.9 4.8 7.4C3.6 7 2.6 6.4 2.2 5.4Z',
    ),
  );
  line(p.mid, 0.4, 'M-2.7 6.4C-1.2 7.7 1 7.7 2.5 6.4');
  line(p.brown, 2.1, 'M11.8 16L11.4 9');
  line(p.deep, 0.8, 'M11 12.4L12.3 12.3');

  // Neck, the shadow under his jaw, and the face.
  pen.fill(p.brown, put('M-2.3 1L-2.1 5.9C-0.9 6.8 0.9 6.8 1.9 5.9L1.9 3L-1 1Z'));
  pen.fill(p.umber, put('M-1.6 2.4L1.9 3.8L1.9 5.2C0.4 5 -1 4 -1.6 2.4Z'));
  pen.fill(
    p.brown,
    put('M3.3 -2.4C3.6 -1.8 3.6 -1.1 3.2 -0.6C3.5 0 4.2 0.4 4.35 0.8C4.3 1.2 3.9 1.3 3.55 1.3L3.6 2.9C3.5 3.8 2.9 4.1 2.2 4C0.9 3.8 -0.4 3.2 -1.2 2.2L-1.4 -2.4Z'),
  );
  // Hair, eye and moustache, then the ear and the cap.
  pen.fill(
    p.deep,
    put(
      'M-4.2 -1.8C-4.7 0.4 -4 2.3 -3 3.4C-2.4 4 -1.7 3.7 -1.5 3L-1.1 1.2L-0.8 0.3L0.1 0.3L0.4 1.1L1 0.9L1.2 -2.2Z' +
        oval(2.4, -0.2, 0.34, 0.42) +
        'M3.75 1.3C3.1 1 2.2 1.3 1.6 2.3C2.5 2.4 3.3 2.2 3.8 1.9Z',
    ),
  );
  line(p.deep, 0.42, 'M1.8 -1C2.2 -1.3 2.7 -1.3 3.1 -1.1');
  pen.fill(p.brown, put(oval(-0.35, 0.5, 0.85, 1.2)));
  line(p.umber, 0.3, 'M0 -0.1C-0.7 -0.2 -0.8 0.8 -0.3 1.1');
  pen.fill(
    p.pop2,
    put(`M-4.4 -1.5C-4.8 -4.3 -2.6 -5.5 0 -5.5C2.3 -5.5 3.6 -4.2 3.6 -2.4C4.9 -2.4 6.2 -1.9 6.9 -1C5.4 -1 4.2 -1.2 3 -1.5C0.6 -2 -2 -1.9 -4.4 -1.5Z${oval(-0.2, -5.5, 0.6, 0.4)}`),
  );
  line(p.deep, 0.3, 'M3.5 -2.4C2 -2.7 0.6 -2.8 -0.6 -2.8');

  // The megaphone, drawn from his mouth outwards.
  const horn = (d) => put(move(d, { x: 3.7, y: 2.3, turn: -5 }));
  pen.fill(p.deep, horn(roundRect(5.6, 1.4, 1.6, 7.6, 0.7) + poly([[0, -1.3], [1.5, -1], [1.5, 1], [0, 1.3]])));
  pen.fill(p.pop, horn(poly([[1.3, -1], [11.2, -4], [11.2, 4], [1.3, 1]])));
  pen.fill(p.light, horn(poly([[11.2, -4], [12.5, -4.7], [12.5, 4.7], [11.2, 4]])));
  // His fist round the handle: palm, four fingers and the thumb.
  pen.fill(
    p.brown,
    horn(
      roundRect(6.6, 3.2, 2.1, 4.3, 0.9) +
        [3.2, 4.25, 5.3, 6.35].map((y) => roundRect(4.7, y, 3, 0.95, 0.47)).join('') +
        move(roundRect(-0.5, -2.4, 1, 2.8, 0.5), { x: 7.6, y: 4, turn: -24 }),
    ),
  );
  pen.line(p.umber, 0.25 * spot.size, horn('M5 4.2L7.2 4.2M5 5.25L7.2 5.25M5 6.3L7.2 6.3'));

  // The chair: posts, arm rests, canvas with a star, and the seat.
  pen.fill(
    p.brown,
    put([-8.4, 8.4].map((x) => roundRect(x - 0.8, 9.8, 1.6, 11.4, 0.5) + roundRect(x - 1.5, 17.4, 3, 1.4, 0.5)).join('')),
  );
  pen.fill(p.pop, put(roundRect(-9.6, 10.8, 19.2, 5.4, 0.5) + rect(-7.6, 19, 15.2, 2)));
  pen.fill(p.light, put(star(0, 13.7, 2.2, 5, 0.42)));
}

// A hand that holds something from below: palm, four fingers, and the thumb on
// the right.
const GRIP =
  roundRect(-1.5, -0.8, 3, 3.5, 1.2) +
  [[-1.13, 3, -7], [-0.4, 3.7, -2], [0.38, 3.7, 3], [1.13, 3, 8]]
    .map(([x, long, turn]) => move(roundRect(-0.35, -long, 0.7, long + 0.8, 0.35), { x, turn }))
    .join('') +
  move(roundRect(-0.43, -3, 0.86, 3.4, 0.43), { x: 0.8, y: 1.4, turn: 50 });

// The clapper girl from behind, holding the board up over her head.
function clapperGirl(pen, p, spot, sari) {
  const put = (d) => move(d, spot);
  const { size } = spot;
  const both = (d) => put(d) + put(move(d, { flip: true }));
  // Upper arm, elbow, forearm.
  pen.line(p.brown, 2.1 * size, both('M7 6.6L8.6 2.8L6 -4'));
  pen.line(p.strong, 3.3 * size, both('M5.4 10L7.6 5.2'));
  fromBehind(pen, p, { ...spot, hair: 'plait', flowers: true, top: p.strong, sari });

  // The board, just about to clap.
  pen.fill(p.deep, put(roundRect(-8.3, -15, 16.6, 9.4, 0.7)));
  pen.fill(
    p.light,
    put(rect(-7.3, -12.5, 14.6, 0.45) + rect(-7.3, -10, 14.6, 0.45) + rect(-2.6, -12.5, 0.45, 2.5) + rect(2.2, -12.5, 0.45, 2.5)),
  );
  pen.fill(
    p.mid,
    put(rect(-7.3, -14.1, 5.4, 0.8) + rect(-6.6, -11.5, 2.4, 0.7) + rect(-1.4, -11.5, 2.4, 0.7) + rect(3.6, -11.5, 2.6, 0.7) + rect(-2.4, -8.8, 4.8, 0.7)),
  );
  // The lower stick is fixed, the upper one swings on a bolt at its left end.
  const sticks = [
    { open: 0, y: 0, slant: -0.7, bars: [3.6, 7.6, 11.6], end: poly([[-0.8, 0], [0.5, 0], [1.9, 2.2], [-0.8, 2.2]]) },
    { open: 17, y: -2.2, slant: 0.7, bars: [1.4, 5.4, 9.4, 13.2], end: '' },
  ];
  sticks.forEach(({ open, y, slant, bars, end }) => {
    const stick = (d) => put(move(d, { x: -7.5, y: -17.1, turn: -open }));
    pen.fill(p.light, stick(rect(-0.8, y, 16.6, 2.2)));
    pen.fill(
      p.deep,
      stick(
        end +
          bars
            .map((x) => poly([[x + slant, y], [x + 2 + slant, y], [x + 2 - slant, y + 2.2], [x - slant, y + 2.2]]))
            .join(''),
      ),
    );
  });
  pen.fill(p.pop, put(oval(-7.4, -17, 0.55)));

  // Her hands: palms under the board, fingers and thumbs over its edge. Gold
  // bangles on both wrists.
  pen.line(p.gold, 0.5 * size, both('M5.9 -1.5L7.8 -2.2M5.6 -2.4L7.4 -3.1'));
  pen.fill(p.brown, both(move(GRIP, { x: 5.8, y: -5.9, flip: true })));
}

// A film lamp on a stand, turned towards the camera, with its two flaps open.
function studioLight(pen, p, x, y) {
  const put = (d) => move(d, { x, y, turn: -8, size: 0.86 });
  pen.line(p.mid, 1.2, `M${x} ${y + 7}L${x} 113M${x} 90L${x - 6.5} 101M${x} 90L${x + 6.5} 101`);
  pen.fill(p.light, put(poly([[-3.4, -5], [-4.8, -4.4], [-9.6, -7.2], [-8.2, -8.8]]) + poly([[-3.4, 5], [-8.2, 8.8], [-9.6, 7.2], [-4.8, 4.4]])));
  pen.fill(p.sun, put(oval(-4.6, 0, 1.9, 4)));
  pen.fill(p.deep, put(roundRect(-4.8, -5, 2.4, 10, 0.5)));
  pen.fill(p.pop, put(roundRect(-2.6, -4.4, 8.6, 8.8, [0.4, 3.6, 3.6, 0.4])));
  pen.fill(p.deep, put([-0.6, 1.1, 2.8].map((at) => roundRect(at, -3.3, 0.7, 2.6, 0.35)).join('')));
  pen.line(p.mid, 1.2, `M${x} ${y + 8}L${x} ${y + 0.6}`);
  pen.dot(p.deep, x, y + 0.6, 1.3);
}

// A house crow that has found the best seat.
function crow(pen, p, spot) {
  const put = (d) => move(d, spot);
  pen.line(p.deep, 0.4, put('M-0.5 -1.6L-0.6 0M0.7 -1.6L0.6 0'));
  pen.fill(p.deep, put('M-3 -5.2C-2.8 -2.6 -1.4 -1.2 0.6 -1.2C2 -1.2 3.4 -1.9 6.4 -0.2L6.8 -1.3C4.8 -3.4 3.2 -5.4 0.4 -6Z'));
  pen.fill(p.mid, put(oval(-1.5, -5.2, 1.75, 1.6)));
  pen.fill(p.deep, put('M-5.6 -6.5L-3.4 -7.7C-2.4 -8.7 -0.4 -8.2 -0.5 -6.6C-0.7 -5.4 -2.8 -5 -3.5 -6.1Z'));
  pen.fill(p.light, put(oval(-2.3, -7, 0.32)));
}

// The studio cat from behind, waiting for the shot like everyone else.
function cat(pen, p, spot) {
  const put = (d) => move(d, spot);
  const both = (d) => put(d) + put(move(d, { flip: true }));
  pen.line(p.brown, 1.4 * spot.size, put('M2.6 -0.9C5.4 -0.7 7.4 -1.4 7.2 -3.6C7.1 -4.6 6.6 -5.2 6 -5.6'));
  pen.line(p.umber, 1.4 * spot.size, put('M6.5 -5.2L6 -5.6'));
  pen.fill(p.brown, both('M-2.65 -10C-3 -11.6 -3 -12.8 -2.7 -13.7C-1.7 -13.2 -0.9 -12.6 -0.2 -11.4Z'));
  pen.fill(
    p.brown,
    put(`M-1.7 -9L1.7 -9C1.9 -6.8 3.7 -5.4 4.3 -3.1C4.7 -1.2 4.2 0 2.9 0L-2.9 0C-4.2 0 -4.7 -1.2 -4.3 -3.1C-3.7 -5.4 -1.9 -6.8 -1.7 -9Z${oval(0, -10.2, 2.7, 2.2)}`),
  );
  pen.fill(
    p.umber,
    both('M-2.85 -6.2Q-1.7 -6 -1 -5.3Q-2 -5.2 -3.45 -5.3ZM-3.85 -4.4Q-2.5 -4.2 -1.6 -3.5Q-2.7 -3.3 -4.2 -3.4ZM-4.35 -2.5Q-3 -2.4 -2 -1.7Q-3 -1.4 -4.45 -1.4Z'),
  );
}

// Soft flat clouds beside the sun, and the first stars, clear of the clouds.
function sky(pen, p, random) {
  glow(pen, p.sky, 50, 42, [62, 48, 36]);
  const clouds = [
    { x: 16 + random() * 8, y: 27 + random() * 3, size: 0.9 },
    { x: 79 + random() * 6, y: 8 + random() * 4 },
    { x: 30 + random() * 8, y: 6 + random() * 4, size: 0.8 },
  ];
  let stars = '';
  for (let i = 0; i < 24; i += 1) {
    const x = random() * 100;
    const y = 2 + random() * 30;
    const open = clouds.every((cloud) => Math.abs(x - cloud.x) > 12 || Math.abs(y - cloud.y) > 4.5);
    if (open && Math.hypot(x - 50, y - 42) > 40 && (y < 13 || Math.abs(x - 50) < 26)) {
      stars += star(x, y, 0.6 + random());
    }
  }
  pen.fill(p.sun, stars, 0.9);
  pen.dot(p.sun, 50, 42, 27);
  const cloud = roundRect(-9, 0, 18, 1.7, 0.85) + roundRect(-5, -1.7, 13, 1.8, 0.85) + roundRect(-6, 1.6, 9, 1.4, 0.7);
  pen.fill(p.light, clouds.map((spot) => move(cloud, spot)).join(''), 0.5);
}

export default function film(pen, random, p) {
  pen.on(0);
  sky(pen, p, random);
  river(pen, p, random);

  pen.on(1);
  farShore(pen, p, random);
  coracle(pen, p, 10, 76.5);
  palm(pen, p.deep, 1, 92, 65, 5, 0.95);
  palm(pen, p.deep, 102, 92, 71, -5, 0.95);
  birds(pen, p, random);
  filmStrip(pen, p, random);

  pen.on(2);
  pen.fill(p.deep, `${curve([[-14, 81], [4, 83], [17, 88.6], [34, 90.4], [50, 90], [66, 90.4], [82, 89.6], [96, 84], [114, 81]])}L114 114L-14 114Z`);
  halftone(pen, p.strong, { x: -8, y: 92.6, w: 116, rows: 4, gap: 3, size: 2, up: false, opacity: 0.7 });
  // Thin light edges where the camera crosses the dark film.
  pen.line(p.sun, 0.6, arc(62.5, 37.6, 12.4, -75, 15));
  pen.line(p.sky[3], 1.1, 'M18 57L18 65.7Q18 66.4 18.7 66.4L20.2 66.4Q20.9 66.4 20.9 65.7L20.9 65L27.2 61.2');
  camera(pen, p, random);
  crow(pen, p, { x: 35 + random() * 5, y: 25.6, flip: random() < 0.5, size: 0.72 });

  pen.on(3);
  // Far enough right to be outside the narrow website crop.
  studioLight(pen, p, 96.8, 68);
  director(pen, p, { x: 22.9, y: 80.7, size: 0.7 });
  clapperGirl(pen, p, { x: 77.1, y: 89.1, size: 0.7 }, random() < 0.5 ? p.pop2 : p.mid);
  cat(pen, p, { x: random() < 0.5 ? 43.5 : 57, y: 98.2, size: 0.75 });
}
