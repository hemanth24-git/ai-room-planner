/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Deep sage-green accent (editorial "Maison" look). White text reads on 500–900.
        brand: {
          50: '#eef3ec',
          100: '#d9e5d4',
          200: '#b6ceab',
          300: '#8bb27e',
          400: '#5e8a52',
          500: '#4a7340',
          600: '#3c5f34',
          700: '#31502c',
          800: '#294125',
          900: '#22351f',
        },
        // Terracotta — warm pop accent (matches the reference's lamp/vase).
        ember: {
          400: '#d1795a',
          500: '#c05f3c',
          600: '#a54d2e',
        },
        // Deep ink for headings/strong text on the light theme.
        ink: '#20302a',
        // INVERTED ramp: the app was built dark-first, so we flip slate — low numbers
        // become dark ink (text), high numbers become light sage/cream surfaces.
        slate: {
          50: '#1c261f',
          100: '#243029',
          200: '#31423a',
          300: '#4d5f55',
          400: '#71857a',
          500: '#8fa196',
          600: '#adbcb2',
          700: '#cbd4cb',
          800: '#dee4dc',
          900: '#eef1ea',
          950: '#f6f7f2',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Cormorant Garamond"', 'Georgia', 'ui-serif', 'serif'],
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'drift-a': {
          '0%,100%': { transform: 'translate(0,0) scale(1)' },
          '50%': { transform: 'translate(40px,30px) scale(1.15)' },
        },
        'drift-b': {
          '0%,100%': { transform: 'translate(0,0) scale(1)' },
          '50%': { transform: 'translate(-50px,20px) scale(1.1)' },
        },
        'drift-c': {
          '0%,100%': { transform: 'translate(0,0) scale(1)' },
          '50%': { transform: 'translate(30px,-40px) scale(1.2)' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'pan-grid': {
          '0%': { backgroundPosition: '0 0' },
          '100%': { backgroundPosition: '48px 48px' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.2s ease-out',
        'drift-a': 'drift-a 18s ease-in-out infinite',
        'drift-b': 'drift-b 22s ease-in-out infinite',
        'drift-c': 'drift-c 26s ease-in-out infinite',
        float: 'float 6s ease-in-out infinite',
        shimmer: 'shimmer 3s linear infinite',
        'pan-grid': 'pan-grid 8s linear infinite',
      },
    },
  },
  plugins: [],
}
