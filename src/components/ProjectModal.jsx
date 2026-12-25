import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import Art from './piece/Art';
import { inkById } from '../lib/design';

export default function ProjectModal({ project, onClose, onEnquire }) {
  const dialog = useRef(null);
  // Keep the last project on screen while the dialog animates away.
  const [shown, setShown] = useState(project);
  if (project && project !== shown) setShown(project);

  useEffect(() => {
    const el = dialog.current;
    if (project && !el.open) {
      el.showModal();
      el.scrollTop = 0;
    }
    if (!project && el.open) el.close();
  }, [project]);

  return (
    <dialog
      ref={dialog}
      className="sheet"
      aria-labelledby="project-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialog.current) onClose();
      }}
    >
      {shown && (
        <div className="sm:grid sm:grid-cols-[2fr_3fr]">
          <div className="sticky top-0 z-10 col-span-full flex h-0 justify-end">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="m-3 grid h-11 w-11 shrink-0 place-items-center bg-white text-black hover:bg-blush focus-visible:outline-offset-[-6px]"
            >
              <X aria-hidden="true" />
            </button>
          </div>
          <div className="relative aspect-video sm:aspect-auto">
            <div className="absolute inset-0">
              {shown.image ? (
                <picture className="contents">
                  {shown.imageTall && (
                    <source media="(min-width: 640px)" srcSet={shown.imageTall} />
                  )}
                  <img
                    src={shown.image}
                    alt=""
                    className="h-full w-full bg-black object-cover object-left-top"
                  />
                </picture>
              ) : (
                <Art kind={shown.art} seed={shown.id} ink={inkById(shown.ink)} />
              )}
            </div>
          </div>
          <div className="p-6 sm:p-8 sm:pt-12 lg:p-10 lg:pt-14">
            <h2 id="project-title" className="heading !text-[clamp(2rem,1.6rem+2vw,3.25rem)]">
              {shown.name}
            </h2>
            <p className="mt-2 text-lg text-soft">
              {shown.sample
                ? `${shown.what}. This is a sample, not a client's project. A job like this takes about ${shown.days}.`
                : `${shown.what} for ${shown.client}, ${shown.year}.${shown.days && ` Done in ${shown.days}.`}`}
            </p>
            <p className="mt-6 max-w-[62ch] text-lg">{shown.summary}</p>

            <div className="mt-8 grid gap-6">
              <div>
                <h3 className="font-bold">
                  {shown.sample ? 'What you would get' : 'What we delivered'}
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-red">
                  {shown.deliverables.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-bold">
                  {shown.sample ? 'What we would use' : 'Made with'}
                </h3>
                <p className="mt-2">{shown.tools.join(', ')}</p>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap gap-3">
              <button
                type="button"
                className="btn btn-red"
                onClick={() => {
                  // Closed here and now: an open dialog would not let go of the focus.
                  dialog.current.close();
                  onEnquire({
                    source: 'project',
                    note: `I'd like something like your ${shown.name} ${shown.sample ? 'sample' : 'project'} (${shown.what}).`,
                  });
                }}
              >
                Ask for something like this
              </button>
              {shown.liveUrl && (
                <a
                  href={shown.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-black"
                >
                  Visit the site
                  <ArrowUpRight aria-hidden="true" className="h-5 w-5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
