import { AtSign } from 'lucide-react';
import Wordmark from './Wordmark';

const FOOTER_LINKS = [
  { label: 'Work', href: '#work' },
  { label: 'Services', href: '#services' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Process', href: '#process' },
  { label: 'Contact', href: '#contact' },
];

export default function Footer() {
  return (
    <footer className="bg-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-8 border-b border-[#E5E5E5]">
          <div className="space-y-2">
            <a href="#top" className="inline-flex items-center gap-2.5">
              <img
                src="/logo.png"
                alt="Pixev Studio mark"
                className="w-8 h-8 object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
              <Wordmark size="md" />
            </a>
            <p className="text-sm text-[#525252]">
              Pixel + Code, built to ship.
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-6 text-sm font-medium text-[#0A0A0A]"
          >
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-[#DC2626] transition-colors"
              >
                {link.label}
              </a>
            ))}
            <a
              href="https://instagram.com/pixevstudio"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#DC2626] hover:text-[#B91C1C]"
            >
              <AtSign className="w-4 h-4" />
              @pixevstudio
            </a>
          </nav>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#525252]">
          <p>© 2026 Pixev Studio. Built with React &amp; Vite.</p>
          <p>Erode, Tamil Nadu • pixevstudio.vercel.app</p>
        </div>
      </div>
    </footer>
  );
}
