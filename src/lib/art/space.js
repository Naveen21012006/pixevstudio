import { arc, curve, glow, move, oval, poly, rect, roundRect, slice, spot, star } from './kit.js';
import { fromBehind } from './people.js';

// Tech fest at an engineering college. A girl flies a rocket past a ringed
// planet. On the small moon below three students drive a rover, a robot waves
// her off, and a gopuram and the college stand far away on the curve.

const PLANET = { x: 40, y: 40, turn: 13 };
const MOON = { x: 83.2, y: 20.1 };
const COMET = { x: 19.5, y: 14.6 };
const SATELLITE = { x: 87, y: 38 };
const ROCKET = { x: 58.4, y: 40.6, turn: 45, size: 0.96 };
const DRIVER = { x: 32, y: 75.4, size: 0.95 };

// The ground is one big disc. Only its top is on the board.
const GROUND = { x: 63, y: 151, r: 80 };
const ground = (x) => GROUND.y - Math.sqrt(GROUND.r ** 2 - (x - GROUND.x) ** 2);
const slope = (x) => (Math.asin((x - GROUND.x) / GROUND.r) * 180) / Math.PI;

// ---- Shared shapes ----

// The shadow side of a ball: everything outside a lit disc set to the top left.
function shadeOf(r, depth) {
  const lit = arc(0, 0, r * (1 - depth * 2), 90, -90, r).replace('M', 'L');
  return `${arc(0, 0, r, -90, 90)}${lit}Z`;
}

// Half of a flat ring seen at an angle.
function halfRing(outer, inner, flat, from, to) {
  const back = arc(0, 0, inner, to, from, inner * flat).replace('M', 'L');
  return `${arc(0, 0, outer, from, to, outer * flat)}${back}Z`;
}

// A ribbon that follows points [x, y, half width].
function ribbon(points, scale = 1) {
  const sides = [[], []];
  points.forEach(([x, y, w], i) => {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(points.length - 1, i + 1)];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const nx = (-(b[1] - a[1]) / length) * w * scale;
    const ny = ((b[0] - a[0]) / length) * w * scale;
    sides[0].push([x + nx, y + ny]);
    sides[1].unshift([x - nx, y - ny]);
  });
  return `${curve(sides[0])}${curve(sides[1]).replace('M', 'L')}Z`;
}

const puffs = (list) => list.map(([x, y, r]) => oval(x, y, r)).join('');

// ---- The sky ----

// The moon travels on this oval round the planet, tilted like its ring.
const PATH = [64, 36];

// How far out a point is, measured in paths: 1 is on the line itself.
function pathsOut(x, y) {
  const t = (PLANET.turn * Math.PI) / 180;
  const [dx, dy] = [x - PLANET.x, y - PLANET.y];
  return Math.hypot(
    (dx * Math.cos(t) + dy * Math.sin(t)) / PATH[0],
    (dy * Math.cos(t) - dx * Math.sin(t)) / PATH[1],
  );
}

// No star may sit in these circles [x, y, r].
const BUSY = [
  [40, 40, 27], // the planet
  [10, 34, 10], // its ring
  [68, 47, 10], // the rocket
  [71, 31, 11],
  [83, 20, 9], // the moon
  [87, 38, 12], // the satellite
  [20, 15, 7], // the comet
  [29, 11, 6],
  [38, 7, 6],
  [79, 56, 10], // the robot
  [0, 56, 12], // the smoke
  [16, 62, 10],
];

function stars(pen, p, random) {
  const placed = [];
  let d = '';
  for (let i = 0; i < 200 && placed.length < 12; i += 1) {
    const x = random() * 100;
    const y = random() * 56;
    const near = ([a, b, r]) => Math.hypot(a - x, b - y) < r;
    if (Math.abs(pathsOut(x, y) - 1) < 0.07 || BUSY.some(near) || placed.some(near)) continue;
    placed.push([x, y, 9]);
    d += star(x, y, 0.8 + random() * 1.1);
  }
  pen.fill(p.sun, d);
}

