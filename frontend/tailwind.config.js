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
        brand: {
          bg: '#090A0C',          // Deep charcoal obsidian
          sidebar: '#0D0F13',     // Quiet sidebar neutral
          card: '#111419',        // Clean panel background
          elevated: '#171B22',    // Nested surface
          border: 'rgba(255, 255, 255, 0.07)',  // Ultra-subtle hairline
          'border-subtle': 'rgba(255, 255, 255, 0.04)',
          accent: '#0EA5E9',      // Precision Sky Blue accent (used sparingly)
          'accent-dim': 'rgba(14, 165, 233, 0.12)',
          text: '#F3F4F6',        // High contrast primary text
          secondary: '#9CA3AF',   // Muted descriptive text
          tertiary: '#6B7280',    // Subtle metadata / unit labels
        }
      },
      letterSpacing: {
        widest: '0.15em',
      }
    },
  },
  plugins: [],
}
