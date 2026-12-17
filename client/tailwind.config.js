const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

module.exports = {
  content: ['./src/**/*.{js,jsx}', './public/index.html'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        body: ['"Instrument Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: { bg: v('bg'), card: v('card'), line: v('line'), fg: v('fg'), muted: v('muted'), accent: v('accent'), accentfg: v('accentfg') },
      keyframes: {
        rise: { from: { opacity: 0, transform: 'translateY(14px)' }, to: { opacity: 1, transform: 'none' } },
        shimmer: { '0%': { backgroundPosition: '200% 0' }, '100%': { backgroundPosition: '-200% 0' } },
      },
      animation: { rise: 'rise .6s cubic-bezier(.2,.7,.2,1) both', shimmer: 'shimmer 1.6s linear infinite' },
    },
  },
  plugins: [],
};