function ringedPlanet(pen, p) {
  const put = (d) => move(d, PLANET);
  const r = 21;
  const flat = 0.25;
  const rings = [
    [p.sun, 36, 31.4],
    [p.mid, 30.4, 28],
  ];
  rings.forEach(([color, a, b]) => pen.fill(color, put(halfRing(a, b, flat, 178, 362))));

  // Quiet stripes and one storm, so the rocket in front stays clear.
  pen.fill(p.mid, put(oval(0, 0, r)));
  pen.fill(p.light, put(slice(0, 0, r, -16.5, -13) + slice(0, 0, r, -5, 1.5) + slice(0, 0, r, 13, 15.5)), 0.32);
  pen.fill(p.sky[2], put(slice(0, 0, r, -11, -8.4) + slice(0, 0, r, 17, 21)), 0.5);
  pen.fill(p.sun, put(oval(-12, -1.8, 3.6, 1.9)));
  pen.line(p.mid, 0.45, put('M-9.8 -2C-10.6 -3.3 -14 -3.2 -14 -1.7C-13.9 -0.4 -11.2 -0.6 -11.4 -1.7'));
  pen.fill(p.deep, move(shadeOf(r, 0.3), { ...PLANET, turn: 48 }), 0.2);

  // The ring throws a shadow on the planet, then passes in front.
  pen.fill(p.deep, put('M-19 9.2Q0 17.2 19 9.2L19 7Q0 9 -19 7Z'), 0.24);
  rings.forEach(([color, a, b]) => pen.fill(color, put(halfRing(a, b, flat, -2, 182))));
}

function smallMoon(pen, p, striped) {
  const put = (d) => move(d, { ...MOON, turn: -24 });
  pen.fill(p.mid, put(oval(0, 0, 5)));
  if (striped) pen.fill(p.light, put(slice(0, 0, 5, -2.5, -0.9) + slice(0, 0, 5, 1.2, 2.2)), 0.5);
  else pen.fill(p.deep, put(oval(-1.5, -1.5, 1.3) + oval(1.2, 1.5, 1) + oval(-1.7, 2, 0.7)), 0.25);
  pen.fill(p.deep, move(shadeOf(5, 0.32), { ...MOON, turn: 45 }), 0.24);
}

function satellite(pen, p) {
  const put = (d) => move(d, { ...SATELLITE, turn: -30, size: 0.8 });
  pen.line(p.light, 0.5, put('M-10 0L10 0'));
  pen.fill(p.mid, put(rect(-9.4, -1.9, 6, 3.8) + rect(3.4, -1.9, 6, 3.8)));
  pen.line(
    p.sky[0],
    0.35,
    put('M-7.4 -1.9L-7.4 1.9M-5.4 -1.9L-5.4 1.9M5.4 -1.9L5.4 1.9M7.4 -1.9L7.4 1.9M-9.4 0L-3.4 0M3.4 0L9.4 0'),
  );
  // The body is wrapped in gold foil.
  pen.fill(p.gold, put(roundRect(-2.1, -2.8, 4.2, 5.6, 0.7)));
  pen.fill(p.deep, put(rect(-2.1, 0.4, 4.2, 0.9)));
  pen.line(p.light, 0.45, put('M0 2.8L0 4.6'));
  pen.fill(p.light, put('M-2.4 6.6C-2 4.2 2 4.2 2.4 6.6Z'));
}

function comet(pen, p) {
  const put = (d) => move(d, { ...COMET, turn: -24, size: 0.9 });
  pen.fill(p.mid, put('M0 -2.1L26 0L0 2.1Z'), 0.55);
  pen.fill(p.sun, put('M0 -1.5L17 -0.2L0 0.9Z'));
  pen.fill(p.light, put(oval(0, 0, 2.1)));
  pen.fill(p.mid, put(oval(-0.3, 0.5, 0.55) + oval(-0.6, -0.8, 0.35)));
}

// ---- Far away on the curve of the ground ----

