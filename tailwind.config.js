/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
      },
      colors: {
        brand: {
          DEFAULT: '#E83F24',
          50: '#FEF2F0',
          100: '#FDE5E1',
          200: '#FBCBC3',
          300: '#F8A295',
          400: '#F47967',
          500: '#E83F24',
          600: '#D1381F',
          700: '#B0301A',
          800: '#8F2715',
          900: '#6E1E10',
        },
      },
    },
  },
  plugins: [],
}
