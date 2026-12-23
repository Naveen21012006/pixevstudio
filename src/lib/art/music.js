import {
  arc,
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
  spot,
  star,
  wedge,
} from './kit.js';
import { filming, fromBehind, raisedArm } from './people.js';

// An unplugged night in the open air: one big chrome microphone in front of a
// glowing record, a guitarist and a mridangam player beside it, and the crowd in
// front with hands and phones in the air.

// ---- Arms, hands and smiles ----

// The straight part between two joints. A joint is [x, y, width].
function bar([x0, y0, w0], [x1, y1, w1]) {
  const long = Math.hypot(x1 - x0, y1 - y0) * 2;
  const nx = (y0 - y1) / long;
  const ny = (x1 - x0) / long;
  return poly([
    [x0 - nx * w0, y0 - ny * w0],
    [x1 - nx * w1, y1 - ny * w1],
    [x1 + nx * w1, y1 + ny * w1],
    [x0 + nx * w0, y0 + ny * w0],
  ]);
}

// Arms and legs: round at every joint.
const limb = (...joints) =>
  joints
    .map((joint, i) => oval(joint[0], joint[1], joint[2] / 2) + (i ? bar(joints[i - 1], joint) : ''))
    .join('');

// A sleeve is round at the shoulder and cut straight at the hem. band is the
// width of the border along that hem.
function sleeve(pen, color, trim, from, to, band = 0.6) {
  pen.fill(color, oval(from[0], from[1], from[2] / 2) + bar(from, to));
  const t = band / Math.hypot(to[0] - from[0], to[1] - from[1]);
  const mix = (i) => to[i] + (from[i] - to[i]) * t;
  pen.fill(trim, bar([mix(0), mix(1), to[2]], to));
}

// An open hand from the wrist at 0,0, pointing right: palm, thumb, four fingers,
// and the fine lines between the fingers.
const finger = (x, y, turn, long, wide) =>
  move(roundRect(0, -wide / 2, long, wide, wide / 2), { x, y, turn });
const HAND =
  roundRect(-0.6, -1.22, 3.2, 2.44, [1, 0.5, 0.7, 1]) +
  finger(0.2, -0.5, -42, 2.7, 0.9) +
  finger(1.6, -0.98, -8, 2.35, 0.76) +
  finger(1.6, -0.34, -2.5, 2.85, 0.76) +
  finger(1.6, 0.32, 3, 2.7, 0.76) +
  finger(1.5, 0.92, 10, 2.15, 0.72);
const KNUCKLES = 'M2.3 -0.7L3.9 -0.88M2.3 -0.01L4.2 0.02M2.3 0.64L3.8 0.84';

function hand(pen, p, place) {
  pen.fill(p.brown, move(HAND, place));
  pen.line(p.umber, 0.22, move(KNUCKLES, place));
}

// Warm cheeks, closed happy eyes, brows, a small nose and a mouth. left and right
// are the middle of each eye, wide is half its width.
function smile(pen, p, head, { left, right, wide, mouth = '' }) {
  const nose = (left + right) / 2;
  pen.fill(p.kumkum, head(oval(left - 0.6, 1.9, 0.8, 0.6) + oval(right + 0.45, 1.85, 0.7, 0.6)), 0.2);
  let eyes = '';
  let brows = '';
  [left, right].forEach((x) => {
    eyes += `M${x - wide} 0.6Q${x} -0.5 ${x + wide} 0.6`;
    brows += `M${x - wide - 0.1} -1.1Q${x} -1.8 ${x + wide + 0.1} -1.2`;
  });
  pen.line(p.umber, 0.35, head(`M${nose + 0.1} 0.7Q${nose + 0.7} 1.5 ${nose} 1.7`));
  pen.line(p.deep, 0.42, head(eyes + mouth));
  pen.line(p.deep, 0.35, head(brows));
}

// ---- Backdrop: light beams and the record ----

// A lamp is [x, y, the x on the floor it shines at].
function beams(pen, p, lamps) {
  const beam = ([x, y, aim]) =>
    poly([
      [x - 1.2, y],
      [x + 1.2, y],
      [aim + 9, 92],
      [aim - 9, 92],
    ]);
  const everySecond = (first) => lamps.filter((_, i) => i % 2 === first).map(beam).join('');
  pen.fill(p.sun, everySecond(0), 0.2);
  pen.fill(p.sun, everySecond(1), 0.13);
}

function record(pen, p, x, y, r) {
  const ring = (radius) => arc(x, y, radius, 0, 360);
  pen.dot(p.sun, x, y, r + 3.6);
  pen.dot(p.deep, x, y, r);
  // The shine across the grooves, once on each side.
  [196, 16].forEach((turn) => {
    pen.fill(p.strong, wedge(x, y, 0, r - 1.1, turn, turn + 34), 0.5);
    pen.fill(p.mid, wedge(x, y, 0, r - 1.1, turn + 10, turn + 20), 0.5);
  });
  pen.line(p.deep, 0.5, [20.5, 19.4, 17.6, 16.5].map(ring).join(''));
  pen.line(p.strong, 0.35, ring(21.4) + ring(18.5));
  // The label.
  pen.dot(p.strong, x, y, 15.2);
  pen.line(p.sun, 0.4, ring(14.1), 0.8);
}

