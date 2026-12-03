/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        arena: {
          dark: '#070b14',
          panel: '#0c1322',
          card: '#111a2e',
          border: '#1f2e4d',
          gold: '#f59e0b',
          accent: '#00d2ff',
          neon: '#38bdf8'
        },
        franchise: {
          csk: '#fdb913',
          mi: '#004ba0',
          rcb: '#ec1c24',
          kkr: '#3a225d',
          srh: '#f26522',
          rr: '#ea1a85',
          dc: '#0078bc',
          pbks: '#ed1b24',
          gt: '#1b2133',
          lsg: '#a72056'
        }
      },
      animation: {
        'pulse-glow': 'pulseGlow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bid-raise': 'bidRaise 0.4s ease-out forwards',
        'marquee': 'marquee 25s linear infinite',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: 1, filter: 'drop-shadow(0 0 15px rgba(0, 210, 255, 0.7))' },
          '50%': { opacity: 0.6, filter: 'drop-shadow(0 0 5px rgba(0, 210, 255, 0.3))' },
        },
        bidRaise: {
          '0%': { transform: 'scale(0.95)', opacity: '0.8' },
          '50%': { transform: 'scale(1.05)' },
          '100%': { transform: 'scale(1)', opacity: '1' }
        }
      }
    },
  },
  plugins: [],
}
