/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  // On a touch screen, a hover colour would stay after the tap.
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      fontFamily: {
        display: ['Rupee', '"Anybody Variable"', '"Anek Tamil Variable"', 'sans-serif'],
        sans: ['"Anek Tamil Variable"', 'system-ui', 'sans-serif'],
      },
      // Every page colour is a face of the cube in the logo.
      colors: {
        red: { DEFAULT: '#DC2626', deep: '#A30F22' },
        blush: { DEFAULT: '#FFEDEA', deep: '#FFD5CF' },
        soft: '#5C4347',
      },
    },
  },
  plugins: [],
};
