// Drawn title cards for projects that have no photo yet. Poster jobs get a
// tall card with narrow lettering, web jobs a wide one, bundles the widest.
export const SHAPES = {
  'Posters & Branding': {
    w: 72, h: 90, box: { w: 64, h: 36, wdth: 58 }, art: [0, 0, 72, 48], title: [4, 86],
  },
  'Web Dev': {
    w: 140, h: 90, box: { w: 66, h: 52, wdth: 104 }, art: [78, 0, 62, 90], title: [6, 84],
  },
  Bundles: {
    w: 160, h: 90, box: { w: 84, h: 62, wdth: 74 }, art: [0, 0, 62, 90], title: [68, 84],
  },
};

export const coverRatio = (project) => {
  const { w, h } = SHAPES[project.category];
  return w / h;
};

