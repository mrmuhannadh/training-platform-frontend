module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F4F5F2', ink: '#1C2B2D', line: '#D9DDD6', muted: '#66736F',
        brand: { DEFAULT: '#1F5F5B', dark: '#164643', soft: '#E3EEEC' },
        warn: '#B7791F', bad: '#B4412F', good: '#2F7A4F',
      },
      fontFamily: { sans: ['var(--font-sans)', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
};
