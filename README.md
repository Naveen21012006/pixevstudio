# Pixev Studio

The studio's website: one page, made with React, Vite and Tailwind CSS. The 3D parts use three.js.

## Work on it

```
npm install      once, after downloading the project
npm run dev      shows the site at http://localhost:5173 while you edit
npm run build    checks the code and puts the finished site into dist/
```

## Where to change things

| What | File |
|---|---|
| WhatsApp number, email, Instagram | `src/data/studio.js` |
| Prices, packages, extras | `src/data/pricing.js`. The times and the domain prices are also in `src/components/Questions.jsx` |
| Projects and samples | `src/data/projects.js`, with pictures in `public/work/` |
| Questions and answers | `src/components/Questions.jsx` |
| Colours and samples of the design tool | `src/lib/design.js` |
| Title, description and share picture for Google and WhatsApp | `index.html` |

The site address in `index.html` (`og:url` and `og:image`) has to match the address the site is
published at.

## Good to know

- `npm run build` puts the first screen (`src/components/FirstScreen.jsx`) into `index.html`, so
  visitors see something before the script has arrived. `vite.config.js` does this.
- Phones without a graphics chip, and visitors who switched animations off, get a flat version of
  every 3D section. Check both when you change one.
- `design/logo.png` is the original logo. The 3D logo was measured from it.
