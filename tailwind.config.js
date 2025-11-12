/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#1a8cd8',
          dark: '#0c66a1',
          light: '#e8f5fe',
        },
        surface: '#0f172a',
      },
      boxShadow: {
        card: '0 12px 30px -15px rgba(15, 23, 42, 0.45)',
      },
    },
  },
  plugins: [],
}

