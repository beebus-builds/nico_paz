/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        black: '#0a0a0a',
        white: '#ffffff',
        celeste: {
          light: '#a8cff0',
          DEFAULT: '#75aadb',
          dark: '#4a90c4',
          deep: '#1d3a5f',
        },
        sol: {
          light: '#ffd968',
          DEFAULT: '#f6b40e',
          dark: '#b57e00',
        },
        gray: {
          900: '#1a1a1a',
          800: '#2a2a2a',
          700: '#3a3a3a',
        },
        accent: {
          DEFAULT: '#75aadb',
          hover: '#4a90c4',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Bebas Neue"', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
