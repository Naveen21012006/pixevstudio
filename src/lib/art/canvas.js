import { artShapes } from './index.js';

const ALL_LAYERS = [0, 1, 2, 3];

// Paints a picture into a box on a canvas, cropped from its centre, exactly as
// the SVG version does. Pass `layers` to paint only some of its layers, and
// `bleed` to let it run that far past the box.
export function paintArt(
  ctx,
  { kind, seed, ink },
  x,
  y,
  w,
  h,
  { layers = ALL_LAYERS, bleed = 0 } = {},
) {
  const scale = Math.max(w, h) / 100;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - bleed, y - bleed, w + bleed * 2, h + bleed * 2);
  ctx.clip();
  ctx.translate(x + w / 2 - 50 * scale, y + h / 2 - 50 * scale);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  artShapes(kind, seed, ink).forEach((shape) => {
    if (!layers.includes(shape.layer)) return;
    ctx.globalAlpha = shape.opacity ?? 1;
    if (shape.r !== undefined) {
      ctx.beginPath();
      ctx.arc(shape.cx, shape.cy, shape.r, 0, Math.PI * 2);
      ctx.fillStyle = shape.fill;
      ctx.fill();
    } else if (shape.stroke) {
      ctx.strokeStyle = shape.stroke;
      ctx.lineWidth = shape.width;
      ctx.setLineDash(shape.dash ? [0, shape.dash] : []);
      ctx.stroke(new Path2D(shape.d));
    } else {
      ctx.fillStyle = shape.fill;
      ctx.fill(new Path2D(shape.d));
    }
  });
  ctx.restore();
}
