
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./index.tsx",
    "./App.tsx",
    "./Website.tsx",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./services/**/*.{js,ts,jsx,tsx}",
    "./constants.tsx",
    "./types.ts"
  ],
  theme: {
    extend: {
      colors: {
        taxi: {
          yellow: '#FFC107',
          black: '#020617',
        }
      },
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
        heading: ['Space Grotesk', 'sans-serif'],
        latha: ['Latha', 'serif'],
      },
      boxShadow: {
        'yellow-tactical': '0 0 20px rgba(255, 193, 7, 0.3)',
        '4xl': '0 35px 60px -15px rgba(0, 0, 0, 0.5)',
      }
    },
  },
  plugins: [],
}
