/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        heading: ['Space Grotesk', 'sans-serif'],
        mono: ['IBM Plex Mono', 'monospace'],
      },
      colors: {
        industrial: {
          bg: '#090A0D',          // Graphite deep void
          surface: '#0F1216',     // Primary card & panel background
          elevated: '#161B22',    // Nested panels & inputs
          hover: '#1C2128',       // Hover states
          border: '#21262D',      // Architectural hairline border
          'border-light': '#30363D',
          cyan: '#00E5FF',        // Electric cyan primary accent
          'cyan-dim': '#008b9b',
          'cyan-glow': 'rgba(0, 229, 255, 0.08)',
          silver: '#8B949E',      // Muted technical labels
          text: '#C9D1D9',        // Primary readable text
          white: '#F0F6FC',       // High-contrast headings
        }
      },
      backgroundImage: {
        'technical-grid': 'radial-gradient(rgba(33, 38, 45, 0.6) 1px, transparent 1px)',
      },
      backgroundSize: {
        'grid-sm': '16px 16px',
      }
    },
  },
  plugins: [],
}
