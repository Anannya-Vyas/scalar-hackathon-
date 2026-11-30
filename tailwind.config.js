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
        primary: {
          50: '#F0FDF4',
          100: '#DCFCE7',
          200: '#BBF7D0',
          500: '#22C55E',
          600: '#16A34A',
          700: '#15803D',
          800: '#166534',
          900: '#0F5132',
          DEFAULT: '#0F766E', // rich trustworthy emerald-teal
        },
        khata: {
          green: '#0D824B',
          greenLight: '#E8F5E9',
          saffron: '#FF6F00',
          saffronLight: '#FFF3E0',
          red: '#D32F2F',
          redLight: '#FFEBEE',
          dark: '#1E293B',
          surface: '#F8FAFC',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(13, 130, 75, 0.12)',
        'float': '0 10px 30px -4px rgba(0, 0, 0, 0.15)',
        'sheet': '0 -8px 30px rgba(0, 0, 0, 0.15)',
      },
      animation: {
        'pulse-fast': 'pulse 1.2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'ripple': 'ripple 1.5s cubic-bezier(0, 0.2, 0.8, 1) infinite',
      },
      keyframes: {
        ripple: {
          '0%': { transform: 'scale(0.9)', opacity: '1' },
          '100%': { transform: 'scale(1.5)', opacity: '0' },
        }
      }
    },
  },
  plugins: [],
}
