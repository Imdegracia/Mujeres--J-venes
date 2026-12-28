/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Texto principal: ciruela elegante
        ink: '#3D293C',

        // Nueva gama lavanda y ciruela
        pine: {
          50: '#FAF5FC',
          100: '#F2EAF7',
          200: '#E9DFF1',
          300: '#D9C8E6',
          400: '#BFA5D2',
          500: '#9875AC',
          600: '#795A8F',
          700: '#624675',
          800: '#493457',
          900: '#33243D',
        },

        // Fondo cálido
        paper: '#FFF8F2',

        // Bordes delicados
        line: '#E8D6D4',

        // Rosa empolvado
        gold: '#D7A1AE',

        // Colores complementarios
        blush: '#F3D6DC',
        peach: '#F3B69C',
        sage: '#A8B99A',
        cream: '#FFFEFC',
      },

      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['"Source Sans 3"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
