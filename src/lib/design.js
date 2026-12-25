// The live design a visitor edits in the hero. The same data is drawn as a
// poster, a website, a story and so on by <Piece>.

// bg and fg are the sheet and its lettering. art holds the colours the pictures
// are printed in:
//   sky     four bands, from the edge of the picture to its glowing centre
//   sun     the brightest warm tone: moon, sun, lamps
//   light, mid, strong, deep   from almost white to almost black
//   pop, pop2                  two accents that stand out from everything else
//   brown, umber, gold, leaf   natural in every set: skin and wood, their shadow,
//                              brass, and leaves
//   kumkum, coffee             the same in every set
// room holds the colours of the place around the design, so it changes with it:
//   page, deep, dark, pale, text   the top of the page: its ground, two darker tones,
//                                  a light one, and the words on it
//   cube, ground                   the wall of cubes there, and the light from below
//   bricks, night, plain, glow, under, edge   the stage further down: its cubes, the
//                                  dark, the plain walls where the cubes end, and
//                                  its light from above, below and behind
// Where a poster hangs, the wall is a little lighter or darker than its sheet.
const ALWAYS = { kumkum: '#C8102E', coffee: '#5A2A12' };

export const INKS = [
  {
    id: 'paper',
    name: 'White and red',
    bg: '#FFFFFF',
    fg: '#000000',
    room: {
      page: '#DC2626', deep: '#A30F22', dark: '#4A0613', pale: '#FFD5CF', text: '#FFFFFF',
      cube: '#C9161B', ground: '#5C0A16',
      bricks: '#C9161B', night: '#1A0307', plain: '#8D1015', glow: '#FF7A64', under: '#3A060C', edge: '#FF5746',
    },
    art: {
      sky: ['#3B0A26', '#7D0F2C', '#CF2229', '#F8664C'],
      sun: '#FFE0B8',
      light: '#FFF4EA',
      mid: '#FF9C86',
      strong: '#D8202A',
      deep: '#22040F',
      pop: '#12908C',
      pop2: '#FFB938',
      brown: '#C97F4E',
      umber: '#8A4526',
      gold: '#F0AC38',
      leaf: '#1C8A5A',
      ...ALWAYS,
    },
  },
  {
    id: 'turmeric',
    name: 'Turmeric',
    bg: '#FFC21A',
    fg: '#000000',
    room: {
      page: '#FBB01E', deep: '#E39400', dark: '#4A2500', pale: '#FFF0C2', text: '#000000',
      cube: '#F2A200', ground: '#8A4C00',
      bricks: '#DD7E00', night: '#1C1002', plain: '#A86400', glow: '#FFC864', under: '#3F2200', edge: '#FFAE3D',
    },
    art: {
      sky: ['#F59A00', '#FFB91F', '#FFD35C', '#FFEBAE'],
      sun: '#EF4A1D',
      light: '#FFFAEA',
      mid: '#FFA41C',
      strong: '#C8420C',
      deep: '#451503',
      pop: '#0C7C76',
      pop2: '#D31D5E',
      brown: '#A65E33',
      umber: '#6E3416',
      gold: '#DE8D0E',
      leaf: '#1B7F45',
      ...ALWAYS,
    },
  },
  {
    id: 'rani',
    name: 'Rani pink',
    bg: '#C3125E',
    fg: '#FFFFFF',
    room: {
      page: '#A81255', deep: '#7C0A3D', dark: '#43041F', pale: '#FFD3E3', text: '#FFFFFF',
      cube: '#98094A', ground: '#4A0829',
      bricks: '#F0529A', night: '#1A030E', plain: '#93104A', glow: '#FF7FB0', under: '#3A0620', edge: '#FF5C9C',
    },
    art: {
      sky: ['#55052F', '#990C4F', '#DE2B78', '#FF86AC'],
      sun: '#FFD9A6',
      light: '#FFF2F4',
      mid: '#FF9DBC',
      strong: '#C3125E',
      deep: '#34021F',
      pop: '#FFB22E',
      pop2: '#17907A',
      brown: '#C67C4E',
      umber: '#873F2A',
      gold: '#F3AE3A',
      leaf: '#1A9160',
      ...ALWAYS,
    },
  },
  {
    id: 'indigo',
    name: 'Indigo',
    bg: '#1C29B0',
    fg: '#FFFFFF',
    room: {
      page: '#3344E6', deep: '#1C29B0', dark: '#0A0F4A', pale: '#D6DBFF', text: '#FFFFFF',
      cube: '#2A3AD2', ground: '#0D1660',
      bricks: '#5566FF', night: '#04061C', plain: '#1D2AA8', glow: '#8A9BFF', under: '#080D42', edge: '#6F84FF',
    },
    art: {
      sky: ['#0B0F4F', '#1B289F', '#3E4FE0', '#8D9BFF'],
      sun: '#FFE6BF',
      light: '#F2F4FF',
      mid: '#8797FF',
      strong: '#2A38CC',
      deep: '#06082B',
      pop: '#FF6240',
      pop2: '#FFC043',
      brown: '#CC8656',
      umber: '#87492F',
      gold: '#F2B040',
      leaf: '#23A06B',
      ...ALWAYS,
    },
  },
  {
    id: 'peacock',
    name: 'Peacock',
    bg: '#00606A',
    fg: '#FFFFFF',
    room: {
      page: '#007F88', deep: '#005A62', dark: '#00282D', pale: '#C9F3EC', text: '#FFFFFF',
      cube: '#00727B', ground: '#063A40',
      bricks: '#1BB3B0', night: '#01151A', plain: '#00575E', glow: '#6FE0D4', under: '#022A30', edge: '#4FD0C8',
    },
    art: {
      sky: ['#003039', '#005C66', '#0D9793', '#86DDC8'],
      sun: '#FFE3A0',
      light: '#F0FFFA',
      mid: '#45C7B6',
      strong: '#00757D',
      deep: '#01222A',
      pop: '#FF6B4F',
      pop2: '#2B49D6',
      brown: '#C98150',
      umber: '#81452B',
      gold: '#EFB448',
      leaf: '#4BB05C',
      ...ALWAYS,
    },
  },
  {
    id: 'leaf',
    name: 'Leaf green',
    bg: '#0A5E3E',
    fg: '#FFFFFF',
    room: {
      page: '#1E8035', deep: '#0F5F28', dark: '#022A18', pale: '#D9F5D0', text: '#FFFFFF',
      cube: '#14732A', ground: '#0A3A14',
      bricks: '#3DB45C', night: '#02160C', plain: '#0B5C34', glow: '#9BE08A', under: '#042C16', edge: '#6FD07A',
    },
    art: {
      sky: ['#033120', '#0B6241', '#36A15E', '#B4E08A'],
      sun: '#FFF0B0',
      light: '#F8FFEB',
      mid: '#7CCB62',
      strong: '#12794B',
      deep: '#022013',
      pop: '#FF6A34',
      pop2: '#FFD042',
      brown: '#C47B48',
      umber: '#7F4425',
      gold: '#F1B53C',
      leaf: '#3DA44F',
      ...ALWAYS,
    },
  },
  {
    id: 'black',
    name: 'Black',
    bg: '#000000',
    fg: '#FFFFFF',
    room: {
      page: '#333136', deep: '#141316', dark: '#4A0613', pale: '#E4E0E2', text: '#FFFFFF',
      cube: '#2B292E', ground: '#1A191B',
      bricks: '#4A464E', night: '#08070A', plain: '#222024', glow: '#C9C4CC', under: '#141316', edge: '#E0D8E0',
    },
    art: {
      sky: ['#12050A', '#4B0713', '#A8101F', '#F23B2D'],
      sun: '#FFDCB8',
      light: '#FFF3EC',
      mid: '#FF8273',
      strong: '#D3222A',
      deep: '#060102',
      pop: '#FFAA2B',
      pop2: '#35BCD0',
      brown: '#C97F4E',
      umber: '#84412A',
      gold: '#F0A934',
      leaf: '#1F9A5E',
      ...ALWAYS,
    },
  },
];