// ---- Behind: the rig and the speakers ----
function truss(pen, p, lamps) {
  const top = 3;
  const bottom = 8.4;
  let bars = rect(-12, top, 124, 0.9) + rect(-12, bottom, 124, 0.9);
  let braces = '';
  for (let x = -14; x < 114; x += 7) {
    braces += `M${x} ${bottom + 0.4}L${x + 3.5} ${top + 0.4}L${x + 7} ${bottom + 0.4}`;
  }
  // The two towers that hold it up.
  [1.2, 93.4].forEach((x) => {
    bars += rect(x, bottom, 0.9, 80) + rect(x + 4.5, bottom, 0.9, 80);
    for (let y = bottom; y < 80; y += 7) {
      braces += `M${x + 0.4} ${y}L${x + 5} ${y + 3.5}L${x + 0.4} ${y + 7}`;
    }
  });
  pen.fill(p.deep, bars);
  pen.line(p.deep, 0.6, braces);

  // Lamps in matching pairs, with coloured glass.
  let cans = '';
  let halo = '';
  const glass = ['', '', ''];
  lamps.forEach(([x, y, aim], i) => {
    const at = { x, y: y - 1.4, turn: (Math.atan2(92 - y, aim - x) * 180) / Math.PI - 90 };
    cans += rect(x - 0.4, bottom, 0.8, 3);
    cans += move(roundRect(-2, -3.6, 4, 4.6, [1.4, 1.4, 0.4, 0.4]) + rect(-2.5, 0.6, 5, 1.1), at);
    halo += move(oval(0, 2, 3.8), at);
    glass[Math.min(i, lamps.length - 1 - i)] += move(roundRect(-2.1, 1.5, 4.2, 1.4, 0.7), at);
  });
  pen.fill(p.sun, halo, 0.35);
  pen.fill(p.deep, cans);
  [p.pop, p.pop2, p.light].forEach((color, i) => pen.fill(color, glass[i]));
}

function speakers(pen, p) {
  let boxes = '';
  let faces = '';
  let cones = '';
  let caps = '';
  [-2, 102].forEach((x) => {
    const left = x < 0 ? x - 13 : x - 9;
    [
      [46, 13.4],
      [60, 17.6],
    ].forEach(([y, h]) => {
      const r = h * 0.33;
      boxes += roundRect(left, y, 22, h, 0.9);
      faces += roundRect(left + 1.1, y + 1.1, 19.8, h - 2.2, 0.6);
      cones += oval(x, y + h * 0.56, r) + oval(x - 5.6, y + 2.9, 1) + oval(x + 5.6, y + 2.9, 1);
      caps += oval(x, y + h * 0.56, r * 0.36);
    });
  });
  pen.fill(p.deep, boxes);
  pen.fill(p.strong, faces);
  pen.fill(p.deep, cones);
  pen.fill(p.mid, caps);
}

// ---- Behind: the guitarist ----

// The guitar lies along x, with the sound hole at 0,0 and the neck to the right.
const NUT = 14.8;
const BODY =
  'M-11 0C-11 -3.6 -9 -6 -6 -6C-3.4 -6 -2.6 -4.1 -0.6 -4C1 -3.9 1.4 -4.6 2.9 -4.6C4.8 -4.6 5.6 -3 5.6 0C5.6 3 4.8 4.6 2.9 4.6C1.4 4.6 1 3.9 -0.6 4C-2.6 4.1 -3.4 6 -6 6C-9 6 -11 3.6 -11 0Z';
const TOP_WOOD =
  'M-10.1 0C-10.1 -3.1 -8.4 -5.1 -6 -5.1C-3.8 -5.1 -2.8 -3.2 -0.6 -3.1C1.2 -3 1.6 -3.7 2.9 -3.7C4.2 -3.7 4.7 -2.4 4.7 0C4.7 2.4 4.2 3.7 2.9 3.7C1.6 3.7 1.2 3 -0.6 3.1C-2.8 3.2 -3.8 5.1 -6 5.1C-8.4 5.1 -10.1 3.1 -10.1 0Z';