// A gate, five storeys that get smaller, and a vaulted roof with five kalasams.
function gopuram(pen, p, x) {
  const put = (d) => move(d, { x, y: ground(x) + 0.6, size: 0.84 });
  let stone = rect(-5.1, -3.2, 10.2, 12);
  let lamps = roundRect(-0.9, -2.6, 1.8, 3.4, [0.9, 0.9, 0, 0]);
  for (let i = 0; i < 5; i += 1) {
    const top = -5 - i * 1.7;
    const w = 4.6 - i * 0.46;
    stone += rect(-w - 0.35, top + 1.2, w * 2 + 0.7, 0.62);
    stone += poly([[-w, top + 1.3], [-w + 0.3, top], [w - 0.3, top], [w, top + 1.3]]);
    lamps += roundRect(-0.55 + i * 0.05, top + 0.1, 1.1 - i * 0.1, 0.95, 0.3);
  }
  stone +=
    'M-2.6 -11.6C-3.3 -12.2 -3.4 -13.3 -2.9 -14C-2.4 -13.6 -1.8 -13.5 -1.2 -13.5' +
    'L1.2 -13.5C1.8 -13.5 2.4 -13.6 2.9 -14C3.4 -13.3 3.3 -12.2 2.6 -11.6Z';
  const kalasam = 'M-0.3 0C-0.55 -0.6 -0.1 -0.7 0 -1.5C0.1 -0.7 0.55 -0.6 0.3 0Z';
  pen.fill(p.sky[0], put(stone));
  pen.fill(p.sun, put(lamps));
  pen.fill(p.gold, put([-1.6, -0.8, 0, 0.8, 1.6].map((dx) => move(kalasam, { x: dx, y: -13.5 })).join('')));
}

// Two wings of classrooms, a taller middle with a clock, and on the roof a water
// tank and a dish that listens to the satellite.
function college(pen, p, x, random) {
  const put = (d) => move(d, { x, y: ground(x) + 1.2, turn: 5 });
  const stone =
    rect(-13, -6.6, 28, 17) +
    rect(-13.5, -7.2, 29, 0.8) +
    rect(-3.4, -9.8, 6.8, 9) +
    rect(-3.9, -10.4, 7.8, 0.8) +
    roundRect(5.6, -9.6, 2.6, 2.6, [0.9, 0.9, 0.2, 0.2]) +
    rect(-1.9, -11.6, 0.6, 1.4) +
    'M0.8 -13.6C0.8 -11.2 -2 -10 -3.8 -11.6Z' +
    'M-1.9 -12.2L-2.9 -14L-2.5 -14.2L-1.5 -12.4Z';
  let lamps = oval(0, -8, 1.1) + [-1.9, -0.45, 1].map((left) => rect(left, -5.6, 0.9, 3.6)).join('');
  for (const left of [-11.8, -9.6, -7.4, -5.2, 4.2, 6.4, 8.6]) {
    for (const top of [-5.7, -3.7, -1.7]) if (random() < 0.55) lamps += rect(left, top, 1.3, 1);
  }
  pen.fill(p.sky[0], put(stone));
  pen.fill(p.sun, put(lamps));
  pen.line(p.sky[0], 0.35, put('M0 -8.7L0 -8L0.5 -7.7'));
}

// ---- The rocket, drawn upright around its middle ----

// Half the width of the body at a height: a fat cigar with a narrow tail.
function girth(y) {
  const cubic = (a, b, c, d, t) => {
    const u = 1 - t;
    return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
  };
  const [xs, ys] = y < 0 ? [[0, 5.4, 9, 9], [-23, -19, -10, 0]] : [[9, 9, 7.8, 5.8], [0, 6, 11, 15]];
  let low = 0;
  let high = 1;
  for (let i = 0; i < 22; i += 1) {
    const t = (low + high) / 2;
    if (cubic(...ys, t) < y) low = t;
    else high = t;
  }
  return cubic(...xs, low);
}

// Level lines bow a little, like hoops round a barrel.
const bow = (y) => girth(y) * 0.18;

