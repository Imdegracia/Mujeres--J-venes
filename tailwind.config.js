/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#14262B',
        pine: {
          50: '#EEF4F3',
          100: '#D9E7E5',
          200: '#B3CFCB',
          500: '#2F6B66',
          600: '#255752',
          700: '#1E4D4A',
          800: '#173B39',
          900: '#112B2A',
        },
        paper: '#F4F6F6',
        line: '#D8E0E0',
        gold: '#C9A227',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['"Source Sans 3"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
