import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: '#0a0a0a',
        secondary: '#ffffff',
        accent: '#c9a84c', // gold
        background: {
          light: '#f5f5f5',
          dark: '#0a0a0a'
        },
        gray: {
          100: '#f5f5f5',
          900: '#111111'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Merriweather', 'serif']
      }
    },
  },
  plugins: [],
}

export default config;