function guitar(pen, p, put) {
  pen.fill(p.umber, put(BODY));
  pen.fill(p.gold, put(TOP_WOOD));
  // The sound hole with its ring, and the bridge.
  pen.fill(p.umber, put(oval(0, 0, 2.75)));
  pen.fill(p.light, put(oval(0, 0, 2.4)));
  pen.fill(p.deep, put(oval(0, 0, 1.95)));
  pen.fill(p.umber, put(roundRect(-6.7, -2.1, 1.4, 4.2, 0.5)));

  // The neck and the head.
  pen.fill(p.umber, put(poly([[2.3, -1.25], [NUT, -1.05], [NUT, 1.05], [2.3, 1.25]])));
  pen.fill(
    p.brown,
    put(`M${NUT} -1.05L${NUT + 0.9} -1.75L${NUT + 4.5} -2C${NUT + 5.3} -1 ${NUT + 5.3} 1 ${NUT + 4.5} 2L${NUT + 0.9} 1.75L${NUT} 1.05Z`),
  );

  // Seven frets, closer together towards the body.
  let frets = '';
  let u = NUT - 1.7;
  let gap = 1.6;
  for (let i = 0; i < 7; i += 1) {
    const reach = 0.93 + ((NUT - u) / (NUT - 2.3)) * 0.2;
    frets += `M${u} ${-reach}L${u} ${reach}`;
    u -= gap;
    gap *= 0.93;
  }
  pen.line(p.gold, 0.3, put(frets));

  // Six strings from the bridge over the nut to six pegs, the outer strings to the
  // nearest pegs: dark over the pale wood, light over the hole and the neck.
  let dark = '';
  let light = '';
  let pegs = rect(NUT - 0.2, -1.05, 0.42, 2.1);
  for (let i = 0; i < 6; i += 1) {
    const v = (i - 2.5) / 2.5;
    const way = Math.sign(v);
    const post = NUT + 1.2 + (v < 0 ? i : 5 - i) * 1.3;
    dark += `M-6 ${v * 1.3}L-1.6 ${v * 1.15}`;
    light += `M-1.6 ${v * 1.15}L${NUT} ${v * 0.78}L${post} ${way * 1.05}`;
    pegs += oval(post, way * 1.05, 0.27);
    pegs += rect(post - 0.16, way * 2.15 - 0.45, 0.32, 0.9) + oval(post, way * 2.75, 0.5, 0.42);
  }
  pen.fill(p.light, put(pegs));
  pen.line(p.umber, 0.16, put(dark));
  pen.line(p.light, 0.16, put(light));
}

const SHOE = 'M-1.7 -1.6L1.4 -1.6C1.5 -0.6 2 -0.1 3 0.1C4.4 0.4 4.9 1 4.9 2L-1.9 2C-2.2 0.8 -2.1 -0.6 -1.7 -1.6Z';
const SOLE = 'M-1.8 1.9L4.8 1.9';
const LACES = 'M1.2 -0.7L2.1 -1.1M1.8 0L2.6 -0.4';

// The small print on her kurta: rows of [y, the first x, how many].
const PRINT = [
  [67.6, 25.7, 1],
  [69.5, 24.5, 2],
  [71.4, 20.9, 4],
  [73.3, 19.7, 4],
]
  .flatMap(([y, x, count]) => Array.from({ length: count }, (_, i) => star(x + i * 2.4, y, 0.42, 4, 0.72)))
  .join('');

function guitarist(pen, p, cloth) {
  // On a stool, one foot on the floor and the other up on the bar.
  pen.line(p.umber, 1.1, 'M15.6 72L13.2 82.4M25.6 72L27.8 83.2M13.8 81.8L27.4 81.8');
  pen.fill(p.light, limb([15.4, 74, 4.2], [15.4, 81, 2.8]) + limb([24.8, 74, 4.4], [23.6, 78.2, 2.6]));
  const shoes = (d) => move(d, { x: 15.5, y: 81.4, flip: true }) + move(d, { x: 23.7, y: 79.3 });
  pen.fill(p.strong, shoes(SHOE));
  pen.line(p.light, 0.65, shoes(SOLE));
  pen.line(p.light, 0.35, shoes(LACES));

  // Neck.
  pen.fill(p.brown, 'M20.6 50L23.3 50L23.7 55L21.6 59.4L19 55.4L20.6 54.4Z');
  pen.fill(p.umber, 'M20.6 51.8Q22.2 53.8 23.4 51.6L23.5 52.5Q22.1 54.4 20.6 52.8Z', 0.7);

  // Kurta, falling over her lap.
  pen.fill(
    cloth,
    'M19.4 55.2L21.5 58.6L23.6 55C24.4 55.4 25.2 55.5 26.2 55.8C27.8 56.4 28.6 57.6 28.2 59.6L27 67.4C27.6 69.6 29.7 71 30 73.2L28.9 76.6Q20.5 78.4 12.4 76.6L11.8 73.2C12.2 71 14.6 69.4 15.4 67L14.2 59.8C13.9 57.8 14.6 56.6 16.4 56C17.4 55.7 18.4 55.6 19.4 55.2Z',
  );
  pen.fill(p.light, 'M12 74.4Q20.5 76.2 29.6 74.4L29.2 75.7Q20.5 77.5 12.2 75.7Z');
  pen.line(p.light, 0.45, 'M19 55.7L21.5 59.7L24 55.5');
  pen.fill(p.light, PRINT);

  // Her left arm: the sleeve ends at the elbow, the forearm goes up to the neck.
  sleeve(pen, cloth, p.light, [26.2, 57.8, 3.6], [30.7, 65.3, 3.5]);
  pen.fill(p.brown, limb([31.6, 66.4, 2.3], [31.2, 60, 2.1]));

  const put = (d) => move(d, { x: 19.2, y: 64.8, turn: -36 });
  guitar(pen, p, put);

  // Four fingers lie across the strings, the thumb shows above the neck.
  pen.fill(p.brown, put(finger(12, 0, -84, 1.9, 0.9)));
  pen.fill(p.umber, put(poly([[10.3, -0.6], [14.9, -0.7], [14.9, 1.4], [10.3, 1.4]])));
  const fingers = [10.75, 11.9, 13.05, 14.2].map((u, i) => finger(u, 2, -86 - i * 2, 2.9, 0.96));
  pen.fill(p.brown, put(roundRect(10.2, 1.1, 4.7, 2.9, 1.2) + fingers.join('')));

  // Her right arm comes over the top of the guitar.
  pen.fill(p.brown, limb([11.6, 60.8, 2.4], [9.4, 62.6, 2.3], [15.7, 64.6, 2]));
  sleeve(pen, cloth, p.light, [15.8, 57.8, 3.6], [10.7, 61.4, 3.5]);
  hand(pen, p, { x: 15.7, y: 64.6, turn: 32, size: 0.95 });
  // A bangle on each arm.
  pen.line(p.gold, 0.45, 'M13.9 62.9L13.2 65M30.2 62L32.3 62');

  guitaristHead(pen, p, (d) => move(d, { x: 22.4, y: 47.6, turn: 3 }));
}

