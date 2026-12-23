import { memo, useMemo } from 'react';
import { artShapes } from '../../lib/art';

const LAYERS = [0, 1, 2, 3];

function Shape({ shape }) {
  if (shape.r !== undefined) {
    return (
      <circle
        cx={shape.cx}
        cy={shape.cy}
        r={shape.r}
        fill={shape.fill}
        opacity={shape.opacity}
      />
    );
  }
  if (shape.stroke) {
    return (
      <path
        d={shape.d}
        fill="none"
        stroke={shape.stroke}
        strokeWidth={shape.width}
        strokeDasharray={shape.dash ? `0 ${shape.dash}` : undefined}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={shape.opacity}
      />
    );
  }
  return <path d={shape.d} fill={shape.fill} opacity={shape.opacity} />;
}

// A sample picture as SVG. Its layers are separate groups, so they can slide
// against each other (see .tilt in index.css).
function Art({ kind, seed, ink }) {
  const layers = useMemo(() => {
    const shapes = artShapes(kind, seed, ink);
    return LAYERS.map((layer) => shapes.filter((shape) => shape.layer === layer));
  }, [kind, seed, ink]);

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid slice"
      className="drawing block h-full w-full"
      style={{ background: ink.art.sky[0] }}
      aria-hidden="true"
    >
      {layers.map((shapes, layer) => (
        <g key={LAYERS[layer]} data-layer={layer}>
          {shapes.map((shape, index) => (
            <Shape key={index} shape={shape} />
          ))}
        </g>
      ))}
    </svg>
  );
}

export default memo(Art);
