import {
  arc,
  curve,
  glow,
  halftone,
  move,
  onRope,
  oval,
  petal,
  poly,
  rect,
  rope,
  roundRect,
  spot,
  star,
  wedge,
} from './kit.js';

// The final of a turf cup under lights: a striker has just hit the ball, it
// comes at us in flames, and the keeper leaps for it in front of a full gallery.

const lerp = (a, b, t) => a + (b - a) * t;

// One decimal is enough for small things that come by the hundred.
const short = (d) => d.replace(/(\.\d)\d+/g, '$1');

// ---- Behind: lights, palms, gallery, turf and goal ----
const TOWERS = [
  { x: 17, y: 16.8, tilt: 12, aim: 52 },
  { x: 83, y: 16.8, tilt: -12, aim: 128 },
];

function lightFans(pen, p) {
  TOWERS.forEach(({ x, y, aim }) => {
    let fan = '';
    for (let i = -3; i <= 3; i += 1) fan += wedge(x, y, 0, 130, aim + i * 15 - 3.6, aim + i * 15 + 3.6);
    pen.fill(p.sun, fan, 0.26);
  });
}

function tower(pen, p, { x, y, tilt }) {
  pen.fill(p.sun, move(oval(0, 0, 12, 9.6), { x, y, turn: tilt }), 0.22);
  pen.line(p.deep, 0.85, `M${x - 1} ${y}L${x - 1.6} 30M${x + 1} ${y}L${x + 1.6} 30`);
  const put = (d) => move(d, { x, y, turn: tilt });
  pen.fill(p.deep, put(roundRect(-7.8, -5.3, 15.6, 10.6, 1)));
  let lamps = '';
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      const [cx, cy] = [column * 3.6 - 5.4, row * 3.2 - 3.2];
      lamps += `M${cx} ${cy}L${cx + 0.02} ${cy}`;
    }
  }
  pen.line(p.pop2, 3, put(lamps));
  pen.line(p.light, 2.1, put(lamps));
}

// Coconut palms behind the ground.
function palm(x, y, size, lean) {
  const frond = (angle, length) => {
    const [tx, ty] = spot(0, 0, length, angle);
    const drop = length * 0.34;
    const [mx, my] = [tx * 0.55, ty * 0.55 - length * 0.16];
    return `M0 0Q${mx} ${my - 1} ${tx} ${ty + drop}Q${mx} ${my + 1.5} 0 0Z`;
  };
  const crown = [-172, -146, -118, -88, -60, -32, -6, 22, 158].map((a, i) => frond(a, 6.4 + (i % 3) * 0.7)).join('');
  return move(`${crown}M-0.5 0L0.5 0L${lean + 0.8} 20L${lean - 0.8} 20Z`, { x, y, size });
}

const rise = (x, y) => y - ((x - 50) / 62) ** 2 * 4.6;
const level = (y, back = false) => {
  const list = [];
  for (let x = -14; x <= 114; x += 16) list.push([x, rise(x, y)]);
  return curve(back ? list.reverse() : list);
};
const band = (top, bottom) => `${level(top)}${level(bottom, true).replace('M', 'L')}Z`;

// ---- The gallery ----
// Everybody faces us. The middle of a face is 0,0. Each row stands in front of
// the last.
const ROWS = [36, 42.2, 48.4, 54.6];
const BODY = 'M-3.3 7.4Q-3.5 3.3 -1.1 2.7L1.1 2.7Q3.5 3.3 3.3 7.4Z';
const ARMS_UP = 'M-3.3 7.4L-3.3 4.6L-4 1.3L-2.1 1L-1.8 2.9L-1.1 2.7L1.1 2.7L1.8 2.9L2.1 1L4 1.3L3.3 4.6L3.3 7.4Z';
const FACE = 'M-0.75 -0.1L-0.75 0.1M0.75 -0.1L0.75 0.1M-0.75 1Q0 1.8 0.75 1';
const FACE_LOW = 'M-0.75 -0.1L-0.75 0.1M0.75 -0.1L0.75 0.1M-0.45 1.5Q0 1.85 0.45 1.5';
const MOUSTACHE = 'M-0.9 0.95Q-0.4 0.55 0 0.75Q0.4 0.55 0.9 0.95';
// One line right across the face: only its two ends show.
const EARS = 'M-1.8 0.3L1.8 0.3';
const FINGERTIPS = 'M0 0L-0.9 -1.3M0 0L-0.3 -1.7M0 0L0.4 -1.7M0 0L1 -1.2M0 0L1.2 -0.3';

function person(pen, p, x, y, { cloth = p.strong, skin = p.brown, size = 1, up = false, moustache = false } = {}) {
  const put = (d) => move(d, { x, y, size });
  pen.fill(cloth, put(up ? ARMS_UP : BODY));
  pen.line(p.deep, 3.95 * size, put('M0 -0.95L0 -0.75'));
  pen.line(skin, 3.5 * size, put('M0 -0.25L0 0.55'));
  pen.line(skin, size, put(EARS));
  pen.line(p.deep, 0.36, put(moustache ? FACE_LOW : FACE));
  if (moustache) pen.line(p.deep, 0.5, put(MOUSTACHE));
}

const smallHand = (pen, skin, x, y, flip = false) => pen.line(skin, 0.45, move(FINGERTIPS, { x, y, flip }));

// Swings his towel round his head.
function waver(pen, p, x, y) {
  pen.line(p.brown, 1.2, `M${x - 2.5} ${y + 4}L${x - 3.2} ${y - 1.2}M${x + 2.5} ${y + 4}L${x + 3.2} ${y - 2.6}`);
  smallHand(pen, p.brown, x - 3.2, y - 1.3, true);
  person(pen, p, x, y, { up: true });
  const towel = { x: x + 3, y: y - 4.4 };
  pen.fill(p.light, move('M0 0C1.8 -1.7 3.4 0.7 5.4 -1L5.8 1.4C3.8 3 2 0.9 0.4 2.4Z', towel));
  pen.line(p.strong, 0.35, move('M4 -0.3L4.3 2M4.7 -0.6L5 1.7', towel));
  smallHand(pen, p.brown, x + 3.2, y - 2.6);
}

