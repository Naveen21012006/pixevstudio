import { useEffect, useRef, useState } from 'react';
import Art from './piece/Art';
import { inkById } from '../lib/design';
import { fitTitle, useFontVersion } from '../lib/fitTitle';
import { SHAPES } from '../lib/coverShapes';
import { whenNear } from '../lib/whenNear';

// The drawn picture is a few hundred shapes, so it is added when it is needed.
function CoverArt(props) {
  const box = useRef(null);
  const [near, setNear] = useState(false);
  // The cover itself: the browser doesn't look inside one that is off the screen (index.css).
  useEffect(() => whenNear(box.current.closest('.cover'), '100%', () => setNear(true)), []);
  return (
    <span ref={box} className="block h-full" style={{ background: props.ink.art.sky[1] }}>
      {near && <Art {...props} />}
    </span>
  );
}

export default function Cover({ project }) {
  useFontVersion();
  const shape = SHAPES[project.category];

  if (project.image) {
    return (
      <span className="cover bg-black" style={{ aspectRatio: `${shape.w} / ${shape.h}` }}>
        <img
          src={project.image}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover"
        />
      </span>
    );
  }

  const ink = inkById(project.ink);
  const title = fitTitle(project.name, shape.box);
  const [ax, ay, aw, ah] = shape.art;
  const u = `calc(100 * var(--cq) / ${shape.w})`;
  return (
    <span
      className="cover"
      style={{ aspectRatio: `${shape.w} / ${shape.h}`, background: ink.bg, color: ink.fg }}
      aria-hidden="true"
    >
      <span
        className="absolute overflow-hidden"
        style={{
          left: `calc(${ax} * ${u})`,
          top: `calc(${ay} * ${u})`,
          width: `calc(${aw} * ${u})`,
          height: `calc(${ah} * ${u})`,
        }}
      >
        <CoverArt kind={project.art} seed={project.id} ink={ink} />
      </span>
      {title.words.map((word, index) => (
        <span
          key={index}
          className="piece-word absolute"
          style={{
            '--u': u,
            '--x': shape.title[0] + word.x,
            // Titles sit on the bottom edge, so `title` gives the baseline corner.
            '--y': shape.title[1] - title.height + word.y,
            '--s': title.size,
            '--wd': shape.box.wdth,
            '--lh': title.lineHeight,
          }}
        >
          {word.text}
        </span>
      ))}
    </span>
  );
}
