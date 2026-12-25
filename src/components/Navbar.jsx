import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import Wordmark from './Wordmark';

const NAV_LINKS = [
  { label: 'What we make', href: '#what-we-make' },
  { label: 'Work', href: '#work' },
  { label: 'Prices', href: '#pricing' },
  { label: 'How it works', href: '#process' },
];

export default function Navbar() {
  // The menu may have been opened before the script was there, see index.html.
  const [open, setOpen] = useState(
    () => globalThis.document?.getElementById('mobile-menu')?.dataset.open === 'true',
  );
  const header = useRef(null);
  const toggle = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      toggle.current?.focus();
    };
    const onOutside = ({ target }) => {
      if (target !== document && !header.current.contains(target)) setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onOutside);
    document.addEventListener('focusin', onOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onOutside);
      document.removeEventListener('focusin', onOutside);
    };
  }, [open]);

  return (
    <header
      ref={header}
      onClick={(event) => event.target.closest('a') && setOpen(false)}
      className="sticky top-0 z-40 bg-white"
    >
      <div className="shell flex h-[4.5rem] items-center justify-between gap-3 sm:gap-6">
        <a href="#top" aria-label="Pixev Studio, back to top" className="min-w-0 py-1 max-[359px]:[&_img+img]:hidden">
          <Wordmark />
        </a>

        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="py-2 font-medium decoration-red decoration-[3px] underline-offset-8 hover:underline"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a href="#contact" className="btn btn-red !min-h-[2.75rem] whitespace-nowrap !px-4 sm:!px-5">
            Start a project
          </a>
          <button
            ref={toggle}
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="-mr-2 grid h-11 w-11 place-items-center lg:hidden"
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        data-open={open}
        className="fold absolute inset-x-0 top-full bg-white shadow-[0_24px_40px_rgb(74_6_19/0.25)] lg:hidden"
      >
        <div>
          <nav
            aria-label="Main, mobile"
            className="shell flex max-h-[calc(100svh-4.5rem)] flex-col overflow-y-auto pb-6 pt-2"
          >
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="subheading py-3">
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
