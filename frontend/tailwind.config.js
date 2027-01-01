/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./pages/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Nunito Variable"', 'Nunito', 'ui-rounded', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        // ClimateSignal brand
        navy:  { 950: '#07183a', 900: '#0a2150', 800: '#0d2b63', 700: '#12397b', 600: '#1a4a98' },
        signal:{ DEFAULT: '#1f6feb', dark: '#0f4fb8', soft: '#e6f0ff' },
        leaf:  { DEFAULT: '#7ed957', dark: '#4fae2f' },
        ink:   { DEFAULT: '#0c2247', soft: '#4a5f85' },
      },
      boxShadow: {
        card: '0 10px 30px -12px rgba(2, 10, 35, 0.55), 0 2px 6px rgba(2, 10, 35, 0.25)',
      },
    },
  },
  plugins: [],
};
