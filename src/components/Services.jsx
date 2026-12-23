import { motion } from 'framer-motion';
import { Code2, Layers } from 'lucide-react';

const SERVICES = [
  {
    number: '01',
    title: 'Web Development',
    icon: Code2,
    description:
      'Fast, mobile-first landing pages, multi-page business websites, dynamic sites with admin/CMS panels, and full-stack web applications with authentication, databases, and WhatsApp/contact integrations.',
    highlights: [
      'React + Vite + Tailwind CSS',
      'Admin / CMS & Auth Dashboards',
      'WhatsApp, Maps & Payment Integrations',
      'Zero-cost Vercel Deployment',
    ],
  },
  {
    number: '02',
    title: 'Posters & Visual Design',
    icon: Layers,
    description:
      'Event & symposium posters, Instagram carousels and story creatives, brand flyers, QR standee designs, and cohesive launch campaign packs tailored to match your website.',
    highlights: [
      'Event & Symposium Poster Kits',
      'Instagram Carousels & Stories',
      'Brand Flyers & QR Standees',
      'Print-Ready CMYK + Web Exports',
    ],
  },
];

export default function Services() {
  return (
    <section id="services" className="border-b border-[#0A0A0A] bg-white py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#DC2626] mb-2">
            What We Do
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0A0A0A]">
            Two Core Pillars. One Cohesive Launch.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {SERVICES.map((service, index) => {
            const Icon = service.icon;
            return (
              <motion.div
                key={service.number}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="border border-[#0A0A0A] bg-[#F6F6F6] p-7 sm:p-9 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-display text-sm font-bold tracking-widest text-[#DC2626]">
                      {service.number}
                    </span>
                    <div className="w-10 h-10 border border-[#0A0A0A] bg-white flex items-center justify-center">
                      <Icon className="w-5 h-5 text-[#0A0A0A]" />
                    </div>
                  </div>

                  <h3 className="font-display text-2xl font-bold text-[#0A0A0A] mb-3">
                    {service.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#525252] leading-relaxed mb-6">
                    {service.description}
                  </p>
                </div>

                <ul className="space-y-2 border-t border-[#E5E5E5] pt-5">
                  {service.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2.5 text-sm font-medium text-[#0A0A0A]"
                    >
                      <span className="w-1.5 h-1.5 bg-[#DC2626] shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
