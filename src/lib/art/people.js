import { curve, move, oval, roundRect } from './kit.js';

// People seen from behind, for the crowds in front of a stage or a stall. (x, y)
// is the middle of the head. At size 1 a head is about 7 wide and 8 high.
//
//   hair     'short', 'bun', 'plait' or 'cap'
//   top      the colour of the shirt or blouse
//   sari     the colour of a sari over it, or nothing
//   flowers  jasmine in the hair, for a bun or a plait
export function fromBehind(
  pen,
  p,
  { x, y, size = 1, hair = 'short', top = p.strong, sari, flowers = false, cap = p.pop2, skin = p.brown },
) {
  const put = (d) => move(d, { x, y, size });

  // Shoulders and back, down past the edge of the board.
  pen.fill(
    top,
    put(
      'M-1.6 5C-1.9 6.3 -3 6.9 -4.7 7.4C-6.8 8 -7.6 9.4 -7.8 11.6L-8.4 44L8.4 44L7.8 11.6C7.6 9.4 6.8 8 4.7 7.4C3 6.9 1.9 6.3 1.6 5Z',
    ),
  );
  if (sari) {
    // Over her left shoulder and straight down her back, with a gold edge.
    pen.fill(sari, put('M-7.5 9.6C-6.9 8.2 -5.6 7.6 -4.2 7.2C-3 6.8 -2 6.4 -1.7 5.8C0.2 12 1.4 24 1.8 44L-8.4 44Z'));
    pen.line(p.gold, 0.8 * size, put('M-1.7 6C0.2 12 1.4 24 1.8 44'));
    pen.line(p.deep, 0.28 * size, put('M-4 8C-2.8 14 -2 26 -1.8 44M-6 9C-5.2 16 -4.8 28 -4.8 44'), 0.45);
  }

  pen.fill(
    skin,
    put(
      roundRect(-1.55, 1.6, 3.1, 5.4, [0, 0, 1.5, 1.5]) +
        oval(-3.35, 0.7, 0.8, 1.15) +
        oval(3.35, 0.7, 0.8, 1.15),
    ),
  );

  if (hair === 'short' || hair === 'cap') {
    pen.fill(
      p.deep,
      put(
        'M-3.3 0.2C-3.7 -3.2 -2.2 -4.5 0 -4.5C2.2 -4.5 3.7 -3.2 3.3 0.2C3.2 1.5 2.7 2.6 2 3.2C0.8 3.6 -0.8 3.6 -2 3.2C-2.7 2.6 -3.2 1.5 -3.3 0.2Z',
      ),
    );
  }
  if (hair === 'cap') {
    pen.fill(cap, put('M-3.6 -0.2C-3.9 -3.6 -2.3 -4.9 0 -4.9C2.3 -4.9 3.9 -3.6 3.6 -0.2C1.4 0.3 -1.4 0.3 -3.6 -0.2Z'));
    pen.fill(p.deep, put('M-1.2 0.1C-1.1 -1.5 1.1 -1.5 1.2 0.1Z'));
    pen.dot(cap, x, y - 4.8 * size, 0.45 * size);
  }
  if (hair === 'bun' || hair === 'plait') {
    pen.fill(
      p.deep,
      put(
        'M-3.45 0C-3.9 -3.2 -2.3 -4.6 0 -4.6C2.3 -4.6 3.9 -3.2 3.45 0C3.2 2 2 3.3 0 3.4C-2 3.3 -3.2 2 -3.45 0Z',
      ),
    );
    // The parting, seen from the back of the head.
    pen.line(p.umber, 0.3 * size, put('M0 -4.3C0.1 -3.4 0.1 -2.6 0 -1.6'));
  }
  if (hair === 'bun') {
    // Jasmine goes all the way round the bun, with a row of orange inside it.
    if (flowers) pen.fill(p.light, put(ringOf(13, 0, 2.1, 2.35, 0.8)));
    pen.dot(p.deep, x, y + 2.1 * size, (flowers ? 1.75 : 2.1) * size);
    if (flowers) pen.fill(p.gold, put(ringOf(8, 0, 2.1, 1.15, 0.5)));
    else pen.line(p.umber, 0.3 * size, put('M-1.2 2.6C-1.1 1.2 0.6 0.8 1.2 2'));
  }
  if (hair === 'plait') {
    const links = [
      [0, 3.6, 1.35],
      [0.1, 5.7, 1.3],
      [-0.1, 7.7, 1.2],
      [0.1, 9.6, 1.1],
      [-0.05, 11.4, 1],
      [0.05, 13, 0.85],
    ];
    if (flowers) {
      // Strings of jasmine pinned at the top of the plait, hanging beside it.
      pen.beads(p.light, 1.45 * size, 1.25 * size, put(curve([[-1.5, 2.4], [-2.3, 4.6], [-2.1, 8.6]])));
      pen.beads(p.light, 1.45 * size, 1.25 * size, put(curve([[1.5, 2.4], [2.3, 4.4], [2.2, 6.8]])));
    }
    pen.fill(p.deep, put(links.map(([cx, cy, r]) => oval(cx, cy, r * 1.05, r * 1.15)).join('')));
    pen.dot(p.pop2, x, y + 14.2 * size, 0.95 * size);
  }
}

