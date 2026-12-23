export const PRICING_TABS = [
  { id: 'bundles', label: 'Web + Posters Bundles' },
  { id: 'web', label: 'Web Dev Only' },
];

export const PRICING_PLANS = {
  bundles: [
    {
      id: 'starter-visual-page',
      name: 'Starter Visual + Page Pack',
      price: '₹3,500 – ₹6,000',
      turnaround: '3–5 days',
      popular: false,
      description: 'Ideal for creators, pop-ups, and single-event launches.',
      features: [
        '1-page responsive landing site (free Vercel link)',
        '3 custom promotional posters',
        'WhatsApp & contact link integration',
        '2 revision rounds included',
      ],
    },
    {
      id: 'growth-business-bundle',
      name: 'Growth Business / Event Bundle',
      price: '₹8,000 – ₹15,000',
      turnaround: '7–10 days',
      popular: true,
      description: 'Our most popular pack for businesses, clubs, and symposiums.',
      features: [
        '3–5 page website (Home, Services/Schedule, Gallery, Contact)',
        '6–8 custom posters & social creatives',
        'Mobile optimization & basic on-page SEO',
        'Free Vercel hosting setup + 2 revision rounds',
      ],
    },
    {
      id: 'custom-webapp-campaign',
      name: 'Custom Web App + Campaign Kit',
      price: '₹18,000 – ₹35,000+',
      turnaround: '2–3 weeks',
      popular: false,
      description: 'End-to-end product build with a full launch visual suite.',
      features: [
        'Full-stack web app (auth/admin, database, booking or quote system)',
        '10+ launch posters, banners & social creatives',
        '2 weeks post-launch bug support',
        '2 revision rounds included',
      ],
    },
    {
      id: 'standalone-poster-pack',
      name: 'Standalone Poster Pack',
      price: '₹1,200 – ₹2,500',
      turnaround: '2–3 days',
      popular: false,
      description: 'Sharp, print-ready and social-ready visuals without a website.',
      features: [
        '5 custom event or promo posters (print + social sizes)',
        'Cohesive typography & brand color system',
        'High-res PNG, PDF & source exports',
        '2 revision rounds included',
      ],
    },
  ],
  web: [
    {
      id: 'one-page-landing',
      name: '1-Page Landing Site',
      price: '₹3,000 – ₹6,000',
      turnaround: '2–4 days',
      popular: false,
      description: 'Fast, focused single page built to convert visitors.',
      features: [
        'Single responsive page',
        'WhatsApp / contact CTA integration',
        'Deployed on free Vercel / Netlify link',
        '2 revision rounds included',
      ],
    },
    {
      id: 'basic-business-website',
      name: 'Basic Business Website (3–5 Pages)',
      price: '₹7,000 – ₹14,000',
      turnaround: '5–8 days',
      popular: true,
      description: 'Complete web presence for local businesses and agencies.',
      features: [
        'Home, About, Services, Gallery, Contact form',
        'Google Maps embed & mobile responsiveness',
        'Basic on-page SEO setup',
        '2 revision rounds included',
      ],
    },
    {
      id: 'dynamic-site-cms',
      name: 'Dynamic Site + Admin / CMS',
      price: '₹15,000 – ₹28,000',
      turnaround: '1.5–2.5 weeks',
      popular: false,
      description: 'Manage your own content, listings, and incoming leads.',
      features: [
        '5–8 pages + admin panel / CMS',
        'Lead capture & structured database',
        'Speed optimization & analytics ready',
        '2 revision rounds included',
      ],
    },
    {
      id: 'custom-fullstack-app',
      name: 'Custom Full-Stack Web App',
      price: '₹25,000 – ₹55,000+',
      turnaround: '2–4 weeks',
      popular: false,
      description: 'Tailored software for bookings, quotations, or internal ops.',
      features: [
        'Auth / roles & relational database',
        'Custom dashboard & booking/quotation flow',
        'API or payment gateway integration',
        '2 weeks post-launch support',
      ],
    },
  ],
};

export const ADD_ONS = [
  { name: 'Extra Page', price: '₹800 – ₹1,500' },
  { name: 'Razorpay / UPI Payment Gateway', price: '₹2,500 – ₹5,000' },
  { name: 'Domain & DNS Setup Assistance', price: '₹500 – ₹1,000' },
  { name: 'Monthly Maintenance', price: '₹1,000 – ₹3,000/mo' },
];

export const ALL_PACKAGE_OPTIONS = [
  ...PRICING_PLANS.bundles.map((p) => `${p.name} (${p.price})`),
  ...PRICING_PLANS.web.map((p) => `${p.name} (${p.price})`),
  'Custom Requirement',
];
