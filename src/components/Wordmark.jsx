export default function Wordmark({ size = 'md', className = '' }) {
  const sizes = {
    sm: {
      pixel: 'text-xl sm:text-2xl tracking-tight',
      cursive: 'text-2xl sm:text-[1.7rem] -ml-0.5',
    },
    md: {
      pixel: 'text-2xl sm:text-3xl tracking-tight',
      cursive: 'text-3xl sm:text-4xl -ml-0.5',
    },
    lg: {
      pixel: 'text-4xl sm:text-5xl md:text-6xl tracking-tight',
      cursive: 'text-5xl sm:text-6xl md:text-[4.25rem] -ml-1',
    },
  };

  const current = sizes[size] || sizes.md;

  return (
    <span
      className={`inline-flex items-baseline select-none leading-none ${className}`}
      aria-label="Pixev Studio"
    >
      <span
        className={`font-pixel font-bold uppercase text-[#0A0A0A] ${current.pixel}`}
      >
        PIXEV
      </span>
      <span
        className={`font-cursive font-bold text-[#DC2626] leading-none ${current.cursive}`}
      >
        Studio
      </span>
    </span>
  );
}
