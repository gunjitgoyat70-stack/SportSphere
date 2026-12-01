/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#101827',
          800: '#1A2438',
          900: '#101827',
          950: '#090E18',
        },
        brand: {
          orange: '#FF6B2C',
          orangeHover: '#E85A1B',
          orangeLight: '#FFF0E9',
        },
        surface: {
          white: '#FFFFFF',
          light: '#F5F6F8',
          darkGray: '#252B36',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Barlow Condensed"', '"Plus Jakarta Sans"', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(16, 24, 39, 0.06)',
        cardHover: '0 16px 36px -8px rgba(16, 24, 39, 0.14)',
        orangeGlow: '0 10px 25px -5px rgba(255, 107, 44, 0.35)',
      },
    },
  },
  plugins: [],
};
