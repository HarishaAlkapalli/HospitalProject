/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // KavithaH brand palette
        primary:   { DEFAULT: '#0A6EBD', light: '#3B9AE1', dark: '#064A85' },
        secondary: { DEFAULT: '#17B890', light: '#3DD9B0', dark: '#0E8068' },
        accent:    { DEFAULT: '#F4A128', light: '#F9C46A', dark: '#C47E10' },
        danger:    { DEFAULT: '#E53E3E', light: '#FC8181', dark: '#C53030' },
        surface:   { DEFAULT: '#F7FAFC', card: '#FFFFFF' },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Poppins', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 12px rgba(10, 110, 189, 0.08)',
        nav:  '0 2px 20px rgba(0,0,0,0.08)',
      },
    },
  },
  plugins: [],
};