// Has his little one on his shoulders.
function father(pen, p, x, y) {
  pen.line(p.brown, 1, `M${x - 1.8} ${y - 0.9}L${x - 2.7} ${y - 3.9}M${x + 1.8} ${y - 0.9}L${x + 2.7} ${y - 3.9}`);
  smallHand(pen, p.brown, x - 2.7, y - 3.9, true);
  smallHand(pen, p.brown, x + 2.7, y - 3.9);
  person(pen, p, x, y - 3.7, { cloth: p.pop2, size: 0.74, up: true });
  person(pen, p, x, y + 2.3, { skin: p.umber, moustache: true });
  // The child's legs, over his shoulders.
  pen.line(p.brown, 1.1, `M${x - 2.5} ${y + 1}L${x - 2.3} ${y + 5.6}M${x + 2.5} ${y + 1}L${x + 2.3} ${y + 5.6}`);
}

// Beats a parai, the frame drum of every procession.
function drummer(pen, p, x, y) {
  person(pen, p, x, y, { skin: p.umber, moustache: true });
  pen.dot(p.umber, x, y + 4.9, 2.5);
  pen.dot(p.light, x, y + 4.9, 2);
  pen.line(p.umber, 1.2, `M${x + 3.4} ${y + 6.7}L${x + 3.5} ${y + 3.6}M${x - 3.4} ${y + 6.7}L${x - 3.6} ${y + 5}`);
  pen.line(p.gold, 0.45, `M${x + 4.1} ${y + 2.2}L${x + 0.8} ${y + 4.6}M${x - 4.4} ${y + 3.7}L${x - 0.6} ${y + 5.4}`);
  const grip = [-0.48, 0, 0.48].map((u) => roundRect(u - 0.22, -0.6, 0.42, 1.2, 0.2)).join('');
  pen.fill(p.umber, move(grip, { x: x + 3.4, y: y + 2.7, turn: -36 }) + move(grip, { x: x - 3.6, y: y + 4.1, turn: 24 }));
}

// Films it all.
function filmer(pen, p, x, y) {
  pen.line(p.brown, 1.2, `M${x - 2.6} ${y + 4}L${x - 3.1} ${y - 0.4}L${x - 1.5} ${y - 3.8}M${x + 2.6} ${y + 4}L${x + 3.1} ${y - 0.4}L${x + 1.5} ${y - 3.8}`);
  person(pen, p, x, y, { cloth: p.pop, up: true });
  pen.fill(p.deep, roundRect(x - 1.5, y - 7, 3, 4.4, 0.5));
  pen.fill(p.light, roundRect(x - 1.1, y - 6.5, 2.2, 3.4, 0.2));
  let grip = '';
  for (const u of [-1.5, 1.5]) for (const v of [-5.2, -4.5, -3.8]) grip += roundRect(x + u - 0.6, y + v, 1.2, 0.5, 0.24);
  pen.fill(p.brown, grip);
}

// The people worth finding. Each takes one place in a row.
const GUESTS = [
  { row: 0, x: 16.7, draw: waver },
  { row: 0, x: 91.5, draw: father },
  { row: 2, x: 98.3, draw: filmer },
  { row: 3, x: 5.1, draw: drummer },
];

// Nobody stands behind the ball, the end of the bar beside it, the kicker's face,
// or the keeper's gloves and face. Each place is x, y, radius.
const KEPT_CLEAR = [[52, 39.8, 9.5], [36, 39, 4.5], [30, 48.5, 4.6], [75, 33, 7], [72, 41, 6]];
const isHidden = (x, y) => KEPT_CLEAR.some(([cx, cy, r]) => Math.hypot(x - cx, y - cy) < r);

function crowd(pen, p, random) {
  const speck = (x, y, tall = 0.05) => `M${x.toFixed(1)} ${(y - tall).toFixed(2)}L${x.toFixed(1)} ${(y + tall).toFixed(2)}`;
  // A colour that nobody in the row wears is left out.
  const fill = (color, d, opacity) => d && pen.fill(color, d, opacity);
  const line = (color, width, d) => d && pen.line(color, width, d);
  ROWS.forEach((y0, row) => {
    const guests = GUESTS.filter((one) => one.row === row);
    // Raised arms would hide a guest in the row behind.
    const blocks = (x) => GUESTS.some((one) => one.row === row - 1 && Math.abs(one.x - x) < 5);
    const cloth = { plain: '', dim: '', dark: '', pop: '', pop2: '', mid: '' };
    const skin = { brown: '', umber: '' };
    const arms = { brown: '', umber: '' };
    const hands = { brown: '', umber: '' };
    const ears = { brown: '', umber: '' };
    let [hair, long, jasmine, pottu, caps, faces] = ['', '', '', '', '', ''];
    for (let x = -10.5 + (row % 2) * 3.4; x < 112; x += 6.8) {
      const [a, b, c, d, e] = [random(), random(), random(), random(), random()];
      const px = x + (a - 0.5) * 1.2;
      const y = rise(px, y0) + (b - 0.5) * 0.9;
      if (isHidden(px, y) || guests.some((one) => Math.abs(one.x - x) < 2)) continue;
      const put = (path) => short(move(path, { x: px, y }));
      const wear = ['plain', 'dim', 'dark', 'plain', 'dim', 'dark', 'dim', 'pop', 'pop2', 'mid'][Math.floor(c * 10)];
      const tone = d < 0.62 ? 'brown' : 'umber';
      const up = e > 0.75 && e < 0.92 && (px < 14 || px > 84 || (row === 0 && px < 34)) && !blocks(px);
      cloth[wear] += put(up ? ARMS_UP : BODY);
      skin[tone] += speck(px, y + 0.15, 0.4);
      faces += put(FACE);
      if (up) {
        arms[tone] += put('M-2.5 4.2L-3.1 -1.4M2.5 4.2L3.1 -1.4');
        hands[tone] += short(move(FINGERTIPS, { x: px - 3.1, y: y - 1.6, flip: true }) + move(FINGERTIPS, { x: px + 3.1, y: y - 1.6 }));
      }
      if (e < 0.3) {
        long += speck(px, y + 0.1, 0.9);
        pottu += speck(px, y - 1.15);
        if (e < 0.18) jasmine += [[-1.9, -1.1], [-2.3, -0.2], [-2.4, 0.8], [-2.3, 1.8]].map(([u, v]) => speck(px + u, y + v)).join('');
      } else {
        hair += speck(px, y - 0.85, 0.1);
        ears[tone] += put(EARS);
        if (e > 0.92) caps += put('M-2 -0.9C-2 -3.6 2 -3.6 2 -0.9L2.9 -0.5L-2 -0.7Z');
      }
    }
    for (const tone of ['brown', 'umber']) {
      line(p[tone], 1.2, arms[tone]);
      line(p[tone], 0.45, hands[tone]);
    }
    fill(p.strong, cloth.plain + cloth.dim + cloth.dark);
    fill(p.deep, cloth.dim, 0.28);
    fill(p.deep, cloth.dark, 0.5);
    for (const color of ['pop', 'pop2', 'mid']) fill(p[color], cloth[color]);
    line(p.deep, 4.7, long);
    line(p.light, 0.95, jasmine);
    line(p.deep, 3.95, hair);
    for (const tone of ['brown', 'umber']) {
      line(p[tone], 3.5, skin[tone]);
      line(p[tone], 1, ears[tone]);
    }
    fill(p.pop2, caps);
    line(p.deep, 0.36, faces);
    line(p.kumkum, 0.5, pottu);
    guests.forEach(({ x, draw }) => draw(pen, p, x, rise(x, y0)));
  });
}