// Turned a little towards the microphone.
function guitaristHead(pen, p, head) {
  // Jasmine round the bun, and two strings of it over her shoulder.
  let ring = '';
  for (let i = 3; i < 11; i += 1) ring += oval(...spot(-4.4, 1.6, 2.2, i * 30), 0.82);
  pen.fill(p.leaf, move(head(ring), { x: -0.4, y: 0.3 }));
  pen.fill(p.light, head(ring));
  pen.fill(p.deep, head(oval(-4.4, 1.6, 1.7)));
  const strings = 'M-5.2 4.2C-6 6.4 -6.2 8.6 -5.8 11.2M-3.9 4.4C-4.4 6 -4.5 7.4 -4.3 9';
  pen.beads(p.leaf, 1.3, 1.15, move(head(strings), { x: -0.45, y: 0.3 }));
  pen.beads(p.light, 1.35, 1.15, head(strings));

  // Face, hair, ear and jhumka.
  pen.fill(
    p.brown,
    head(
      'M-3.2 -0.6C-3.1 -3 -1.7 -4 0.3 -4C2 -4 3.5 -3 3.6 -0.6C3.7 1 3.3 2.4 2.4 3.4C1.7 4.2 1 4.5 0.4 4.5C-0.4 4.5 -1.4 4 -2.1 3.1C-2.9 2.1 -3.3 0.9 -3.2 -0.6Z',
    ),
  );
  pen.fill(
    p.deep,
    head(
      'M-3.9 1.4C-4.9 -3.1 -3.1 -5.7 0.1 -5.7C3.4 -5.7 4.6 -3.1 3.8 0.5C3.7 -1.2 2.8 -2.7 1.2 -3.4C-0.4 -2.9 -2.2 -2 -2.9 -0.4C-3.1 0.2 -3.2 0.8 -3.2 1.4Z',
    ),
  );
  pen.fill(p.brown, head(oval(-3.3, 0.9, 0.75, 1.05)));
  pen.fill(p.gold, head(`${oval(-3.3, 2.2, 0.42)}M-3.95 3.5Q-3.3 2 -2.65 3.5Z`));
  smile(pen, p, head, { left: -0.85, right: 2.2, wide: 0.72, mouth: 'M-0.5 2.6Q0.8 3.7 2 2.5' });
  pen.fill(p.kumkum, head(oval(0.7, -0.9, 0.34)));
}

// ---- Behind: the mridangam player ----
function mridangam(pen, p) {
  const put = (d) => move(d, { x: 74.4, y: 70.9, turn: 3 });
  // A wooden barrel, darker underneath.
  pen.fill(
    p.umber,
    put('M-8 -3.8C-5 -4.9 -2.4 -5.4 0.6 -5.4C3.4 -5.4 5.6 -4.9 7.2 -4.2C9 -3 9 3 7.2 4.2C5.6 4.9 3.4 5.4 0.6 5.4C-2.4 5.4 -5 4.9 -8 3.8Z'),
  );
  pen.fill(p.deep, put('M-7 1.8C-3 3 4 3 8 1.8L7.2 4.2C5.6 4.9 3.4 5.4 0.6 5.4C-2.4 5.4 -5 4.9 -8 3.8Z'), 0.28);

  // One long strap, laced from ring to ring twelve times.
  const lap = 164 / 12;
  let lace = '';
  for (let i = 0; i < 12; i += 1) {
    const a = -82 + i * lap;
    const right = spot(6.4, 0, 1.5, i % 2 ? a : a + lap, 4.5);
    const left = spot(-6.8, 0, 2, i % 2 ? a + lap : a, 4.2);
    const middle = spot(0, 0, 1.9, a + lap / 2, 5.4);
    lace += curve(i % 2 ? [right, middle, left] : [left, middle, right]);
  }
  pen.line(p.light, 0.35, put(lace));

  // The wooden pegs that tune it.
  let pegs = '';
  for (let angle = -63; angle <= 63; angle += 21) {
    const [x, y] = spot(-2.8, 0, 2, angle, 5.1);
    pegs += roundRect(x - 0.95, y - 0.42, 1.9, 0.84, 0.3);
  }
  pen.fill(p.brown, put(pegs));

  // The stitched leather rings, then the head for his right hand with its black
  // patch.
  const rings = arc(6.9, 0, 1.5, -84, 84, 3.9) + arc(-7.4, 0, 2.3, -84, 84, 3.8);
  pen.fill(p.deep, put(oval(-8, 0, 2.6, 4.2)));
  pen.line(p.deep, 1.3, put(rings));
  pen.beads(p.brown, 0.4, 0.95, put(rings));
  pen.fill(p.light, put(oval(-8.1, 0, 2.05, 3.65)));
  pen.line(p.brown, 0.35, put(oval(-8.1, 0, 1.6, 2.9)));
  pen.fill(p.deep, put(oval(-8.1, 0, 1.15, 2)));
}

