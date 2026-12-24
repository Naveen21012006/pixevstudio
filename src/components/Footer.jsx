import { STUDIO, instagramUrl, whatsappUrl } from '../data/studio';

const LINKS = [
  { label: 'What we make', href: '#what-we-make' },
  { label: 'Work', href: '#work' },
  { label: 'Prices', href: '#pricing' },
  { label: 'How it works', href: '#process' },
  { label: 'Start a project', href: '#contact' },
];

const YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="on-dark bg-black py-14 text-white">
      <div className="shell flex flex-wrap items-end justify-between gap-x-16 gap-y-10">
        <a href="#top" aria-label="Pixev Studio, back to top" className="flex flex-wrap items-center gap-6">
          <img
            src="/brand/mark.png"
            alt=""
            width="261"
            height="240"
            loading="lazy"
            className="h-20 w-auto sm:h-24"
          />
          <img
            src="/brand/pixev-studio.png"
            alt=""
            width="800"
            height="297"
            loading="lazy"
            className="h-16 w-auto invert sm:h-20"
          />
        </a>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-7 gap-y-1">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="py-2 font-medium decoration-red decoration-[3px] underline-offset-8 hover:underline"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
      <div className="shell mt-12 flex flex-wrap justify-between gap-x-10 gap-y-2 text-blush-deep">
        <p>
          © {YEAR} {STUDIO.name}, {STUDIO.city}
        </p>
        <p className="flex flex-wrap gap-x-6 gap-y-2">
          {STUDIO.email && (
            <a className="link" href={`mailto:${STUDIO.email}`}>
              {STUDIO.email}
            </a>
          )}
          <a className="link" href={whatsappUrl()} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
          <a className="link" href={instagramUrl} target="_blank" rel="noopener noreferrer">
            Instagram
          </a>
        </p>
      </div>
    </footer>
  );
}
