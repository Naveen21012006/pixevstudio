import { memo, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import Art from './Art';
import { FORMATS, inkById, pageName } from '../../lib/design';
import { useFontVersion } from '../../lib/fitTitle';
import { layoutPiece } from '../../lib/layoutPiece';

gsap.registerPlugin(useGSAP);

const describe = (design, formatId) =>
  `${FORMATS[formatId].label} design for ${design.title.trim() || 'your event'}, ${design.when}, ${design.where}`;

function Sheet({ design, layout, live, sheetRef, label }) {
  const ink = inkById(design.ink);
  return (
    <div
      ref={sheetRef}
      role="img"
      aria-label={label}
      className="piece"
      style={{
        '--bg': ink.bg,
        '--fg': ink.fg,
        '--lh': layout.title.lineHeight,
        ...(live ? null : layout.sheet),
      }}
    >
      <div className="piece-art">
        <Art kind={design.art} seed={design.title.trim().toLowerCase()} ink={ink} />
      </div>
      <div className="piece-chrome">
        <i />
        <i />
        <i />
        <span>{pageName(design.title)}</span>
      </div>
      {layout.title.words.map((word, index) => (
        <span
          // Words are keyed by position so an edited word keeps its place.
          key={index}
          className="piece-word"
          style={live ? undefined : layout.words[index]}
        >
          {word.text}
        </span>
      ))}
      <span className="piece-meta piece-when">{design.when}</span>
      <span className="piece-meta piece-where">{design.where}</span>
      <span className="piece-btn">WhatsApp us</span>
    </div>
  );
}

// A still piece that fills the width of its parent.
export const Piece = memo(function Piece({ design, format }) {
  useFontVersion();
  const { w, h } = FORMATS[format];
  return (
    <div
      className="piece-box"
      style={{ aspectRatio: `${w} / ${h}`, '--u': `calc(100 * var(--cq) / ${w})` }}
    >
      <Sheet
        design={design}
        layout={layoutPiece(design, format)}
        label={describe(design, format)}
      />
    </div>
  );
});

// The hero piece: the same sheet, but a format change is animated. Not while the 3D
// piece covers it: that would keep the browser busy with something nobody can see.
export function LivePiece({ design, format, covered = false }) {
  const fontVersion = useFontVersion();
  const sheet = useRef(null);
  const shown = useRef(format);
  const layout = layoutPiece(design, format);

  useGSAP(
    () => {
      const words = sheet.current.querySelectorAll('.piece-word');
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const morph = shown.current !== format && !still && !covered;
      shown.current = format;

      const motion = morph
        ? { duration: 0.95, ease: 'expo.inOut', overwrite: true }
        : { duration: 0, overwrite: true };
      gsap.to(sheet.current, { ...layout.sheet, ...motion });
      words.forEach((word, index) => {
        gsap.to(word, {
          ...layout.words[index],
          ...motion,
          delay: morph ? index * 0.045 : 0,
        });
      });
    },
    { dependencies: [format, design.title, design.when, design.where, fontVersion] },
  );

  return (
    <div className="piece-stage" style={{ '--u': 'var(--cq)' }}>
      <Sheet
        live
        sheetRef={sheet}
        design={design}
        layout={layout}
        label={describe(design, format)}
      />
    </div>
  );
}