// A Bhavani jamakkalam: broad bands framed by narrow ones, the same from both ends,
// with fine white lines between them.
function carpet(pen, p, x0, x1, top, bottom) {
  const field = [
    [p.deep, 1.5],
    [p.pop2, 1.1],
    [p.strong, 4.6],
    [p.pop2, 1.1],
    [p.deep, 1.5],
  ];
  const bands = [...field, [p.pop, 2.2], ...field];
  const cloth = bands.reduce((sum, [, w]) => sum + w, 0);
  const gap = (x1 - x0 - cloth) / (bands.length + 1);
  const paths = new Map();
  let x = x0 + gap;
  bands.forEach(([color, w]) => {
    paths.set(color, (paths.get(color) ?? '') + rect(x, top, w, bottom - top));
    x += w + gap;
  });
  pen.fill(p.light, rect(x0, top + 0.05, x1 - x0, bottom - top - 0.1));
  paths.forEach((d, color) => pen.fill(color, d));
}

function drummer(pen, p, shirt, border) {
  // The carpet runs to the edge of the stage. It starts just below the line where a
  // wide poster is cut off, so no thin strip of it shows there.
  carpet(pen, p, 61.5, 88.34, 80.7, 86);

  // Sitting cross-legged in a white veshti, one foot showing at its border.
  pen.fill(
    p.light,
    `M69.4 71.2L81 71.2C84.4 71.8 87.5 74.2 87.6 77.6L82 80.4L68 80.4L62.4 77.6C62.5 74.2 66 71.8 69.4 71.2Z${limb([65.6, 77.6, 6.4], [77, 79.4, 2.8])}`,
  );
  pen.fill(
    p.brown,
    `M73.6 78.4L73.6 80.8L69.6 80.8C68.8 80.2 68.8 79.4 69.4 79C70.6 78.3 72 78.2 73.6 78.4Z${oval(69.1, 79.4, 0.55)}${oval(68.9, 80.05, 0.5)}${oval(69.2, 80.45, 0.4)}`,
  );
  pen.fill(p.light, limb([84.4, 77.6, 6.4], [74.4, 79.4, 2.8]));
  pen.line(p.deep, 0.35, 'M64.4 79.2Q66.4 77.8 68.8 77.4M85.6 79.2Q83.6 77.8 81.2 77.4', 0.35);
  pen.line(border, 0.6, 'M74 78.2L74.2 80.5');
  pen.line(p.gold, 0.35, 'M74.9 78.1L75.1 80.6');

  // The neck goes down behind the open collar. Then the shirt.
  pen.fill(p.brown, 'M74.8 54L77.8 54L78 57.4L79 58L76.4 62.6L73.6 58L74.6 57.4Z');
  pen.fill(p.umber, 'M74.8 55.4Q76.3 57.2 77.8 55.4L77.9 56.2Q76.3 58 74.7 56.2Z', 0.7);
  pen.fill(
    shirt,
    'M73.8 57.4L76.3 61.8L78.6 57.4C79.8 58.2 80.6 58.6 81.6 59C83.2 59.8 83.8 61 83.6 63L82.4 73L69.6 73L68.6 63C68.3 61 68.6 60 69.7 59.4C71.1 58.7 72.6 58.2 73.8 57.4Z',
  );
  pen.line(p.deep, 0.35, 'M76.3 62L76.3 66M73.6 57.8L74.9 61.6L76.3 61.9L77.6 61.6L78.8 57.8', 0.45);
  pen.fill(p.brown, limb([66, 63.6, 2.6], [63.9, 65.6, 2.4]) + limb([86, 63.6, 2.6], [88, 65.6, 2.4]));
  sleeve(pen, shirt, p.light, [70.6, 61.1, 3.8], [65.6, 63.9, 3.6], 0.5);
  sleeve(pen, shirt, p.light, [81.6, 61.1, 3.8], [86.4, 63.9, 3.6], 0.5);
  // The folded cloth over his shoulder, white with a border.
  pen.fill(p.light, 'M79.2 57.8L82.4 59.2C82.9 61.8 82.7 64.6 82.2 67.6L79 67C79.8 63.8 79.8 60.8 79.2 57.8Z');
  pen.line(border, 0.55, 'M80 58.7C80.6 61.4 80.4 64 79.8 66.8');
  pen.line(p.gold, 0.35, 'M80.8 59C81.4 61.6 81.2 64.2 80.6 66.9');

  mridangam(pen, p);

  // Forearms in, hands flat on the two heads.
  pen.fill(p.brown, limb([63.9, 65.6, 2.4], [65.1, 68.4, 2.1]) + limb([88, 65.6, 2.4], [83.7, 67.2, 2.1]));
  hand(pen, p, { x: 65, y: 67.9, turn: 50 });
  hand(pen, p, { x: 83.7, y: 67.2, turn: -72, flip: true });

  drummerHead(pen, p, (d) => move(d, { x: 76.4, y: 50.8, turn: -3 }));
}

