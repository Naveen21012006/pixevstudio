export const PRICING_GROUPS = [
  { id: 'bundles', label: 'Website and posters' },
  { id: 'posters', label: 'Posters only' },
  { id: 'web', label: 'Website only' },
];

const PAYMENTS = 'Online payments (Razorpay or UPI)';

export const PRICING_PLANS = {
  bundles: [
    {
      id: 'starter-visual-page',
      name: 'Starter Visual + Page Pack',
      price: '₹3,500 – ₹6,000',
      turnaround: '3–5 days',
      description: 'For creators, pop-up stalls and single events.',
      features: [
        'A one-page website that fits every screen, at a free web address',
        '3 posters made for you',
        'WhatsApp and contact links on the page',
        '2 rounds of changes',
      ],
    },
    {
      id: 'growth-business-bundle',
      name: 'Growth Business / Event Bundle',
      price: '₹8,000 – ₹15,000',
      turnaround: '7–10 days',
      popular: 'most popular bundle',
      description: 'For businesses, clubs and symposiums.',
      features: [
        'A website of 3 to 5 pages: home, services or schedule, gallery, contact',
        '6 to 8 posters and social media designs',
        'Works well on phones, with basic set-up for Google search',
        'Free hosting set up for you',
        '2 rounds of changes',
      ],
    },
    {
      id: 'custom-webapp-campaign',
      name: 'Custom Web App + Campaign Kit',
      price: '₹18,000 – ₹35,000+',
      turnaround: '2–3 weeks',
      description: 'A web app built for you, with all the posters for its launch.',
      features: [
        'A web app with logins, an admin panel, a database, and bookings or quotations',
        '10 or more posters, banners and social media designs',
        'We fix bugs for 2 weeks after launch',
        '2 rounds of changes',
      ],
    },
  ],
  posters: [
    {
      id: 'standalone-poster-pack',
      name: 'Standalone Poster Pack',
      price: '₹1,200 – ₹2,500',
      turnaround: '2–3 days',
      noExtras: true, // the extras are all for websites
      description: 'Ready for print and for social media.',
      features: [
        '5 posters for an event or an offer, in print and social media sizes',
        'The same lettering and colours on all of them',
        'High-resolution PNG and PDF files, plus the source files',
        '2 rounds of changes',
      ],
    },
  ],
  web: [
    {
      id: 'one-page-landing',
      name: '1-Page Landing Site',
      price: '₹3,000 – ₹6,000',
      turnaround: '2–4 days',
      description: 'One fast page that makes it easy to contact you.',
      features: [
        'One page that fits every screen',
        'A WhatsApp or contact button',
        'Put online at a free web address',
        '2 rounds of changes',
      ],
    },
    {
      id: 'basic-business-website',
      name: 'Basic Business Website (3–5 Pages)',
      price: '₹7,000 – ₹14,000',
      turnaround: '5–8 days',
      popular: 'most popular website',
      description: 'For local businesses and agencies.',
      features: [
        'Home, about, services and gallery pages, and a contact form',
        'Google Maps on the page, and a layout that fits phones',
        'Basic set-up for Google search',
        '2 rounds of changes',
      ],
    },
    {
      id: 'dynamic-site-cms',
      name: 'Dynamic Site + Admin / CMS',
      price: '₹15,000 – ₹28,000',
      turnaround: '1.5–2.5 weeks',
      description: 'Change the text, photos and listings yourself, and see every enquiry.',
      features: [
        '5 to 8 pages, with an admin panel to edit them',
        'Enquiries from the site saved in a database',
        'Loads fast, and is ready for visitor statistics',
        '2 rounds of changes',
      ],
    },
    {
      id: 'custom-fullstack-app',
      name: 'Custom Full-Stack Web App',
      price: '₹25,000 – ₹55,000+',
      turnaround: '2–4 weeks',
      includedExtra: PAYMENTS, // already in the price, so not sold again
      description: 'Software made for your bookings, quotations or office work.',
      features: [
        'Separate logins for owner and staff, and a database',
        'A dashboard, and your own steps for booking or quoting',
        'Connected to a payment gateway or another service',
        'Support for 2 weeks after launch',
        '2 rounds of changes',
      ],
    },
  ],
};

const ADD_ONS = [
  { name: 'Extra page', price: '₹800 – ₹1,500' },
  { name: PAYMENTS, price: '₹2,500 – ₹5,000' },
  {
    name: 'Setting up your own domain name',
    price: '₹500 – ₹1,000',
    note: 'The name itself costs about ₹500 to ₹1,500 a year',
  },
  { name: 'Monthly maintenance', price: '₹1,000 – ₹3,000 a month' },
];

export const extrasFor = (plan) =>
  plan.noExtras ? [] : ADD_ONS.filter(({ name }) => name !== plan.includedExtra);

export const NOT_SURE = 'Not sure yet';

export const packageLabel = (plan) => `${plan.name} (${plan.price})`;

export const ALL_PACKAGE_OPTIONS = [
  NOT_SURE,
  ...PRICING_GROUPS.flatMap(({ id }) => PRICING_PLANS[id].map(packageLabel)),
  'Something else',
];