function gallery(pen, p, random) {
  pen.fill(p.strong, palm(33, 17.5, 0.9, 1.5) + palm(68, 16, 1, -1.6) + palm(1.5, 14, 1.1, 1) + palm(98, 15, 1.1, -1), 0.55);
  // A tin roof, and the shade below it.
  pen.fill(p.deep, `${level(25)}L114 74L-14 74Z`);
  pen.fill(p.strong, band(25.4, 29.4));
  let tin = '';
  for (let x = -12; x < 113; x += 2.4) tin += `M${x.toFixed(1)} ${rise(x, 25.6).toFixed(1)}L${x.toFixed(1)} ${rise(x, 29.2).toFixed(1)}`;
  pen.line(p.deep, 0.45, tin, 0.5);
  // A wall a little lighter than the hair in front of it.
  pen.fill(p.strong, band(30, 48), 0.5);
  crowd(pen, p, random);
  // Shade over everybody, so that the two players stand out.
  pen.fill(p.deep, band(29.4, 68), 0.36);
}

// Boards along the line, with a temple border, kolam dots and carpet stripes.
function boards(pen, p, random) {
  pen.fill(p.deep, rect(-12, 60.4, 124, 7));
  const from = Math.floor(random() * 3);
  let panels = '';
  const marks = ['', '', ''];
  for (let i = 0; i < 8; i += 1) {
    const x = -13.2 + i * 15.8;
    const which = (i + from) % 3;
    panels += rect(x + 0.4, 61, 15, 4.6);
    for (let k = 0; k < 6; k += 1) {
      const cx = x + 1.65 + k * 2.5;
      marks[which] += [
        poly([[cx - 1.25, 65.6], [cx, 61.9], [cx + 1.25, 65.6]]),
        oval(cx, 63.3, 0.85),
        rect(cx - 1.25, 61, 1.1, 4.6),
      ][which];
    }
  }
  pen.fill(p.strong, panels, 0.6);
  [p.pop2, p.light, p.pop].forEach((color, i) => pen.fill(color, marks[i], 0.62));
}

// The cup, waiting on its table beside the goal.
function cup(pen, p, x, y) {
  const put = (d) => move(d, { x, y });
  pen.fill(p.strong, put('M-3.4 0L3.4 0L3.9 6.4L-3.9 6.4Z'));
  pen.fill(p.light, put('M-3.4 0L3.4 0L3.5 1.2L-3.5 1.2Z'));
  pen.line(p.gold, 0.7, put('M-1.9 -7.6C-4 -7.8 -3.8 -4.6 -1.3 -4.4M1.9 -7.6C4 -7.8 3.8 -4.6 1.3 -4.4'));
  pen.fill(p.gold, put('M-2.2 -8.6L2.2 -8.6C2.3 -5.4 1.6 -3.6 0.5 -3.2L0.6 -1.6L1.6 -0.9L1.6 0L-1.6 0L-1.6 -0.9L-0.6 -1.6L-0.5 -3.2C-1.6 -3.6 -2.3 -5.4 -2.2 -8.6Z'));
  pen.line(p.light, 0.5, put('M-1.2 -7.6C-1.2 -6.2 -1 -5.2 -0.6 -4.6'), 0.8);
}

const TURF = 66.6;
function turf(pen, p) {
  pen.fill(p.leaf, rect(-12, TURF, 124, 48));
  // Mown bars, all running to one point behind the goal.
  const bar = (i, y) => 50 + i * 5.4 * ((y - 50) / 16);
  const mown = ['', ''];
  for (let i = -13; i < 13; i += 1) {
    mown[i & 1] += poly([[bar(i, TURF), TURF], [bar(i + 1, TURF), TURF], [bar(i + 1, 114), 114], [bar(i, 114), 114]]);
  }
  pen.fill(p.deep, mown[0], 0.16);
  pen.fill(p.light, mown[1], 0.07);
  pen.line(p.light, 0.9, arc(50, 67, 75, 10, 170, 29), 0.9);
  halftone(pen, p.deep, { x: -8, y: 110, w: 118, rows: 8, gap: 3, size: 2.4, opacity: 0.4 });
}