function ringOf(count, cx, cy, r, dot) {
  let d = '';
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2;
    d += oval(cx + Math.cos(a) * r, cy + Math.sin(a) * r, dot);
  }
  return d;
}

// One raised arm with an open hand, seen from behind. (x, y) is the shoulder,
// (hx, hy) the hand. right: the arm on the right of the head, so its thumb is on
// the left.
export function raisedArm(pen, p, { x, y, hx, hy, size = 1, right = false, sleeve = p.strong, skin = p.brown }) {
  const mx = x + (hx - x) * 0.42;
  const my = y + (hy - y) * 0.42;
  const turn = (Math.atan2(hy - y, hx - x) * 180) / Math.PI + 90;
  pen.line(skin, 2 * size, `M${x} ${y}L${hx} ${hy}`);
  pen.line(sleeve, 3.2 * size, `M${x} ${y}L${mx} ${my}`);
  pen.fill(
    skin,
    move(
      roundRect(-1.35, -1.6, 2.7, 3, 1.1) +
        roundRect(-1.4, -3.7, 0.62, 3, 0.31) +
        roundRect(-0.68, -4.2, 0.62, 3.4, 0.31) +
        roundRect(0.05, -4.1, 0.62, 3.4, 0.31) +
        roundRect(0.76, -3.6, 0.62, 3, 0.31),
      { x: hx, y: hy, turn, size },
    ),
  );
  pen.line(skin, 0.75 * size, move('M1.1 0.4L2.4 -0.9', { x: hx, y: hy, turn, size, flip: right }));
}

// Both arms up, holding a phone that films the stage. (x, y) is the middle of the
// head, (px, py) the middle of the phone. Draw it before fromBehind().
export function filming(pen, p, { x, y, px, py, size = 1, sleeve = p.strong, skin = p.brown, screen = p.mid }) {
  const at = (n) => Math.round(n * 100) / 100;
  [-1, 1].forEach((side) => {
    const sx = at(x + side * 6.2 * size);
    const sy = at(y + 9.6 * size);
    const ex = at(px + side * 5.6 * size);
    const ey = at((py + y) / 2 + 3.2 * size);
    const hx = at(px + side * 2.2 * size);
    const hy = at(py + 1.6 * size);
    pen.line(skin, 1.9 * size, `M${ex} ${ey}L${hx} ${hy}`);
    pen.line(sleeve, 3.3 * size, `M${sx} ${sy}L${ex} ${ey}`);
  });
  pen.fill(p.deep, move(roundRect(-2.3, -3.8, 4.6, 7.6, 0.7), { x: px, y: py, size }));
  pen.fill(screen, move(roundRect(-1.85, -3.2, 3.7, 6.2, 0.3), { x: px, y: py, size }));
  pen.fill(
    skin,
    move(
      [-1, 1]
        .map((side) =>
          [0.2, 1.35, 2.5].map((dy) => roundRect(side * 2.35 - 0.75, dy - 0.45, 1.5, 0.95, 0.45)).join(''),
        )
        .join(''),
      { x: px, y: py, size },
    ),
  );
}
