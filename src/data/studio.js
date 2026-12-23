// One place for every contact detail on the site.
// Check these before publishing: the enquiry form sends people to this
// WhatsApp number and email address.
export const STUDIO = {
  name: 'Pixev Studio',
  city: 'Erode, Tamil Nadu',
  whatsapp: '919360989559', // country code + number, digits only
  email: 'hello@pixevstudio.in',
  instagram: 'pixevstudio',
};

export const whatsappUrl = (text) =>
  `https://wa.me/${STUDIO.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const emailUrl = (subject, body) =>
  `mailto:${STUDIO.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

export const instagramUrl = `https://instagram.com/${STUDIO.instagram}`;