function drummerHead(pen, p, head) {
  // Face, hair and ears.
  pen.fill(
    p.brown,
    head('M-3.5 -1C-3.5 -3.4 -2 -4.2 0 -4.2C2 -4.2 3.5 -3.4 3.5 -1C3.5 1.4 3.1 3 1.9 3.9C0.9 4.6 -0.9 4.6 -1.9 3.9C-3.1 3 -3.5 1.4 -3.5 -1Z'),
  );
  pen.fill(
    p.deep,
    head('M-3.6 0.2C-4.6 -3.2 -3.4 -5.2 -1 -5.7C0.8 -6.2 3 -5.9 3.8 -4.2C4.3 -3 4.1 -1.4 3.6 0.2C3.4 -1 3.1 -2 2.5 -2.8C0.9 -2.1 -1.2 -2.2 -2.5 -2.9C-3 -2 -3.4 -1 -3.6 0.2Z'),
  );
  pen.fill(p.brown, head(oval(-3.6, 0.4, 0.75, 1.1) + oval(3.6, 0.4, 0.75, 1.1)));
  smile(pen, p, head, { left: -1.55, right: 1.45, wide: 0.82 });
  // Moustache and a wide smile.
  pen.fill(p.deep, head('M-2 2.7C-1.6 1.8 -0.7 1.6 -0.1 2C0.5 1.6 1.4 1.8 1.8 2.7C1.1 2.6 0.5 2.7 -0.1 2.6C-0.7 2.7 -1.3 2.6 -2 2.7Z'));
  pen.fill(p.light, head('M-1 2.95Q-0.1 4 0.8 2.95Z'));
}

// ---- The subject: a chrome microphone from the 1950s ----

// The shape of its head: half the width at a height, and points down the right
// side, on the outline at inset 1 and further in when it is less.
const TOP = 23.4;
const WAIST = 40;
const FOOT = 59.4;
const halfWidth = (y) =>
  y < WAIST
    ? 12.6 * (1 - ((WAIST - y) / (WAIST - TOP)) ** 2.4) ** (1 / 2.4)
    : 12.6 - 2.4 * ((y - WAIST) / (FOOT - WAIST)) ** 2;
const edge = (inset) =>
  [0, 0.004, 0.02, 0.06, 0.12, 0.2, 0.32, 0.46, 0.6, 0.74, 0.88, 1].map((t) => {
    const y = TOP + (FOOT - TOP) * t;
    return [50 + halfWidth(y) * inset, y];
  });