// The body between two heights.
function hull(top, bottom) {
  const right = [];
  for (let i = 0; i <= 5; i += 1) {
    const y = top + ((bottom - top) * i) / 5;
    right.push([girth(y), y]);
  }
  const left = right.map(([x, y]) => [-x, y]).reverse();
  return (
    `${curve(right)}Q0 ${bottom + bow(bottom) * 2} ${-girth(bottom)} ${bottom}` +
    `${curve(left).replace('M', 'L')}Q0 ${top + bow(top) * 2} ${girth(top)} ${top}Z`
  );
}

// A point on the body at a height, turned round its axis. 0 faces us.
const around = (y, turn) => {
  const s = Math.sin((turn * Math.PI) / 180);
  return [girth(y) * s, y + bow(y) * (1 - s * s)];
};

const FIN = 'M7.8 2.4C11.6 4.6 14.2 9 13.6 17C11.8 14.4 9.2 13.2 3.6 12.8Z';
const FINS = FIN + move(FIN, { flip: true });
const NOZZLE = 'M-4 14L4 14L5 19C3 20 -3 20 -5 19Z';

// The girl at the window: two plaits with ribbons, a pottu, gold earrings. (0, 0)
// is the middle of the glass. Her suit ends in a circle of 5, just inside it.
function pilot(pen, p, put) {
  pen.fill(p.deep, put(oval(0, -1, 3.05, 2.9)));
  pen.fill(p.pop, put(`${arc(0, 0, 5, 24, 156)}C-3.6 2.5 -2 2.3 0 2.3C2 2.3 3.6 2.5 ${spot(0, 0, 5, 24).join(' ')}Z`));
  // The plaits fall in front of her shoulders.
  pen.beads(p.deep, 1.15, 0.8, put('M-2.7 0.6C-3.3 1.4 -3.3 2.3 -2.8 3.2M2.7 0.6C3.3 1.4 3.3 2.3 2.8 3.2'));
  pen.fill(p.pop2, put(oval(-2.65, 3.5, 0.75, 0.5) + oval(2.65, 3.5, 0.75, 0.5)));
  pen.fill(p.umber, put('M-0.95 1.6L0.95 1.6L0.95 2.5C0.6 3.3 -0.6 3.3 -0.95 2.5Z'));
  pen.fill(p.brown, put(oval(0, 0, 2.5, 2.55) + oval(-2.5, 0.1, 0.55, 0.7) + oval(2.5, 0.1, 0.55, 0.7)));
  const hair =
    'M0.2 -2.5C-0.7 -1.9 -1.9 -1.4 -2.5 -0.2C-3.3 -1.2 -2.8 -3.7 0 -3.8' +
    'C2.8 -3.7 3.3 -1.2 2.5 -0.2C2.1 -1.4 1.2 -2 0.2 -2.5Z';
  pen.fill(p.deep, put(hair + oval(-0.95, 0.15, 0.34, 0.4) + oval(0.95, 0.15, 0.34, 0.4)));
  pen.line(p.deep, 0.36, put('M-0.75 1.15Q0 1.85 0.75 1.15'));
  pen.fill(p.kumkum, put(oval(0, -0.85, 0.3)));
  pen.fill(p.gold, put(oval(-2.65, 1.05, 0.36) + oval(2.65, 1.05, 0.36)));
}

