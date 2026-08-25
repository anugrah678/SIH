/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#07110f',
        panel: '#0d1a17',
        acid: '#d7ff5f',
        mist: '#dce8e2',
        line: 'rgba(220, 232, 226, 0.14)',
        ember: '#ff8a5b',
      },
      fontFamily: {
        sans: ['Outfit', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 80px rgba(215, 255, 95, 0.12)',
      },
    },
  },
  plugins: [],
};
