/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: { ink: '#252923', paper: '#f8f7f2', moss: '#72816a', clay: '#d88e6b', line: '#e7e5de' },
      fontFamily: { sans: ['DM Sans', 'sans-serif'], display: ['DM Sans', 'sans-serif'] },
      boxShadow: { soft: '0 12px 40px rgba(39, 43, 35, .07)' },
    },
  },
  plugins: [],
}

