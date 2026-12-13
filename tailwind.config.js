/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        emerald: {50:"#edf5ef",100:"#d8ece1",200:"#b4dac8",300:"#89c6ab",400:"#63af91",500:"#379573",600:"#16634e",700:"#114f40",800:"#133f34",900:"#153e35",950:"#102f28"},
        slate: {50:"#f8f8f4",100:"#eff1ed",200:"#dce1dc",300:"#bdc8c2",400:"#77877f",500:"#566960",600:"#45564f",700:"#32463e",800:"#20362e",900:"#152e26"},
        brand: {
          50: '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10b981', // Emerald green eco/campus tomtom theme
          600: '#059669',
          700: '#047857',
          800: '#065f46',
          900: '#064e3b',
          950: '#022c22',
        },
        rickshaw: {
          amber: '#f59e0b',
          yellow: '#eab308',
          green: '#10b981',
          teal: '#0d9488',
        }
      },
      animation: {
        'pulse-fast': 'pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
