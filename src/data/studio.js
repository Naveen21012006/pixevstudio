// One place for every contact detail on the site.
// Check these before publishing: the enquiry form sends people to this
// WhatsApp number.
// email: empty until there is a mailbox that somebody reads. Fill it in and the
// address and the "Send by email" button appear.
export const STUDIO = {
  name: 'Pixev Studio',
  city: 'Erode, Tamil Nadu',
  whatsapp: '919360989559', // country code + number, digits only
  email: '',
  instagram: 'pixevstudio',
};

export const whatsappUrl = (text) =>
  `https://wa.me/${STUDIO.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const emailUrl = (subject, body) =>
  `mailto:${STUDIO.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

export const instagramUrl = `https://instagram.com/${STUDIO.instagram}`;