const GOAL = { left: 10.5, right: 89.5, top: 39.6, base: 67.2 };
function goal(pen, p) {
  const { left, right, top, base } = GOAL;
  const back = { left: 17, right: 83, top: 44, base: 65 };
  pen.fill(p.deep, rect(left, top, right - left, base - top), 0.3);
  let net = '';
  const columns = 16;
  for (let i = 0; i <= columns; i += 1) {
    const x = lerp(back.left, back.right, i / columns);
    net += poly([[lerp(left, right, i / columns), top], [x, back.top], [x, back.base]], false);
  }
  for (let i = 1; i <= 6; i += 1) {
    const y = lerp(back.top, back.base, i / 6);
    const f = lerp(top, base, i / 6);
    net += poly([[left, f], [back.left, y], [back.right, y], [right, f]], false);
  }
  pen.line(p.light, 0.35, net, 0.42);
  pen.line(p.light, 1.6, poly([[left, base], [left, top], [right, top], [right, base]], false));
}

// ---- The ball ----
const unit = ([x, y, z]) => {
  const l = Math.hypot(x, y, z);
  return [x / l, y / l, z / l];
};
const blend = (a, b, t) => unit([lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]);

// Twelve pentagons sit on the corners of an icosahedron. The seams between the
// hexagons are the middle third of its edges.
const CORNERS = (() => {
  const g = (1 + Math.sqrt(5)) / 2;
  const list = [];
  for (const a of [-1, 1]) for (const b of [-g, g]) list.push([0, a, b], [a, b, 0], [b, 0, a]);
  return list.map(unit);
})();
const near = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const flatThird = (a, b) => unit([a[0] * 2 + b[0], a[1] * 2 + b[1], a[2] * 2 + b[2]]);

