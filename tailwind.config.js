/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        pixel: ['"Pixelify Sans"', 'monospace'],
        cursive: ['"Caveat"', 'cursive'],
        display: ['"Space Grotesk"', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: '#0A0A0A',
        surface: '#F6F6F6',
        crimson: {
          DEFAULT: '#DC2626',
          hover: '#B91C1C',
        },
        muted: '#525252',
      },
    },
  },
  plugins: [],
};