function rocket(pen, p) {
  const put = (d) => move(d, ROCKET);
  pen.fill(p.pop, put(FINS));
  pen.fill(p.deep, put(FIN), 0.28);
  pen.fill(p.deep, put(NOZZLE));
  pen.fill(p.light, put(hull(-12.4, 15)));
  pen.fill(p.pop, put(hull(-23, -12)));

  // Dressed like every new vehicle here: jasmine and marigolds round the neck.
  const flowers = (y, size, from) => {
    let d = '';
    for (let turn = from; turn <= 85; turn += 14) d += oval(...around(y, turn), size);
    return put(d);
  };
  pen.fill(p.light, flowers(-12.5, 0.75, -77));
  pen.fill(p.gold, flowers(-11.5, 0.95, -84));

  // A temple border runs round the tail, as on a silk sari.
  let border = hull(9.4, 10);
  for (let turn = -78; turn <= 78; turn += 13) {
    border += poly([around(9, turn - 5), around(7, turn), around(9, turn + 5)]);
  }
  pen.fill(p.strong, put(border));
  pen.fill(p.gold, put(hull(10.7, 12.2)));

  // Shadow down one side, a gleam down the other.
  const edge = [];
  for (let y = -23; y <= 15; y += 38 / 9) edge.push([girth(y), y]);
  const inner = edge.map(([x, y]) => [x * 0.5, y + (y > 10 ? 0.9 : 0)]).reverse();
  pen.fill(p.deep, put(`${curve(edge)}${curve(inner).replace('M', 'L')}Z`), 0.17);
  pen.line(p.light, 0.9, put('M-2.2 -18.4C-3.3 -17.3 -4 -16.3 -4.6 -15.2'), 0.75);

  // The window.
  const glass = (r) => put(oval(0, -1.2, r));
  pen.fill(p.strong, glass(6.9));
  pen.beads(p.light, 0.6, 3.31, glass(6.32));
  pen.fill(p.deep, glass(5.75));
  pen.fill(p.light, glass(5.3));
  pen.fill(p.sun, glass(5.3), 0.6);
  pilot(pen, p, (d) => put(move(d, { y: -1.2, turn: -26, size: 1.06 })));
  pen.line(p.light, 0.5, put(arc(0, -1.2, 4.6, 178, 226)), 0.95);

  // The middle fin, seen edge on.
  pen.fill(p.pop, put('M0 7.4C1.7 9.6 2 12.6 1.7 17.6L-1.7 17.6C-2 12.6 -1.7 9.6 0 7.4Z'));
  pen.fill(p.deep, put('M0 7.4C1.7 9.6 2 12.6 1.7 17.6L0 17.6Z'), 0.28);
}

// ---- Flame and smoke ----
const PLUME = [
  [45.8, 53.2, 2.6],
  [40.8, 58.2, 3.6],
  [35.6, 63, 4.8],
  [30.4, 68.4, 5.8],
  [26, 75, 6.4],
];
const BACK_SMOKE = [[-8, 55, 8], [3, 57, 7], [12, 61, 6], [20, 63.5, 5.4]];
const SMOKE = [[-9, 64, 9.5], [2, 66.5, 7.5], [11, 69, 6.6], [19, 71, 6], [26, 73.4, 6], [32.6, 75.4, 5.2]];
const CURL = 'M-7 1.6C-7.6 -3.4 -3.6 -7 0.4 -6.2C4 -5.4 4.4 -0.6 1.2 0C-1.2 0.4 -2.4 -2.2 -0.4 -3.2';
const CURLS = [[2.6, 65.4, 0.75], [11.4, 68.6, 0.62], [19.2, 68.3, 0.36], [26.6, 72.4, 0.52]];

function flame(pen, p) {
  // A gap in the colour of the sky keeps rocket and flame clear of the planet.
  pen.line(p.sky[1], 2.8, move(hull(-23, 15) + FINS + NOZZLE, ROCKET) + ribbon(PLUME));
  pen.fill(p.gold, ribbon(PLUME));
  pen.fill(p.sun, ribbon(PLUME, 0.68));
  pen.fill(p.light, ribbon(PLUME, 0.34));
}

function smoke(pen, p) {
  pen.fill(p.light, puffs(SMOKE) + rect(-12, 66, 24, 46) + rect(-12, 73, 44, 39) + rect(-12, 78, 49, 34));
  pen.line(p.mid, 0.5, CURLS.map(([x, y, size]) => move(CURL, { x, y, size })).join(''));
}

// ---- In front: a small round moon ----
function crater(pen, p, x, y, r) {
  const put = (d) => move(d, { x, y, turn: slope(x) });
  pen.fill(p.mid, put(oval(0, r * 0.05, r * 1.1, r * 0.39)));
  pen.fill(p.deep, put(oval(0, 0, r, r * 0.29)));
  pen.fill(p.strong, put(oval(r * 0.1, r * 0.09, r * 0.78, r * 0.18)));
}

