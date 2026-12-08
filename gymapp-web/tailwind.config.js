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
        gym: {
          dark: '#0A0A0A',
          card: '#121212',
          cardHover: '#1A1A1A',
          border: '#27272A',
          blue: '#3B82F6',
          blueHover: '#2563EB',
          neon: '#22C55E',
          neonHover: '#16A34A',
          danger: '#EF4444',
          warning: '#F59E0B',
          muted: '#A1A1AA',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
