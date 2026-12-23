// Drawing tools for the sample pictures. Everything is drawn on a 100 x 100
// board as plain shapes, so the same picture works as SVG on the page and on a
// canvas for the 3D objects.
//
// A picture has four layers. In 3D they are stacked like cut paper:
//   0  backdrop, fills the whole board
//   1  behind the subject
//   2  the subject
//   3  in front

const round = (value) => Math.round(value * 100) / 100;
const at = (x, y) => `${round(x)} ${round(y)}`;
const rad = (degrees) => (degrees * Math.PI) / 180;

// The same words always give the same numbers, so a design never changes by
// itself, but typing a different name changes the details.
export function seededRandom(text) {
  let h = 2166136261;
  for (const char of text) {
    h ^= char.codePointAt(0);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

export function createPen() {
  const shapes = [];
  let layer = 0;
  const add = (shape, opacity) =>
    shapes.push(opacity === undefined ? { layer, ...shape } : { layer, ...shape, opacity });
  return {
    shapes,
    on(next) {
      layer = next;
    },
    fill(color, d, opacity) {
      add({ d, fill: color }, opacity);
    },
    line(color, width, d, opacity) {
      add({ d, stroke: color, width }, opacity);
    },
    // Round dots along a path: bulbs, beads, flower strings, halftone rows.
    beads(color, size, gap, d, opacity) {
      add({ d, stroke: color, width: size, dash: gap }, opacity);
    },
    dot(color, cx, cy, r, opacity) {
      add({ cx: round(cx), cy: round(cy), r: round(r), fill: color }, opacity);
    },
  };
}

// ---- Paths. Only M, L, C, Q and Z, always absolute, so move() works on them.
// Join several with + to draw them as one shape. ----

export const poly = (points, close = true) =>
  points.map(([x, y], index) => `${index ? 'L' : 'M'}${at(x, y)}`).join('') +
  (close ? 'Z' : '');

export const rect = (x, y, w, h) =>
  poly([
    [x, y],
    [x + w, y],
    [x + w, y + h],
    [x, y + h],
  ]);

const K = 0.5523;

// r is one radius, or [top left, top right, bottom right, bottom left].
export function roundRect(x, y, w, h, r) {
  const [a, b, c, d] = Array.isArray(r) ? r : [r, r, r, r];
  const k = 1 - K;
  return (
    `M${at(x + a, y)}L${at(x + w - b, y)}` +
    `C${at(x + w - b * k, y)} ${at(x + w, y + b * k)} ${at(x + w, y + b)}` +
    `L${at(x + w, y + h - c)}` +
    `C${at(x + w, y + h - c * k)} ${at(x + w - c * k, y + h)} ${at(x + w - c, y + h)}` +
    `L${at(x + d, y + h)}` +
    `C${at(x + d * k, y + h)} ${at(x, y + h - d * k)} ${at(x, y + h - d)}` +
    `L${at(x, y + a)}` +
    `C${at(x, y + a * k)} ${at(x + a * k, y)} ${at(x + a, y)}Z`
  );
}

export const oval = (cx, cy, rx, ry = rx) =>
  `M${at(cx + rx, cy)}` +
  `C${at(cx + rx, cy + ry * K)} ${at(cx + rx * K, cy + ry)} ${at(cx, cy + ry)}` +
  `C${at(cx - rx * K, cy + ry)} ${at(cx - rx, cy + ry * K)} ${at(cx - rx, cy)}` +
  `C${at(cx - rx, cy - ry * K)} ${at(cx - rx * K, cy - ry)} ${at(cx, cy - ry)}` +
  `C${at(cx + rx * K, cy - ry)} ${at(cx + rx, cy - ry * K)} ${at(cx + rx, cy)}Z`;

// Angles are in degrees: 0 points right, 90 down, -90 up.
export const spot = (cx, cy, r, angle, ry = r) => [
  cx + Math.cos(rad(angle)) * r,
  cy + Math.sin(rad(angle)) * ry,
];

function arcSteps(cx, cy, rx, ry, from, to) {
  const count = Math.max(1, Math.ceil(Math.abs(to - from) / 60));
  const step = (to - from) / count;
  const k = (4 / 3) * Math.tan(rad(step) / 4);
  let d = '';
  for (let i = 0; i < count; i += 1) {
    const a = rad(from + i * step);
    const b = rad(from + (i + 1) * step);
    d +=
      `C${at(cx + rx * (Math.cos(a) - k * Math.sin(a)), cy + ry * (Math.sin(a) + k * Math.cos(a)))} ` +
      `${at(cx + rx * (Math.cos(b) + k * Math.sin(b)), cy + ry * (Math.sin(b) - k * Math.cos(b)))} ` +
      `${at(cx + rx * Math.cos(b), cy + ry * Math.sin(b))}`;
  }
  return d;
}

// An open arc, for pen.line. Give ry for part of an oval.
export const arc = (cx, cy, r, from, to, ry = r) =>
  `M${at(...spot(cx, cy, r, from, ry))}${arcSteps(cx, cy, r, ry, from, to)}`;

// A slice of a ring. With inner = 0 it is a sun ray or a slice of pie.
export const wedge = (cx, cy, inner, outer, from, to) =>
  `M${at(...spot(cx, cy, outer, from))}${arcSteps(cx, cy, outer, outer, from, to)}` +
  `L${at(...spot(cx, cy, inner, to))}` +
  (inner ? arcSteps(cx, cy, inner, inner, to, from) : '') +
  'Z';

// The part of a disc between two heights: stripes on planets, balls, pots.
export function slice(cx, cy, r, top, bottom) {
  const angle = (y) => (Math.asin(Math.max(-1, Math.min(1, (y - cy) / r))) * 180) / Math.PI;
  const a = angle(top);
  const b = angle(bottom);
  return (
    `M${at(...spot(cx, cy, r, a))}${arcSteps(cx, cy, r, r, a, b)}` +
    `L${at(...spot(cx, cy, r, 180 - b))}${arcSteps(cx, cy, r, r, 180 - b, 180 - a)}Z`
  );
}

// A smooth line through every point.
export function curve(points, closed = false) {
  const count = points.length;
  const get = (i) =>
    closed ? points[(i + count) % count] : points[Math.max(0, Math.min(count - 1, i))];
  let d = `M${at(...points[0])}`;
  for (let i = 0; i < (closed ? count : count - 1); i += 1) {
    const [p0, p1, p2, p3] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
    d +=
      `C${at(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)} ` +
      `${at(p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)} ${at(...p2)}`;
  }
  return d + (closed ? 'Z' : '');
}

// A leaf or petal growing from (x, y) towards an angle. belly is where it is
// widest, from 0 (base) to 1 (tip). bend curls it to one side.
export function petal(x, y, angle, length, width, belly = 0.5, bend = 0) {
  const c = Math.cos(rad(angle));
  const s = Math.sin(rad(angle));
  const p = (along, across) => at(x + along * c - across * s, y + along * s + across * c);
  const a = length * belly;
  const w = width / 2 / 0.75;
  return (
    `M${p(0, 0)}C${p(a * 0.55, -w + bend * 0.4)} ${p(a * 1.25, -w + bend)} ${p(length, bend)}` +
    `C${p(a * 1.25, w + bend)} ${p(a * 0.55, w + bend * 0.4)} ${p(0, 0)}Z`
  );
}

// A petal with a round end.
export function roundPetal(x, y, angle, length, width) {
  const c = Math.cos(rad(angle));
  const s = Math.sin(rad(angle));
  const p = (along, across) => at(x + along * c - across * s, y + along * s + across * c);
  const w = width / 2;
  return (
    `M${p(0, 0)}C${p(length * 0.3, -w * 0.5)} ${p(length * 0.42, -w)} ${p(length - w * 0.9, -w)}` +
    `C${p(length - w * 0.2, -w)} ${p(length, -w * 0.5)} ${p(length, 0)}` +
    `C${p(length, w * 0.5)} ${p(length - w * 0.2, w)} ${p(length - w * 0.9, w)}` +
    `C${p(length * 0.42, w)} ${p(length * 0.3, w * 0.5)} ${p(0, 0)}Z`
  );
}

export function star(cx, cy, r, points = 4, inner = 0.28, turn = -90) {
  const list = [];
  for (let i = 0; i < points * 2; i += 1) {
    list.push(spot(cx, cy, i % 2 ? r * inner : r, turn + (i * 180) / points));
  }
  return poly(list);
}

// A string hanging between two points, and a point along it (t from 0 to 1).
export const rope = (x1, y1, x2, y2, sag) =>
  `M${at(x1, y1)}Q${at((x1 + x2) / 2, (y1 + y2) / 2 + sag * 2)} ${at(x2, y2)}`;

export const onRope = (x1, y1, x2, y2, sag, t) => {
  const u = 1 - t;
  return [
    u * u * x1 + 2 * u * t * ((x1 + x2) / 2) + t * t * x2,
    u * u * y1 + 2 * u * t * ((y1 + y2) / 2 + sag * 2) + t * t * y2,
  ];
};

// Moves a path: grow it, turn it (degrees), mirror it, then put it at (x, y).
// Draw a thing once around 0,0 and place it as often as you like.
export function move(d, { x = 0, y = 0, turn = 0, size = 1, flip = false } = {}) {
  const c = Math.cos(rad(turn)) * size;
  const s = Math.sin(rad(turn)) * size;
  return d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => {
    const px = flip ? -Number(a) : Number(a);
    const py = Number(b);
    return at(x + px * c - py * s, y + px * s + py * c);
  });
}

// ---- Things most pictures share ----

// Bands of colour glowing out from one point, like a printed sunset. Radii go
// from the largest band to the smallest.
export function glow(pen, colors, cx, cy, radii) {
  pen.fill(colors[0], rect(-12, -12, 124, 124));
  radii.forEach((r, index) => {
    pen.dot(colors[Math.min(index + 1, colors.length - 1)], cx, cy, r);
  });
}

// Rows of dots that shrink from the bottom up (or top down), as in newsprint.
export function halftone(pen, color, { x, y, w, rows = 5, gap = 2.4, size = 1.9, up = true, opacity }) {
  for (let row = 0; row < rows; row += 1) {
    const amount = 1 - row / rows;
    const line = up ? y - row * gap * 0.87 : y + row * gap * 0.87;
    const shift = row % 2 ? gap / 2 : 0;
    pen.beads(
      color,
      round(size * amount),
      gap,
      poly(
        [
          [x + shift, line],
          [x + w, line],
        ],
        false,
      ),
      opacity,
    );
  }
}