// A kolam to welcome everyone: a line that loops round every dot of a diamond,
// seen flat on the ground.
const SIDES = [[1, 0], [0, 1], [-1, 0], [0, -1]];
function kolam(pen, p, x, y) {
  const inside = (i, j) => Math.abs(i) + Math.abs(j) <= 2;
  const put = (i, j) => `${i * 4.6} ${j * 1.66}`;
  let line = '';
  let dots = '';
  for (let i = -2; i <= 2; i += 1) {
    for (let j = -2; j <= 2; j += 1) {
      if (!inside(i, j)) continue;
      dots += oval(i * 4.6, j * 1.66, 0.55, 0.3);
      // From one side of the dot to the next: straight across to a neighbour,
      // round the bend where there is none.
      SIDES.forEach(([ax, ay], side) => {
        const [bx, by] = SIDES[(side + 1) % 4];
        const [px, py] = inside(i + ax, j + ay) ? [bx - ax, by - ay] : [bx * 1.1, by * 1.1];
        const [qx, qy] = inside(i + bx, j + by) ? [bx - ax, by - ay] : [-ax * 1.1, -ay * 1.1];
        line +=
          `M${put(i + ax / 2, j + ay / 2)}C${put(i + ax / 2 + px / 4, j + ay / 2 + py / 4)} ` +
          `${put(i + bx / 2 - qx / 4, j + by / 2 - qy / 4)} ${put(i + bx / 2, j + by / 2)}`;
      });
    }
  }
  const place = (d) => move(d, { x, y, turn: slope(x) });
  pen.line(p.light, 0.45, place(line));
  pen.fill(p.gold, place(dots));
}

function moonGround(pen, p) {
  const { x, y, r } = GROUND;
  pen.dot(p.mid, x, y, r);
  pen.dot(p.strong, x, y, r - 1.4);
  // Newsprint dots, two degrees apart, thicken into the dark foreground.
  [0.7, 1.15, 1.6, 2.05, 2.5].forEach((size, row) => {
    const radius = r - 4 - row * 2;
    const gap = Math.round(((radius * Math.PI) / 90) * 1000) / 1000;
    pen.beads(p.deep, size, gap, arc(x, y, radius, -150 + (row % 2), -30));
  });
  pen.dot(p.deep, x, y, r - 12);
  crater(pen, p, 50.4, 92.4, 8);
  crater(pen, p, 94.5, 88, 8);
  kolam(pen, p, 72.5, 89.4);
}

function robot(pen, p, x, beaming) {
  const put = (d) => move(d, { x, y: ground(x) + 3.6, size: 0.82 });
  pen.fill(p.deep, put(oval(0, 0.2, 7.5, 1.1)), 0.35);
  pen.line(p.deep, 1.7, put('M-2.3 -5L-2.3 -1.4M2.3 -5L2.3 -1.4'));
  // Arms: one on the hip, one waving.
  pen.line(p.light, 1.7, put('M-4.6 -11.4L-7.8 -8.6L-5 -6.4M4.6 -11.4L8.4 -13.6L9.4 -18.6'));
  pen.line(p.light, 1.1, put(arc(9.8, -21, 1.8, -20, 210)));
  pen.fill(p.mid, put(oval(-7.8, -8.6, 1.15) + oval(8.4, -13.6, 1.15)));
  pen.fill(
    p.light,
    put(roundRect(-4.5, -2, 3.8, 2.2, [1.4, 1.2, 0.3, 0.3]) + roundRect(0.7, -2, 3.8, 2.2, [1.2, 1.4, 0.3, 0.3])),
  );
  pen.fill(p.pop2, put(roundRect(-4.8, -13, 9.6, 8.8, 2.4)));
  // A college identity card on a ribbon.
  pen.line(p.strong, 0.5, put('M-2.8 -12.8L0 -9.4L2.8 -12.8'));
  pen.fill(p.light, put(roundRect(-1.8, -9.6, 3.6, 4.4, 0.5)));
  pen.fill(p.strong, put(roundRect(-0.8, -8.9, 1.6, 1.5, 0.4)));
  pen.line(p.deep, 0.35, put('M-1 -6.7L1 -6.7M-1 -5.9L0.4 -5.9'));
  // The head.
  pen.line(p.light, 0.5, put('M0 -22L0 -24.6'));
  pen.fill(p.pop2, put(oval(0, -25.3, 1.2) + roundRect(-7, -19.8, 14, 3, 1.2)));
  pen.fill(p.deep, put(rect(-1, -14.4, 2, 1.6)));
  pen.fill(p.light, put(roundRect(-6, -22.6, 12, 8.6, 3)));
  pen.fill(p.deep, put(roundRect(-4.7, -21.2, 9.4, 5.8, 2)));
  if (beaming) pen.line(p.light, 0.6, put(arc(-2.1, -18.2, 1, 190, 350) + arc(2.1, -18.2, 1, 190, 350)));
  else pen.fill(p.light, put(oval(-2, -18.8, 0.95, 1.1) + oval(2, -18.8, 0.95, 1.1)));
  pen.line(p.light, 0.5, put('M-0.9 -17.2Q0 -16.3 0.9 -17.2'));
}