function microphone(pen, p) {
  // The pole goes down into the base.
  pen.fill(p.deep, rect(47.9, 66, 4.2, 12) + oval(50, 83.4, 9.8, 2.5));
  pen.fill(p.light, rect(48.5, 66, 1.9, 12));
  pen.fill(p.mid, rect(50.4, 66, 1.1, 12));
  pen.fill(p.light, 'M42 82.2C44.4 79.6 47 79.4 48.6 77L51.4 77C53 79.4 55.6 79.6 58 82.2Q50 84.8 42 82.2Z');
  pen.fill(p.mid, 'M50.4 77L51.4 77C53 79.4 55.6 79.6 58 82.2Q55 83.3 51.2 83.5Z');
  // The collar half way up.
  pen.fill(p.deep, roundRect(46.8, 71.4, 6.4, 3.4, 0.8));
  pen.line(p.light, 0.5, 'M48.2 72.2L48.2 74M50 72.2L50 74M51.8 72.2L51.8 74');

  // The swivel.
  pen.fill(p.deep, roundRect(44.2, 57.4, 11.6, 5, 1.6));
  pen.fill(p.light, roundRect(45, 58, 10, 3.4, 1));
  pen.fill(p.mid, roundRect(53.2, 58, 1.8, 3.4, [0, 1, 1, 0]));
  pen.fill(p.deep, oval(50, 64.8, 4.1));
  pen.dot(p.light, 50, 64.8, 3.2);
  pen.fill(p.mid, `${arc(50, 64.8, 3.2, -62, 62)}Q53 64.8 51.5 61.98Z`);
  pen.dot(p.pop, 50, 64.8, 1.9);
  pen.line(p.deep, 0.55, 'M48.9 65.6L51.1 64');

  // The head with its shaded side, and the ring at its foot.
  const right = edge(1);
  const left = right.slice(1).map(([x, y]) => [100 - x, y]);
  pen.fill(p.light, `${curve([...left.reverse(), ...right])}Z`);
  pen.fill(p.mid, `${curve(edge(1.01))}${curve(edge(0.66).reverse()).replace('M', 'L')}Z`);
  pen.fill(p.light, roundRect(39.2, FOOT - 1, 21.6, 1.9, 0.9));
  pen.fill(p.mid, roundRect(56.9, FOOT - 1, 3.9, 1.9, [0, 0.9, 0.9, 0]));
  pen.line(p.deep, 0.4, `M39.8 ${FOOT - 1}L60.2 ${FOOT - 1}M45 ${FOOT + 1}L55 ${FOOT + 1}`);

  // The slots of the grille, bowed because we look up at it.
  let slots = '';
  for (let y = TOP + 3.6; y < 49; y += 2.9) {
    const w = halfWidth(y) - 2.1;
    [-1, 1].forEach((side) => {
      slots += `M${50 + side * 4.3} ${y}Q${50 + side * (4.3 + w) * 0.5} ${y} ${50 + side * w} ${y + 0.9}`;
    });
  }
  [-8.4, -5.6, -2.8, 0, 2.8, 5.6, 8.4].forEach((x) => {
    slots += `M${50 + x} 55.9L${50 + x * 0.99} 57`;
  });
  pen.line(p.deep, 1.45, slots);

  // The spine, running down into the belt.
  pen.fill(p.deep, roundRect(47, TOP - 0.2, 6, 28, [3, 3, 0, 0]));
  pen.fill(p.pop, roundRect(47.8, TOP - 1, 4.4, 28, [2.2, 2.2, 0, 0]));
  pen.fill(p.light, roundRect(48.7, TOP + 0.9, 0.9, 20.6, 0.45), 0.85);
  const b = halfWidth(52) + 0.6;
  pen.fill(p.deep, roundRect(50 - b, 49.4, b * 2, 5, 1.2));
  pen.fill(p.light, roundRect(50 - b + 0.7, 50.1, b * 2 - 1.4, 3.6, 0.8));
  pen.fill(p.mid, roundRect(58, 50.1, b - 8.7, 3.6, [0, 0.8, 0.8, 0]));
  pen.line(p.deep, 0.4, `M${51.6 - b} 51.9L${48.4 + b} 51.9`);
  // The badge: a little sound wave.
  pen.dot(p.deep, 50, 51.6, 4.1);
  pen.dot(p.pop, 50, 51.6, 3.3);
  pen.line(p.deep, 0.75, 'M48.2 51.2L48.2 52M49.4 50.2L49.4 53M50.6 49.7L50.6 53.5M51.8 50.8L51.8 52.4');
}

// The best listener of the evening, seen from behind.
function cat(pen, p, x, y) {
  const put = (d) => move(d, { x, y, flip: true, size: 0.85 });
  pen.line(p.deep, 0.9, put('M2 -0.5C3 -0.3 3.5 -0.9 3.2 -2.1'));
  pen.fill(
    p.deep,
    put(
      `M-2.9 0C-3.8 -2.6 -2 -5 -1.5 -6.4L1.5 -6.4C2 -5 3.8 -2.6 2.9 0Z${oval(0, -7.4, 2.3, 1.9)}M-2.2 -7.4L-2 -10.6L-0.2 -9ZM0.2 -9L2 -10.6L2.2 -7.4Z`,
    ),
  );
  pen.line(p.pop, 0.6, put('M-1.5 -5.7Q0 -5.1 1.5 -5.7'));
}

// The front of the stage, with pleated cloth in swags and gold lace along the edge,
// the way stages are dressed here.
function stageFront(pen, p) {
  pen.fill(p.strong, rect(-12, 84.2, 124, 28));
  let swags = '';
  let lace = '';
  let folds = '';
  for (let x = -14; x < 114; x += 12) {
    const hem = `C${x + 11} 93.8 ${x + 1} 93.8 ${x} 85.2`;
    swags += `M${x} 85.2L${x + 12} 85.2${hem}Z`;
    lace += `M${x + 12} 85.2${hem}`;
    folds += `M${x + 2} 86.2Q${x + 6} 90.8 ${x + 10} 86.2M${x + 1} 86.6Q${x + 6} 93.2 ${x + 11} 86.6`;
  }
  pen.fill(p.mid, swags);
  pen.line(p.deep, 0.4, folds, 0.4);
  pen.line(p.gold, 0.5, lace);
  // The edge of the stage lies over the top of the cloth.
  pen.fill(p.light, rect(-12, 84.2, 124, 1.1));
}

