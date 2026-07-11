/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        'library': {
          50: '#fdf8ef',
          100: '#f9edda',
          200: '#f2d8b4',
          300: '#e8b86d',
          400: '#d4a053',
          500: '#c2893a',
          600: '#a8702e',
          700: '#8c5827',
          800: '#734724',
          900: '#5f3b21',
        },
        'starry': {
          50: '#eef5ff',
          100: '#d9e8ff',
          200: '#bcd7ff',
          300: '#8ec0ff',
          400: '#599eff',
          500: '#2d5f8a',
          600: '#1e3a5f',
          700: '#162d4d',
          800: '#0f2140',
          900: '#0b1a35',
          950: '#0b0e1a',
        }
      },
      fontFamily: {
        'inter': ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      backdropBlur: {
        'xs': '2px',
      }
    },
  },
  plugins: [],
}
