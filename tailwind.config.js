/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        alabaster: {
          50: '#FDFCFA',
          100: '#F7F5F0',
          200: '#EFECE6',
          300: '#E2DDD3',
        },
        emerald: {
          900: '#14362D',
          950: '#0F2922',
        },
        bronze: {
          400: '#B8835A',
          500: '#9E6B43',
          600: '#825532',
        },
        charcoal: {
          900: '#1A1F1D',
          600: '#575E5B',
        }
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