function football(cx, cy, r, tilt, turn, roll) {
  const [a, b, c] = [tilt, turn, roll].map((d) => (d * Math.PI) / 180);
  const rotate = ([x, y, z]) => {
    const [y1, z1] = [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
    const [x2, z2] = [x * Math.cos(b) + z1 * Math.sin(b), z1 * Math.cos(b) - x * Math.sin(b)];
    return [x2 * Math.cos(c) - y1 * Math.sin(c), x2 * Math.sin(c) + y1 * Math.cos(c), z2];
  };
  const corners = CORNERS.map(rotate);
  // Points over the edge slide back to the rim.
  const flat = ([x, y, z]) => {
    const l = z < 0 ? Math.hypot(x, y) || 1 : 1;
    return [cx + (x / l) * r, cy + (y / l) * r];
  };
  let patches = '';
  let seams = '';
  corners.forEach((v, i) => {
    const mates = corners.filter((w, j) => j !== i && near(v, w) > 0.4);
    mates.forEach((w) => {
      if (corners.indexOf(w) < i) return;
      // Only the part on our side, right up to the rim. A seam that just grazes
      // the rim is left out.
      const [s, e] = [flatThird(v, w), flatThird(w, v)];
      const seen = Array.from({ length: 41 }, (_, n) => n / 40).filter((t) => blend(s, e, t)[2] > 0.03);
      if (seen.length < 3 || !seen.some((t) => blend(s, e, t)[2] > 0.25)) return;
      const [first, last] = [seen[0], seen[seen.length - 1]];
      seams += curve([0, 0.33, 0.67, 1].map((t) => flat(blend(s, e, lerp(first, last, t)))));
    });
    if (v[2] < -0.3) return;
    // Walk round the pentagon in order.
    const side = unit([mates[0][0] - v[0] * near(v, mates[0]), mates[0][1] - v[1] * near(v, mates[0]), mates[0][2] - v[2] * near(v, mates[0])]);
    const up = [v[1] * side[2] - v[2] * side[1], v[2] * side[0] - v[0] * side[2], v[0] * side[1] - v[1] * side[0]];
    const ring = mates
      .map((w) => ({ w, angle: Math.atan2(near(w, up), near(w, side)) }))
      .sort((m, n) => m.angle - n.angle)
      .map(({ w }) => flatThird(v, w));
    if (!ring.some((q) => q[2] > 0.02)) return;
    patches += poly(ring.flatMap((q, k) => [0, 0.2, 0.4, 0.6, 0.8].map((t) => flat(blend(q, ring[(k + 1) % 5], t)))));
  });
  return { patches, seams };
}

const BALL = { x: 52, y: 39.8, r: 12.6, tilt: -40 };

// A shape that follows a line of [x, y, half width] points: arms, legs, trails.
// cut leaves the far end flat, for sleeves and shorts. With a last half width of
// 0 that end is a sharp point, for flames.
function limb(points, cut = false) {
  const n = points.length;
  const left = [];
  const right = [];
  const angles = points.map((_, i) => {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(n - 1, i + 1)];
    return (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  });
  points.forEach(([x, y, r], i) => {
    left.push(spot(x, y, r, angles[i] - 90));
    right.unshift(spot(x, y, r, angles[i] + 90));
  });
  const [fx, fy, fr] = points[0];
  const [lx, ly, lr] = points[n - 1];
  const end = (x, y, r, angle) => [-45, 0, 45].map((turn) => spot(x, y, r, angle + turn));
  const join = (path) => path.replace('M', 'L');
  if (cut) {
    return `${curve([...end(fx, fy, fr, angles[0] + 180), ...left])}${join(curve(right))}Z`;
  }
  return curve([...left, ...end(lx, ly, lr, angles[n - 1]), ...right, ...end(fx, fy, fr, angles[0] + 180)], true);
}

// The way the ball came: off the boot, out to the right and up. Each band of
// fire runs round the ball, down its outer edge to the boot and back up on the
// inside. Two tongues peel off it.
const FIRE = [
  {
    color: 'light',
    more: 3.9,
    edge: 'C68.5 48 67.8 57.8 65.3 62.8C61.5 70 55 71.6 49 67.8C51 67.6 52.6 66.8 53.8 65.2C56.5 61.4 52 57.4',
    tongues: [
      [[64.3, 48, 3.9], [65.5, 54.6, 2.7], [66.7, 60, 1.6], [66.8, 65.6, 0]],
      [[61, 60, 4], [63, 65.4, 2.6], [62.2, 69.6, 1.4], [59.6, 73.4, 0]],
    ],
  },
  {
    color: 'pop2',
    more: 2.7,
    edge: 'C67.3 48 66.6 57 64.3 61.8C61 68.4 55.8 70 50.8 68.1C52.8 67.8 54.2 66.8 55.2 65.2C57.8 60.8 52.4 56.2',
    tongues: [
      [[64, 47, 3], [65.3, 53.6, 1.8], [66.2, 58.4, 0.9], [66.6, 62.6, 0]],
      [[61, 60, 3], [62.8, 64.8, 1.6], [62.3, 68.2, 0.8], [60.8, 71.2, 0]],
    ],
  },
  {
    color: 'pop',
    more: 1.4,
    edge: 'C66 48 65.2 55.8 63.1 60.8C60.6 66.6 56.8 68.6 53.4 67.9C55 67.6 56 66.8 57 65C59 60 52.6 55',
    tongues: [
      [[63.6, 46, 2], [64.6, 52, 1.1], [65.5, 56.2, 0.5], [66.1, 59.4, 0]],
      [[60.6, 59, 2], [62.4, 63.4, 0.9], [62.4, 66.2, 0.4], [61.8, 68.6, 0]],
    ],
  },
];

function ball(pen, p, random) {
  const { x, y, r } = BALL;
  // The bar of the goal stops short of the fire: at a dark ring round it on the
  // left, and at a bit of the wall behind it, which moves with the ball, on the
  // right.
  const gap = rect(x + r + 3, 37.8, 3, 3.6);
  pen.fill(p.deep, gap);
  pen.fill(p.strong, gap, 0.27);
  pen.dot(p.deep, x, y, r + 4.8);
  FIRE.forEach(({ color, more, edge, tongues }) => {
    const [ex, ey] = spot(x, y, r + more, 110);
    const body = `${arc(x, y, r + more, 110, 360)}${edge} ${ex} ${ey}Z`;
    pen.fill(p[color], body + tongues.map((one) => limb(one, true)).join(''));
  });
  // Streaks of speed inside the fire, and sparks behind it.
  pen.fill(p.light, limb([[56.2, 49.4, 1.4], [59.4, 55, 1.1], [60.2, 61, 0.6], [57.6, 65.6, 0]], true));
  pen.fill(p.pop2, limb([[61.6, 46.6, 1.1], [63.2, 51.4, 0.9], [63.6, 56.6, 0.55], [62.2, 62, 0]], true));
  let sparks = '';
  for (const [sx, sy, turn] of [[67, 68.4, 96], [65.6, 71.6, 112], [62, 75.6, 128], [56.6, 74.4, 150], [58.4, 77.6, 138]]) {
    sparks += petal(sx + random() * 1.4 - 0.7, sy + random() * 1.4 - 0.7, turn, 1.6 + random(), 0.75, 0.3);
  }
  pen.fill(p.sun, sparks);

  pen.dot(p.light, x, y, r);
  const { patches, seams } = football(x, y, r, BALL.tilt + random() * 8, 10 + random() * 8, random() * 72);
  pen.line(p.deep, 0.5, seams);
  pen.fill(p.deep, patches);
  // Shade on the lower left.
  const [ex, ey] = spot(x, y, r, 40);
  pen.fill(
    p.deep,
    `${arc(x, y, r, 40, 205)}C${x - r * 0.72} ${y + r * 0.3} ${x - r * 0.1} ${y + r * 0.78} ${ex} ${ey}Z`,
    0.22,
  );
  // A clean rim over the ends of the seams.
  pen.line(p.pop, 0.7, oval(x, y, r + 0.35));
}

// ---- The players ----
const pick = (list, random) => list[Math.floor(random() * list.length)];

// An open hand: the wrist at 0,0 and the fingers up.
const HAND =
  roundRect(-1.2, -2.5, 2.4, 3, [0.6, 0.6, 1.1, 1.1]) +
  [[-0.92, -15, 2.1], [-0.32, -4, 2.6], [0.32, 6, 2.5], [0.92, 17, 2]]
    .map(([x, turn, long]) => move(roundRect(-0.31, -long, 0.62, long + 0.5, 0.3), { x, y: -2.2, turn }))
    .join('') +
  move(roundRect(-0.35, -2.2, 0.7, 2.6, 0.34), { x: 0.95, y: -0.6, turn: 58 });

// A boot around the ankle, toes pointing right.
const BOOT =
  'M1.6 -1.6C2.4 -0.5 3.3 0.1 4.7 0.6C5.7 1 5.6 2.1 4.6 2.1L-1.9 2.1C-2.3 1.1 -2 0 -1.6 -1.5Z' +
  [-1.5, 0.1, 2.3, 3.7].map((x) => rect(x, 1.9, 0.8, 1)).join('');

// A band across an arm or a leg. (x, y) is the middle of its far edge, angle the
// way the limb runs, r half the width of the limb.
const cuff = (x, y, angle, r, wide = 0.8) => move(rect(-wide, -r, wide, r * 2), { x, y, turn: angle });

function boot(pen, p, x, y, turn, flip = false) {
  const put = (d) => move(d, { x, y, turn, flip });
  pen.fill(p.deep, put(BOOT));
  pen.line(p.pop2, 0.45, put('M1.1 0.1L1.9 -0.6M2.1 0.7L2.8 0'));
}

// Three shirts for each side: stripes, hoops or a sash for the striker. The name
// decides which one is worn.
const KITS = [
  'M22 61.2L32.7 59.7L33.2 61.8L22.9 63.4ZM24.2 66L33.7 64.7L34 66.7L25.3 68.1Z',
  'M26 58.4Q27 58.7 28 58.2C28.6 63.2 30 67.9 30.6 73.3L28.3 73.2C27.7 68.2 26.5 63.2 26 58.4ZM29.8 56.9L31.6 58.2C32.2 62.8 33.6 67.6 34 72L32.2 72.8C31.8 67.6 30.4 62 29.8 56.9Z',
  'M23.4 59.6L25.6 58.4L33.4 67.7L33.8 71.4L32.2 72.4Z',
];

function striker(pen, p, random) {
  pen.fill(p.deep, oval(31, 92.8, 7, 1.1), 0.3);
  // The arm and the leg on his far side.
  pen.line(p.brown, 2.5, 'M31 60L35.8 62.2L39 59');
  pen.fill(p.brown, move(HAND, { x: 38.8, y: 59.2, turn: 48, size: 0.86, flip: true }));
  pen.fill(p.pop, limb([[30, 59, 2.1], [31.8, 60.1, 2.1], [33.9, 61.4, 2]], true));
  pen.fill(p.light, cuff(33.9, 61.4, 31.8, 2, 0.7));
  pen.fill(p.brown, limb([[30, 75, 3], [30.9, 78.4, 2.6], [31.6, 81.4, 2.1], [30.9, 83.4, 2]]));
  pen.fill(p.light, limb([[28.2, 90, 1.2], [28.8, 88, 1.35], [30.6, 84.6, 2.15], [31.4, 82.4, 2.1]], true));
  pen.fill(p.pop, cuff(30.9, 83.8, 110, 2.12) + cuff(30.4, 85.2, 110, 2));
  boot(pen, p, 28.2, 89.8, 2);
  pen.fill(p.light, limb([[30, 71.4, 3.7], [30.2, 74.6, 3.7], [30.6, 78, 3.6]], true));

  // The leg that kicked.
  pen.fill(p.brown, limb([[32.6, 71.4, 3], [36.2, 71, 2.7], [39.6, 70.6, 2.1], [41.8, 70.3, 2]]));
  pen.fill(p.light, limb([[47.4, 69.6, 1.2], [45.6, 69.8, 1.35], [42.4, 70.3, 2.15], [40.2, 70.6, 2.1]], true));
  pen.fill(p.pop, cuff(41.8, 70.4, -7.6, 2.12) + cuff(43.3, 70.2, -7.6, 1.98));
  boot(pen, p, 47.4, 69.6, -44);
  pen.fill(p.light, limb([[30.6, 71.6, 3.8], [33.4, 71.4, 3.8], [36.8, 71, 3.6]], true));
  pen.fill(p.pop, cuff(36.1, 71.07, -6.7, 3.62));
  pen.line(p.deep, 0.4, 'M34.2 75.1L30.6 74.3', 0.5);

  // Neck, shirt and head.
  pen.line(p.brown, 3, 'M26.8 57.6L27.4 54');
  pen.line(p.umber, 1.2, 'M27.4 56.2L28.2 55.6');
  pen.fill(
    p.pop,
    'M24.7 56.3C23.2 56.8 21.8 57.6 21.4 59.2C22 62.6 24.6 66 25.9 69.6C25.8 71 25.2 71.9 24.2 72.6C27.2 73.6 31 73.6 34.6 71.8C34.4 68.2 33.8 64.8 33 61.8C32.6 59.2 31.2 57.2 28.4 56.1C27.4 57.3 25.8 57.3 24.7 56.3Z',
  );
  pen.fill(p.light, pick(KITS, random));
  // The hem, so that white stripes do not run into white shorts.
  pen.fill(p.pop, 'M24.2 72.6C27.2 73.6 31 73.6 34.6 71.8L34.5 70.7C31 72.5 27.6 72.6 25 71.9Z');
  pen.line(p.light, 0.8, 'M24.6 56.3Q26.6 57.9 28.6 56.1');
  const head = (d) => move(d, { x: 27.9, y: 51, turn: -10, size: 1.08 });
  pen.fill(
    p.brown,
    head(
      'M2.1 -2.2C2.5 -1.4 2.6 -0.7 2.7 -0.3C3.1 0.1 3.4 0.5 3.3 0.8C3.2 1.1 2.8 1.1 2.6 1.2C2.6 2.2 2.2 3.3 0.9 3.5C-0.6 3.7 -2.2 2.6 -2.4 0.6L-2.4 -2.2Z',
    ),
  );
  pen.fill(
    p.deep,
    head(
      'M2.5 -1.5C2.9 -3.2 1.6 -4.1 0 -4.1C-2.4 -4.1 -3.5 -2.4 -3.2 0C-3.1 1.4 -2.6 2.5 -1.9 3C-1.7 2 -1.6 1.4 -1.2 1L-0.9 -0.9C0.3 -1 1.7 -1.2 2.5 -1.5Z',
    ) + head(oval(1.6, -0.05, 0.32, 0.42)),
  );
  pen.fill(p.brown, head(oval(-0.8, 0.55, 0.65, 0.9)));
  pen.line(p.umber, 0.35, head('M-0.7 0.1Q-1.2 0.5 -0.8 1') + head('M-2.2 -2.4C-1.6 -3.2 -0.8 -3.4 0.2 -3.3'));
  pen.line(p.deep, 0.38, head('M0.8 1.9Q1.5 2.7 2.4 2.1'));

  // The near arm, swung back.
  pen.line(p.brown, 2.5, 'M23.9 60L19.4 64.6L18.4 69.4');
  pen.fill(p.brown, move(HAND, { x: 18.4, y: 69.2, turn: 194, size: 0.86, flip: true }));
  pen.fill(p.pop, limb([[24.1, 59.8, 2.35], [22.9, 61.1, 2.35], [21.2, 62.9, 2.25]], true));
  pen.fill(p.light, cuff(21.2, 62.9, 133.4, 2.25, 0.7));
  pen.line(p.deep, 0.4, 'M23.6 64Q25.8 63 26.4 60.4', 0.55);
}

// A keeper's glove: the wrist at 0,0, the fingers up and the thumb to the right.
const FINGERS = [[-1.5, -13, 2.7], [-0.52, -4, 3.3], [0.5, 5, 3.2], [1.5, 14, 2.6]];
const GLOVE =
  roundRect(-2.05, -3.6, 4.1, 3.9, [0.8, 0.8, 1.2, 1.2]) +
  FINGERS.map(([x, turn, long]) => move(roundRect(-0.52, -long, 1.04, long + 0.6, 0.5), { x, y: -3.3, turn })).join('') +
  move(roundRect(-0.55, -2.2, 1.1, 2.8, 0.55), { x: 1.4, y: -1, turn: 48 });
const PADS = FINGERS.map(([x, turn, long]) => move(`M0 ${0.8 - long}L0 -0.7`, { x, y: -3.3, turn })).join('');

// The two sides of the keeper's shirt, from the armpit (0) to the hem (1), and
// a stripe from one to the other that dips in the middle.
const side = (a, b, c, d) => (t) =>
  [0, 1].map((i) => (1 - t) ** 3 * a[i] + 3 * (1 - t) ** 2 * t * b[i] + 3 * (1 - t) * t * t * c[i] + t ** 3 * d[i]);
const LEFT = side([70.6, 50.4], [72, 54.8], [74.4, 58.8], [75.4, 63.6]);
const RIGHT = side([80.4, 48.2], [81.2, 52.4], [81.4, 57.2], [82.6, 61.8]);
const stripe = (from, to, dip) => {
  const middle = (t) => [(LEFT(t)[0] + RIGHT(t)[0]) / 2 + dip * 0.28, (LEFT(t)[1] + RIGHT(t)[1]) / 2 + dip];
  return poly([LEFT(from), middle(from), RIGHT(from), RIGHT(to), middle(to), LEFT(to)]);
};
const BADGES = [2.2, 0, -2.2].map((dip) => stripe(0.26, 0.36, dip) + stripe(0.47, 0.57, dip));

function keeper(pen, p, random) {
  pen.fill(p.deep, oval(82, 85.6, 5.5, 1), 0.3);
  const glove = (place) => {
    const put = (d) => move(d, place);
    pen.fill(p.pop, put(GLOVE));
    pen.fill(p.light, put(roundRect(-1.35, -2.95, 2.7, 2.55, [0.7, 0.7, 1.2, 1.2])));
    pen.line(p.light, 0.42, put(PADS));
    pen.fill(p.light, put(roundRect(-1.75, -0.1, 3.5, 1.4, 0.4)));
    pen.line(p.deep, 0.35, put('M-1.7 0.6L1.7 0.6'));
  };
  // Legs: one trailing, one knee up.
  pen.fill(p.brown, limb([[80.8, 64, 2.6], [82, 66.4, 2.3], [82.8, 68.6, 1.9], [82.6, 70, 1.7]]));
  pen.fill(p.light, limb([[81.3, 75.7, 1.1], [81.5, 74.2, 1.2], [82.4, 71.4, 1.9], [82.7, 69.4, 1.9]], true));
  pen.fill(p.pop2, cuff(82.5, 70.8, 98, 1.9) + cuff(82.2, 72.2, 104, 1.75));
  boot(pen, p, 81.3, 75.7, 54);
  pen.fill(p.brown, limb([[77, 64, 2.6], [74.8, 66, 2.3], [72.8, 68.2, 1.9], [73.6, 69.4, 1.8]]));
  pen.fill(p.light, limb([[74.4, 74.4, 1.1], [74.2, 73.1, 1.25], [73.4, 70.9, 1.9], [72.7, 69.2, 1.8]], true));
  pen.fill(p.pop2, cuff(73.4, 70.6, 70, 1.88) + cuff(73.8, 72, 74, 1.65));
  boot(pen, p, 74.4, 74.4, -46, true);
  pen.fill(
    p.pop2,
    limb([[79.2, 62, 3.4], [80.8, 64.2, 3.2], [81.9, 66.4, 3]], true) + limb([[78.6, 62, 3.4], [76, 64.2, 3.2], [74.2, 66.4, 3]], true),
  );
  pen.fill(p.light, cuff(74.2, 66.4, 129.3, 3) + cuff(81.9, 66.4, 63.4, 3));

  // Both arms up to the ball.
  pen.line(p.pop2, 3.3, 'M72.2 50.6L71.7 43.4L71.9 35.4M78.6 48.6L81 41.8L78.8 33.8');
  glove({ x: 71.9, y: 34.8, turn: -10 });
  glove({ x: 78.7, y: 33.2, turn: -14, flip: true });

  pen.line(p.brown, 2.9, 'M74.2 48.4L73.8 45');
  pen.fill(
    p.pop2,
    'M70.6 50.4C71 48.8 72.2 48 73.8 47.8L76.6 47C78.4 46.4 79.8 46.8 80.4 48.2C81.2 52.4 81.4 57.2 82.6 61.8C80.6 63.6 77.6 64.4 75.4 63.6C74.4 58.8 72 54.8 70.6 50.4Z',
  );
  pen.line(p.deep, 0.4, 'M75.4 63.6Q79.4 64.4 82.5 61.9', 0.55);
  pen.fill(p.light, pick(BADGES, random));
  pen.line(p.light, 1, 'M72.7 47.9Q74.9 49.8 76.4 47');
  const head = (d) => move(d, { x: 73, y: 42.4, turn: -12 });
  pen.fill(p.brown, head(oval(0, 0, 2.65, 3.1) + oval(-2.65, 0.3, 0.5, 0.8) + oval(2.65, 0.3, 0.5, 0.8)));
  pen.fill(
    p.deep,
    head('M-2.75 -0.2C-3.1 -2.8 -1.9 -3.9 0 -3.9C1.9 -3.9 3.1 -2.8 2.75 -0.2C2.5 -1 2.3 -1.5 1.8 -1.9C0.6 -1.6 -0.8 -1.6 -1.9 -1.9C-2.3 -1.5 -2.5 -1 -2.75 -0.2Z') +
      head(oval(-1.35, -0.2, 0.32, 0.42) + oval(0.65, -0.2, 0.32, 0.42)) +
      head('M-1.6 1Q-0.4 1.3 0.9 1Q0.7 2.4 -0.35 2.4Q-1.4 2.4 -1.6 1Z'),
  );
  pen.fill(p.light, head('M-1.3 1.12Q-0.4 1.32 0.6 1.12L0.5 1.55Q-0.4 1.7 -1.2 1.55Z'));
}

// ---- In front ----
// The street dog who runs on in every final.
function dog(pen, p, place) {
  const put = (d) => move(d, place);
  pen.fill(p.deep, put(oval(0, 6.5, 9, 0.8)), 0.28);
  // Tail, and the two legs on the far side.
  pen.line(p.light, 1.3 * place.size, put('M-7 -1.4C-9.6 -2.2 -11.4 -4.4 -10.4 -6.4C-9.6 -7.9 -7.6 -7.4 -7.8 -6'));
  const far = put(limb([[4.4, 0.8, 1.5], [6.8, 3.4, 0.95], [10, 5, 0.65], [11.6, 5, 0.6]])) + put(limb([[-4.6, 0.4, 2.1], [-6, 3.2, 1.2], [-8.6, 4.4, 0.7], [-10.4, 5.6, 0.6]]));
  pen.fill(p.light, far);
  pen.fill(p.deep, far, 0.34);
  // The open mouth, with the tongue in it.
  pen.fill(p.light, put(limb([[10.2, -4.6, 1.1], [12, -3.4, 0.7], [13.4, -2.6, 0.45]])));
  pen.fill(p.deep, put('M10.8 -5L14.2 -4.6L13.2 -2.9C12.2 -3.2 11.4 -3.8 10.8 -5Z'));
  pen.fill(p.kumkum, put(limb([[11.6, -4.2, 0.4], [13, -3.5, 0.6], [14.4, -2.4, 0.55]])));
  pen.fill(
    p.light,
    put(limb([[5, -0.4, 2.6], [1, -0.6, 2.1], [-2.6, -0.9, 1.7], [-5.4, -0.4, 2.3]])) +
      put(limb([[5.4, -1.2, 2.1], [7.8, -3.8, 1.65], [9.4, -5.2, 1.5]])) +
      put(oval(9.9, -5.8, 2, 1.75)) +
      put(limb([[10.4, -5.9, 1.45], [12.8, -5.5, 0.95], [14.8, -5.1, 0.7]])) +
      put(limb([[5.4, 0.6, 1.6], [8.4, 2.4, 1], [12, 2.8, 0.65], [13.8, 2.4, 0.6]])) +
      put(limb([[-5.4, -0.2, 2.2], [-7.8, 2.2, 1.25], [-11, 2.8, 0.7], [-13, 4, 0.6]])),
  );
  // Brown patches, ears, eye and nose.
  pen.fill(
    p.brown,
    put('M-3.9 -2.3C-2.4 -2.7 1 -2.7 2.9 -2.7C3 -1 1.2 0.3 -0.6 0.2C-2.6 0 -3.8 -0.9 -3.9 -2.3Z') +
      put('M9.2 -7.4C8 -8.7 6.2 -8.9 5 -8.5C5.4 -7 6.8 -5.4 8.4 -4.9C9.4 -5.4 9.6 -6.6 9.2 -7.4Z'),
  );
  pen.fill(p.deep, put(oval(11, -6.3, 0.36, 0.42)) + put(oval(15.2, -5.5, 0.6, 0.55)));
  pen.fill(p.pop, put('M5 -3.8L7.8 -1.4C7.2 -0.4 6.4 0.4 5.4 0.9C4.8 -0.4 4.6 -2.2 5 -3.8Z'));
}

// Long grass at our feet, high in the corners and low in the middle.
function grass(pen, p, random) {
  const blade = (turn, long) =>
    move(`M-0.9 0Q-0.6 ${-long * 0.6} 1.2 ${-long}Q1.5 ${-long * 0.5} 0.9 0Z`, { turn });
  const tuft = [[-28, 6], [-6, 9.5], [14, 8], [36, 5]].map(([turn, long], i) => move(blade(turn, long), { x: (i - 1.5) * 1.4 })).join('');
  let d = rect(-12, 110, 124, 6);
  for (const place of [-7, 1, 9, 17, 26, 36, 64, 74, 83, 91, 99, 107]) {
    const x = place + random() * 3;
    const side = Math.abs(x - 50) / 50;
    d += short(move(tuft, { x, y: 111.5, turn: (50 - x) * 0.12, size: 1 + side + random() * 0.2 }));
  }
  pen.fill(p.leaf, d);
  pen.fill(p.deep, d, 0.55);
}

export default function sport(pen, random, p) {
  pen.on(0);
  glow(pen, p.sky, 50, 38, [66, 48, 32]);
  lightFans(pen, p);
  let stars = '';
  for (let i = 0; i < 14; i += 1) {
    const x = i * 7.2 + random() * 2.4;
    const y = random() * 21;
    if (Math.abs(x - 17) > 12 && Math.abs(x - 83) > 12) stars += star(x, y, 0.7 + random() * 0.9);
  }
  pen.fill(p.sun, stars, 0.9);

  pen.on(1);
  TOWERS.forEach((one) => tower(pen, p, one));
  gallery(pen, p, random);
  boards(pen, p, random);
  turf(pen, p);
  goal(pen, p);
  cup(pen, p, 95, 63.6);

  pen.on(2);
  ball(pen, p, random);
  keeper(pen, p, random);
  striker(pen, p, random);

  pen.on(3);
  const line = [-12, 0, 112, 3, 6];
  pen.line(p.deep, 0.5, rope(...line));
  const flags = ['', '', ''];
  for (let i = 1; i < 18; i += 1) {
    const [x, y] = onRope(...line, i / 18);
    flags[[0, 1, 0, 2][i % 4]] += poly([[x - 2.5, y], [x + 2.5, y], [x, y + 6]]);
  }
  [p.pop, p.light, p.pop2].forEach((color, i) => pen.fill(color, flags[i]));
  dog(pen, p, { x: 59.5, y: 88.6, size: 0.9 });
  grass(pen, p, random);
}