// The samples in the hero. Each is a picture (lib/art/<id>.js), the words that
// go with it and the colours it looks best in.
export const SAMPLES = [
  {
    id: 'market',
    name: 'Night market',
    title: 'Night Market',
    when: 'Every Monday, 8 pm',
    where: 'Erode',
    ink: 'paper',
  },
  {
    id: 'music',
    name: 'Music night',
    title: 'Unplugged Night',
    when: 'Saturday, 7 pm',
    where: 'Coimbatore',
    ink: 'black',
  },
  {
    id: 'pongal',
    name: 'Pongal festival',
    title: 'பொங்கல் விழா',
    when: '15 January, 5 pm',
    where: 'Bhavani',
    ink: 'turmeric',
  },
  {
    id: 'space',
    name: 'Tech fest',
    title: 'Tech Fest',
    when: '12 and 13 March',
    where: 'Perundurai',
    ink: 'indigo',
  },
  {
    id: 'wedding',
    name: 'Wedding',
    title: 'Meera & Arjun',
    when: 'Sunday, 9 am',
    where: 'Salem',
    ink: 'rani',
  },
  {
    id: 'peacock',
    name: 'Silk shop',
    title: 'Silk Week',
    when: 'From 1 February',
    where: 'Erode',
    ink: 'peacock',
  },
  {
    id: 'coffee',
    name: 'Coffee shop',
    title: 'Degree Coffee',
    when: 'Open from 6 am',
    where: 'Gobi',
    ink: 'paper',
  },
  {
    id: 'sport',
    name: 'Turf tournament',
    title: 'Turf Cup',
    when: 'Finals on Sunday',
    where: 'Tiruppur',
    ink: 'leaf',
  },
];