// ---- In front: bulbs across the top corners ----
function bulbs(pen, p, [x1, y1, x2, y2, sag], turn) {
  pen.line(p.deep, 0.5, rope(x1, y1, x2, y2, sag));
  const glass = ['', '', ''];
  let halo = '';
  let caps = '';
  for (let i = 1; i < 16; i += 1) {
    const [x, y] = onRope(x1, y1, x2, y2, sag, i / 16);
    halo += oval(x, y + 2.2, 2.7);
    glass[(i + turn) % 3] += oval(x, y + 2.2, 1.2, 1.45);
    caps += rect(x - 0.55, y - 0.1, 1.1, 1.1);
  }
  pen.fill(p.sun, halo, 0.28);
  [p.pop2, p.light, p.pop].forEach((color, i) => pen.fill(color, glass[i]));
  pen.fill(p.deep, caps);
}

// ---- In front: the crowd ----

// Someone filming the stage. The microphone shows on the screen, very small.
function withPhone(pen, p, person, px, py) {
  const { x, y, size, top } = person;
  filming(pen, p, { x, y, px, py, size, sleeve: top });
  pen.dot(p.deep, px, py - 0.7 * size, 1.45 * size);
  pen.fill(
    p.light,
    move(roundRect(-0.62, -1.9, 1.24, 2.1, 0.62) + rect(-0.17, 0, 0.34, 1.7) + rect(-0.8, 1.6, 1.6, 0.45), {
      x: px,
      y: py,
      size,
    }),
  );
  fromBehind(pen, p, person);
}

function crowd(pen, p, [a, b, c]) {
  withPhone(pen, p, { x: 2.4, y: 91.6, size: 1.14, top: a }, 4.4, 77.4);
  fromBehind(pen, p, { x: 18, y: 90.6, size: 0.88, hair: 'bun', flowers: true, top: c, sari: b, skin: p.umber });

  // A small girl with both arms up.
  raisedArm(pen, p, { x: 27.4, y: 100.2, hx: 25.4, hy: 88.6, size: 0.72, sleeve: p.mid });
  raisedArm(pen, p, { x: 35.4, y: 100.2, hx: 37.4, hy: 88.6, size: 0.72, right: true, sleeve: p.mid });
  fromBehind(pen, p, { x: 31.4, y: 93.6, size: 0.68, hair: 'plait', top: p.mid });

  raisedArm(pen, p, { x: 67.2, y: 101.4, hx: 69, hy: 90, size: 0.92, right: true, sleeve: c, skin: p.umber });
  fromBehind(pen, p, { x: 61.6, y: 92.8, size: 0.92, top: c, skin: p.umber });
  fromBehind(pen, p, { x: 77, y: 90.8, size: 0.88, hair: 'plait', flowers: true, top: p.mid });
  withPhone(pen, p, { x: 92.4, y: 91.6, size: 1.14, hair: 'cap', top: b, cap: a }, 92, 77.4);
}

// ---- The whole picture ----

// How far two colours are from each other.
const apart = (a, b) =>
  [1, 3, 5].reduce((sum, i) => sum + Math.abs(parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)), 0);

export default function music(pen, random, p) {
  const lamps = [
    [12, 13.2, 38],
    [21.5, 13.2, 3],
    [50, 12.6, 50],
    [78.5, 13.2, 97],
    [88, 13.2, 62],
  ];

  pen.on(0);
  glow(pen, p.sky, 50, 44, [66, 52, 40.4]);
  let stars = '';
  for (let i = 0; i < 8; i += 1) {
    const x = 10.5 + random() * 6;
    stars += star(i % 2 ? x : 100 - x, 29 + (i >> 1) * 4 + random() * 3, 0.7 + random() * 1.1);
  }
  pen.fill(p.sun, stars, 0.9);
  // Between the two players only, so the sides stay quiet.
  halftone(pen, p.sky[2], { x: 21, y: 78, w: 58, rows: 8, gap: 2.8, size: 2.3, opacity: 0.6 });
  beams(pen, p, lamps);
  record(pen, p, 50, 42, 22.4);

  pen.on(1);
  truss(pen, p, lamps);
  speakers(pen, p);
  // The floor of the stage, with a pool of light.
  pen.fill(p.mid, rect(-12, 77.6, 124, 14));
  pen.fill(p.sun, oval(50, 82, 26, 3.4));
  // Her kurta takes the accent that is further from the honey colour of the guitar.
  const [hers, his] = [p.pop, p.pop2].sort((a, b) => apart(b, p.gold) - apart(a, p.gold));
  guitarist(pen, p, hers);
  drummer(pen, p, his, hers);

  pen.on(2);
  stageFront(pen, p);
  cat(pen, p, 32.4, 84);
  microphone(pen, p);

  pen.on(3);
  // The order of the bulbs and the clothes of the crowd change with the name.
  const turn = Math.floor(random() * 3);
  bulbs(pen, p, [-16, 32, 56, -13, 10.5], turn);
  bulbs(pen, p, [116, 32, 44, -13, 10.5], turn);
  const dye = Math.floor(random() * 3);
  crowd(pen, p, [0, 1, 2].map((i) => [p.pop, p.pop2, p.light][(i + dye) % 3]));
}
