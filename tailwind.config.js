/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Anybody Variable"', '"Anek Tamil Variable"', 'sans-serif'],
        sans: ['"Anek Tamil Variable"', 'system-ui', 'sans-serif'],
      },
      // Every page colour is a face of the cube in the logo.
      colors: {
        red: { DEFAULT: '#DC2626', deep: '#A30F22', dark: '#74091D' },
        blush: { DEFAULT: '#FFEDEA', deep: '#FFD5CF' },
        ink: '#000000',
        soft: '#5C4347',
      },
      screens: { wide: '1180px' },
    },
  },
  plugins: [],
};
