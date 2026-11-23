/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        heading: ['Space Grotesk', 'sans-serif'],
        mono: ['IBM Plex Mono', 'monospace'],
      },
      colors: {
        // Deep Graphite Sidebar
        sidebar: {
          bg: '#0F1319',
          surface: '#171D26',
          border: 'rgba(255, 255, 255, 0.08)',
          text: '#F1F5F9',
          muted: '#8B95A5',
        },
        // Warm Off-White / Crisp Workspace
        workspace: {
          bg: '#F8FAFC',
          card: '#FFFFFF',
          elevated: '#F1F5F9',
          border: '#E2E8F0',
          'border-subtle': '#EDF2F7',
          heading: '#0F172A',
          body: '#334155',
          muted: '#64748B',
          light: '#94A3B8',
        },
        // Primary Cobalt Accent
        cobalt: {
          50: '#EFF6FF',
          100: '#DBEAFE',
          500: '#3B82F6',
          600: '#2563EB',
          700: '#1D4ED8',
          800: '#1E40AF',
        },
        // Operational Status
        tealStatus: {
          50: '#F0FDFA',
          500: '#14B8A6',
          600: '#0D9488',
        },
        amberStatus: {
          50: '#FFFBEB',
          500: '#F59E0B',
          600: '#D97706',
        },
        roseStatus: {
          50: '#FFF1F2',
          500: '#F43F5E',
          600: '#E11D48',
        }
      },
      boxShadow: {
        'subtle': '0 1px 2px 0 rgba(15, 23, 42, 0.05)',
        'card': '0 1px 3px 0 rgba(15, 23, 42, 0.06), 0 1px 2px -1px rgba(15, 23, 42, 0.06)',
        'elevated': '0 4px 6px -1px rgba(15, 23, 42, 0.07), 0 2px 4px -2px rgba(15, 23, 42, 0.05)',
      }
    },
  },
  plugins: [],
}
