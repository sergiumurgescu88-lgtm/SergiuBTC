/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#090B0E',
          900: '#101318',
          850: '#141820',
          800: '#191E28',
          700: '#242B38',
        },
        btc: {
          DEFAULT: '#F7931A',
          50: '#FFF7ED',
          100: '#FFEDD5',
          300: '#FDBA74',
          400: '#F7931A',
          500: '#E27D0E',
          600: '#FFA500',
          700: '#D97706',
          800: '#9A3412',
        },
        profit: {
          DEFAULT: '#10B981',
          bright: '#22C55E',
          muted: '#064E3B',
        },
        loss: {
          DEFAULT: '#EF4444',
          bright: '#F43F5E',
          muted: '#7F1D1D',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderColor: {
        hairline: 'rgba(255, 255, 255, 0.08)',
      },
    },
  },
  plugins: [],
};
