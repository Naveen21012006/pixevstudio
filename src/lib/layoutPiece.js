import { FORMATS } from './design';
import { fitTitle, lineWidth } from './fitTitle';

// Turns a design + format into plain numbers, kept as CSS variables so GSAP
// can tween every one of them in a single call.
export function layoutPiece(design, formatId) {
  const format = FORMATS[formatId];
  const title = fitTitle(design.title, format.box);
  const at = format.place(title.height);
  const details = Math.max(lineWidth(design.when), lineWidth(design.where), 0.01);
  return {
    title,
    sheet: {
      '--w': format.w,
      '--h': format.h,
      '--r': format.r,
      '--ax': at.art[0],
      '--ay': at.art[1],
      '--aw': at.art[2],
      '--ah': at.art[3],
      '--mx': at.when[0],
      '--my': at.when[1],
      '--nx': at.where[0],
      '--ny': at.where[1],
      '--ms': Math.min(at.meta, format.box.w / details),
      '--bx': at.btn[0],
      '--by': at.btn[1],
      '--bw': at.btn[2],
      '--bh': at.btn[3],
      '--bo': at.btn[4],
      '--co': at.chrome,
    },
    words: title.words.map((word) => ({
      '--x': at.title[0] + word.x,
      '--y': at.title[1] + word.y,
      '--s': title.size,
      '--wd': format.box.wdth,
    })),
  };
}
