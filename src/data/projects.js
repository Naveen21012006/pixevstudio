export const PROJECT_CATEGORIES = [
  { id: 'All', label: 'All' },
  { id: 'Web Dev', label: 'Websites' },
  { id: 'Posters & Branding', label: 'Posters' },
  { id: 'Bundles', label: 'Both together' },
];

// sample: true marks a made-up project that shows what the studio can make. The site
// labels it as a sample. A real project has a client instead.
// days: how long it took. Left empty, the site doesn't mention it.
// liveUrl: paste the finished site's address and a "Visit the site" button appears.
// image: put a photo or screenshot in public/work/ and set '/work/name.jpg'. It
// replaces the drawn cover. imageTall is a tall one for the details window.
// art and ink: the picture on the drawn cover (any file name in lib/art) and its
// colours (see lib/design.js).
export const PROJECTS = [
  {
    id: 'symposium-kit',
    name: 'Vortex 26',
    what: 'College symposium website and poster kit',
    category: 'Bundles',
    client: 'Kongu Engineering Dept. Club',
    year: '2026',
    summary:
      'One look for the whole event: a site for registration and the schedule, 8 posters, QR standees and Instagram countdowns.',
    deliverables: [
      'A 4-page event website that fits phones',
      'Team registration online, confirmed on WhatsApp',
      '8 posters for print and social media',
      'A QR standee and a stage banner',
    ],
    tools: ['React', 'Tailwind CSS', 'Vercel', 'Figma', 'Photoshop'],
    days: '7 days',
    liveUrl: '',
    image: '',
    art: 'space',
    ink: 'indigo',
  },
  {
    id: 'local-booking-portal',
    name: 'Kaveri Turf & Arena',
    what: 'Booking portal',
    category: 'Web Dev',
    sample: true,
    year: '2026',
    summary:
      'A booking website made for phones. Players see which slots are free, book one and get it confirmed on WhatsApp.',
    deliverables: [
      'A screen to pick a free slot',
      'Bookings sent to WhatsApp, already filled in',
      'Google Maps and a price list',
      'Free hosting',
    ],
    tools: ['React', 'Vite', 'Tailwind CSS', 'Framer Motion'],
    days: '5 days',
    liveUrl: '',
    image: '',
    art: 'sport',
    ink: 'leaf',
  },
  {
    id: 'finemedia',
    name: 'Finemedia',
    what: 'LED wall booking website',
    category: 'Web Dev',
    client: 'Finemedia Event Production Studio',
    year: '2026',
    summary:
      'A one-page site for a studio that rents out LED walls and runs weddings, concerts and company events. Visitors see which dates are taken, then send a booking request.',
    deliverables: [
      'A booking form for the date, the venue and the size of the wall',
      'A list of dates already taken, which the form turns down',
      'Four services, each one a shortcut into the form',
      'A light and a dark theme',
    ],
    tools: ['React', 'Tailwind CSS', 'Vercel'],
    days: '',
    liveUrl: 'https://finemedialed-eta.vercel.app/',
    image: '/work/finemedia.webp',
    imageTall: '/work/finemedia-tall.webp',
  },
  {
    id: 'brand-launch-posters',
    name: 'Kova Roasters',
    what: 'Brand launch poster pack',
    category: 'Posters & Branding',
    sample: true,
    year: '2026',
    summary:
      'Posters, menu flyers and Instagram carousels for the launch of a pop-up coffee shop.',
    deliverables: [
      '6 launch posters, in A3 for print and in social media sizes',
      'Instagram carousels and stories',
      'A table card with a QR code for the menu',
      'Files ready for print (CMYK) and PNG files for web',
    ],
    tools: ['Illustrator', 'Photoshop', 'Figma'],
    days: '3 days',
    liveUrl: '',
    image: '',
    art: 'coffee',
    ink: 'black',
  },
  {
    id: 'admin-dashboard',
    name: 'MedTrack Clinic',
    what: 'Admin dashboard',
    category: 'Web Dev',
    sample: true,
    year: '2026',
    summary:
      "A dashboard where clinic staff follow appointments, lab reports and the day's income.",
    deliverables: [
      'Separate logins for admin and staff',
      'A list of appointments you can filter by status',
      'WhatsApp reminders ready to send',
      'A database, linked to other services',
    ],
    tools: ['React', 'Node.js', 'PostgreSQL', 'Tailwind CSS'],
    days: '3 weeks',
    liveUrl: '',
    image: '',
    art: 'clinic',
    ink: 'blush',
  },
  {
    id: 'creator-portfolio',
    name: 'Raghav Menon',
    what: 'Creator portfolio and media kit',
    category: 'Bundles',
    sample: true,
    year: '2026',
    summary:
      "A simple site for a filmmaker's video reels, with YouTube thumbnail templates and a rate card that sponsors can download.",
    deliverables: [
      'A one-page portfolio site',
      '4 templates for thumbnails and reel covers',
      'A media kit poster for sponsors',
      'A contact form for visitors and brands',
    ],
    tools: ['React', 'Framer Motion', 'Figma', 'Vercel'],
    days: '4 days',
    liveUrl: '',
    image: '',
    art: 'film',
    ink: 'turmeric',
  },
];