// The rover looks down at the students who drive it.
function rover(pen, p, x) {
  const put = (d) => move(d, { x, y: ground(x) + 2.4, size: 0.72 });
  const wheels = (r) => put(oval(-6.6, -2.4, r) + oval(0, -2.4, r) + oval(6.6, -2.4, r));
  pen.fill(p.deep, put(oval(0.6, 0.2, 11, 1.2)), 0.35);
  pen.line(p.deep, 0.9, put('M6.4 -2.4L3.4 -5.6L0 -2.4M3.4 -5.6L-6.4 -2.4'));
  // The solar panel, tipped to the light.
  pen.line(p.light, 0.8, put('M4.6 -9L4.6 -11.5'));
  pen.fill(p.mid, put('M-1.2 -14.6L10.6 -11.8L9.6 -8.9L-2.2 -11.7Z'));
  pen.line(p.sky[0], 0.4, put('M1.75 -13.9L0.75 -11M4.7 -13.2L3.7 -10.3M7.65 -12.5L6.65 -9.6M-1.7 -13.15L10.1 -10.35'));
  // A box in gold foil, and two big lenses on a neck.
  pen.fill(p.gold, put(roundRect(-7.6, -9.4, 15.2, 4.6, 1.2)));
  pen.line(p.deep, 0.4, put('M-3.8 -8.6L-3.8 -5.6M0 -8.6L0 -5.6M3.8 -8.6L3.8 -5.6'), 0.45);
  pen.line(p.light, 1.1, put('M-5.2 -9.4L-5.2 -13'));
  const head = (d) => put(move(d, { x: -5.4, y: -14.4, turn: -20 }));
  pen.fill(p.light, head(roundRect(-3.9, -2.2, 7.8, 4.4, 1.6)));
  pen.fill(p.deep, head(oval(-1.75, 0, 1.45) + oval(1.75, 0, 1.45)));
  pen.fill(p.light, head(oval(-2.2, 0.35, 0.6) + oval(1.3, 0.35, 0.6)));
  pen.fill(p.deep, wheels(2.6));
  pen.fill(p.mid, wheels(1.1));
}

// ---- The students ----
function backpack(pen, p, { x, y, size }, color, pocket) {
  const put = (d) => move(d, { x, y, size });
  pen.line(color, 1.3 * size, put('M-4.3 8C-5 10 -4.8 12 -4.2 14M4.3 8C5 10 4.8 12 4.2 14'));
  pen.line(color, 0.7 * size, put('M-1.1 11C-1.1 8.8 1.1 8.8 1.1 11'));
  pen.fill(color, put(roundRect(-5, 10.4, 10, 28, [3.4, 3.4, 0, 0])));
  pen.fill(pocket, put(roundRect(-3.7, 18.2, 7.4, 10, 1.2)));
  pen.line(p.light, 0.45, put('M-3.6 15.4Q0 16.6 3.6 15.4'));
}

