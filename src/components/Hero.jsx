import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Sparkles } from 'lucide-react';
import Wordmark from './Wordmark';

const STATS = [
  '2 Creators',
  '4-Day Turnaround',
  '₹0 Hosting Setup (Vercel)',
  'Web + Visuals',
];

export default function Hero() {
  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-[#0A0A0A] bg-white"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 border border-[#0A0A0A] bg-[#F6F6F6] px-3.5 py-1.5 text-xs font-medium uppercase tracking-widest text-[#0A0A0A]">
              <span className="w-2 h-2 rounded-full bg-[#DC2626]" />
              Two-Person Web &amp; Design Studio • Erode, Tamil Nadu
            </div>

            <div>
              <Wordmark size="lg" />
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-[#0A0A0A] leading-[1.08]">
              Sharp Posters. Fast Websites. Built to Ship.
            </h1>

            <p className="text-base sm:text-lg text-[#525252] max-w-xl leading-relaxed">
              We help businesses, events, and creators launch complete digital
              identities—pairing custom web development with bold visual design
              under one roof.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#work"
                className="inline-flex items-center gap-2 bg-[#0A0A0A] hover:bg-[#DC2626] text-white font-medium text-sm sm:text-base px-6 py-3.5 transition-colors"
              >
                View Our Work
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#pricing"
                className="inline-flex items-center gap-2 border border-[#0A0A0A] bg-white hover:border-[#DC2626] hover:bg-[#DC2626] hover:text-white text-[#0A0A0A] font-medium text-sm sm:text-base px-6 py-3.5 transition-colors"
              >
                See Pricing
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </motion.div>

          {/* Right Column: Asymmetric Stacked Studio Mockup */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' }}
            className="lg:col-span-5 relative"
          >
            <div className="relative mx-auto max-w-md lg:max-w-none">
              {/* Back Card: Responsive Website Preview */}
              <motion.div
                whileHover={{ y: -4, rotate: -0.5 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                className="border border-[#0A0A0A] bg-[#F6F6F6] p-4 sm:p-5"
              >
                <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3 mb-4">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#0A0A0A]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E5E5E5] border border-[#0A0A0A]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626]" />
                  </div>
                  <span className="text-[11px] font-mono text-[#525252]">
                    pixevstudio.vercel.app
                  </span>
                </div>
                <div className="space-y-3 bg-white border border-[#E5E5E5] p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-widest text-[#DC2626]">
                      Web Build
                    </span>
                    <span className="text-[11px] text-[#525252]">99/100 Lighthouse</span>
                  </div>
                  <div className="font-display text-lg font-bold text-[#0A0A0A]">
                    Responsive Landing &amp; Web Apps
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div className="h-12 bg-[#F6F6F6] border border-[#E5E5E5]" />
                    <div className="h-12 bg-[#F6F6F6] border border-[#E5E5E5]" />
                    <div className="h-12 bg-[#0A0A0A]" />
                  </div>
                </div>
              </motion.div>

              {/* Front Overlapping Card: Custom Event Poster */}
              <motion.div
                whileHover={{ y: -6, rotate: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                className="mt-4 sm:-mt-8 sm:ml-12 border border-[#0A0A0A] bg-[#0A0A0A] text-white p-5 relative z-10"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#DC2626]">
                    <Sparkles className="w-3.5 h-3.5" />
                    Poster &amp; Visual Kit
                  </span>
                  <span className="text-[11px] text-neutral-400">Print + Social</span>
                </div>
                <div className="font-display text-xl font-bold leading-snug">
                  SYMPOSIUM &amp; BRAND LAUNCH PACKS
                </div>
                <p className="text-xs text-neutral-300 mt-2">
                  High-contrast typography, QR standees, and Instagram carousels
                  matched to your site.
                </p>
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Micro-Stats Bar */}
        <div className="mt-14 pt-6 border-t border-[#E5E5E5] grid grid-cols-2 md:grid-cols-4 gap-4">
          {STATS.map((stat) => (
            <div
              key={stat}
              className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-[#0A0A0A]"
            >
              <span className="w-1.5 h-1.5 bg-[#DC2626] shrink-0" />
              <span>{stat}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