export const sampleById = (id) => SAMPLES.find((sample) => sample.id === id) ?? SAMPLES[0];

export const DEFAULT_DESIGN = {
  title: SAMPLES[0].title,
  when: SAMPLES[0].when,
  where: SAMPLES[0].where,
  ink: SAMPLES[0].ink,
  art: SAMPLES[0].id,
};

// Extra colours used only by drawn project covers.
const COVER_INKS = [
  {
    id: 'blush',
    bg: '#FFC9C1',
    fg: '#000000',
    art: {
      sky: ['#FF9C91', '#FFB3A9', '#FFCDC5', '#FFE9E5'],
      sun: '#D8202A',
      light: '#FFF8F6',
      mid: '#FF8475',
      strong: '#D8202A',
      deep: '#4A0613',
      pop: '#12908C',
      pop2: '#FFC45C',
      brown: '#B06A40',
      umber: '#7A3C22',
      gold: '#E9A33A',
      leaf: '#228A5C',
      ...ALWAYS,
    },
  },
];

export const inkById = (id) =>
  [...INKS, ...COVER_INKS].find((ink) => ink.id === id) ?? INKS[0];

// The room's colours for index.css.
export const roomStyle = (ink) => {
  const { page, deep, dark, pale, text, night } = inkById(ink).room;
  return {
    '--room': page,
    '--room-deep': deep,
    '--room-dark': dark,
    '--room-pale': pale,
    '--room-text': text,
    // As three numbers, because index.css needs it see-through as well.
    '--night': [1, 3, 5].map((at) => parseInt(night.slice(at, at + 2), 16)).join(' '),
  };
};

// Every number below is in "units" of the piece itself, so a layout scales to
// any size on screen. `box` is the space the title may fill. `place` receives
// the height the fitted title ended up with and positions everything around it.
export const FORMATS = {
  poster: {
    label: 'Poster',
    w: 62,
    h: 88,
    r: 0,
    box: { w: 54, h: 33, wdth: 70 },
    place: (th) => ({
      art: [0, 0, 62, 71 - th],
      title: [4, 74 - th],
      when: [4, 76],
      where: [4, 80.2],
      btn: [4, 80, 18, 6, 0],
      chrome: 0,
      meta: 3.5,
    }),
  },
  site: {
    label: 'Website',
    w: 100,
    h: 66,
    r: 1.6,
    box: { w: 45, h: 28, wdth: 130 },
    place: (th) => {
      const top = 5 + (61 - (th + 21)) / 2;
      return {
        art: [54, 5, 46, 61],
        title: [5, top],
        when: [5, top + th + 3],
        where: [5, top + th + 7],
        btn: [5, top + th + 14, 23, 7, 1],
        chrome: 1,
        meta: 2.8,
      };
    },
  },
  story: {
    label: 'Story',
    w: 50,
    h: 88,
    r: 2.4,
    box: { w: 42, h: 32, wdth: 78 },
    place: (th) => ({
      art: [0, th + 21, 50, 67 - th],
      title: [4, 6],
      when: [4, th + 9],
      where: [4, th + 13],
      btn: [4, 77, 23, 7, 0],
      chrome: 0,
      meta: 3.3,
    }),
  },
  standee: {
    label: 'Standee',
    w: 36,
    h: 90,
    r: 0,
    box: { w: 30, h: 40, wdth: 56 },
    place: (th) => ({
      art: [0, th + 17, 36, 73 - th],
      title: [3, 4],
      when: [3, th + 7],
      where: [3, th + 11],
      btn: [3, 80, 18, 6, 0],
      chrome: 0,
      meta: 2.9,
    }),
  },
  post: {
    label: 'Instagram post',
    w: 64,
    h: 80,
    r: 0,
    box: { w: 56, h: 26, wdth: 96 },
    place: (th) => ({
      art: [0, 0, 64, 62 - th],
      title: [4, 65.5 - th],
      when: [4, 68.5],
      where: [4, 72.5],
      btn: [4, 70, 18, 6, 0],
      chrome: 0,
      meta: 3.4,
    }),
  },
  phone: {
    label: 'Phone',
    w: 42,
    h: 84,
    r: 4,
    box: { w: 34, h: 24, wdth: 90 },
    place: (th) => ({
      art: [0, 5, 42, 79 - (th + 29)],
      title: [4, 84 - (th + 21)],
      when: [4, 65.5],
      where: [4, 69.5],
      btn: [4, 75, 22, 6.4, 1],
      chrome: 1,
      meta: 3.3,
    }),
  },
};

// What the browser above a website shows: the name of the page, cut to fit a phone.
export const pageName = (title) => {
  const name = title.trim() || 'Your website';
  // The cut may fall in the middle of an emoji, which is two characters long.
  const start = name.slice(0, 21).replace(/[\uD800-\uDBFF]$/, '');
  return name.length > 22 ? `${start.trimEnd()}…` : name;
};