// The driver holds the controller up beside her head, thumbs on the sticks. Her
// left forearm comes out from behind her. (0, 0) is the middle of the controller.
function controller(pen, p) {
  const put = (d) => move(d, { x: 42.2, y: 73.2, size: DRIVER.size });
  const both = (d) => put(d + move(d, { flip: true }));
  pen.line(p.brown, 1.8, put('M-6.4 12L-4.3 2.4M1 13.4L4.8 14.4L4.4 2.4'));
  pen.line(p.mid, 3.1, put('M-4.4 11.8L2 13.7'));
  pen.line(p.gold, 0.5, put('M3.6 5.6L5.6 5.5M3.65 6.7L5.65 6.6'));
  // Fingers fold round the back, so only their knuckles show at the edges.
  const knuckles = [-1.9, -0.8, 0.3].map((y) => roundRect(3, y - 0.6, 2.5, 1.2, 0.55)).join('');
  pen.fill(p.brown, both(knuckles + rect(3, -1.9, 1.9, 3)));
  pen.line(p.umber, 0.35, both('M4.5 -1.35L5.1 -1.35M4.5 -0.25L5.1 -0.25'));
  pen.line(p.light, 0.5, put('M0.6 -2.4L2.2 -8.2'));
  pen.fill(p.light, put(roundRect(-4.3, -2.7, 8.6, 5, 1.6)));
  pen.fill(p.deep, both(oval(2.1, -0.5, 1.3)) + put(rect(-0.6, -1.8, 1.2, 1.2)));
  // The heel of each hand and the thumb, on top.
  pen.fill(p.brown, both('M3.65 4C3.5 3 2.7 2.5 3 1.5C3.3 0.7 5 0.5 5.4 1.1C5.9 2 5.4 3 5.35 4Z'));
  pen.line(p.brown, 1.05, both('M4.3 1.6L2.4 -0.3'));
  // The signal.
  pen.fill(p.pop, put(oval(2.3, -8.6, 0.7)));
  pen.line(p.sun, 0.5, put(arc(2.3, -8.6, 1.9, -50, 30) + arc(2.3, -8.6, 3.4, -50, 30)));
}

function students(pen, p) {
  const left = { x: 7, y: 76.4, size: 0.95 };
  const middle = { x: 19.8, y: 75.2, size: 0.95 };
  fromBehind(pen, p, { ...left, hair: 'short', top: p.strong, skin: p.umber });
  backpack(pen, p, left, p.mid, p.strong);
  controller(pen, p);
  fromBehind(pen, p, { ...DRIVER, hair: 'plait', flowers: true, top: p.mid });
  fromBehind(pen, p, { ...middle, hair: 'cap', top: p.pop2, cap: p.pop2 });
  backpack(pen, p, middle, p.deep, p.mid);
}

export default function space(pen, random, p) {
  pen.on(0);
  glow(pen, p.sky.slice(0, 2), 49, 41, [59]);
  pen.dot(p.sky[2], 49, 41, 45, 0.4);
  pen.dot(p.sky[2], 49, 41, 34);
  stars(pen, p, random);

  pen.on(1);
  pen.line(p.light, 0.35, move(oval(0, 0, ...PATH), PLANET), 0.4);
  ringedPlanet(pen, p);
  smallMoon(pen, p, random() < 0.5);
  satellite(pen, p);
  comet(pen, p);
  gopuram(pen, p, 64);
  college(pen, p, 92, random);
  pen.fill(p.mid, puffs(BACK_SMOKE) + rect(-12, 60, 36, 52));

  pen.on(2);
  flame(pen, p);
  smoke(pen, p);
  rocket(pen, p);

  pen.on(3);
  moonGround(pen, p);
  rover(pen, p, 55.2);
  robot(pen, p, 74, random() < 0.5);
  students(pen, p);
}
