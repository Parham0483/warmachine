import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'bg-deep': '#050810',
        'bg-panel': 'rgba(8, 15, 35, 0.85)',
        'border-glow': '#00F5FF',
        'accent-cyan': '#00F5FF',
        'accent-red': '#FF2D20',
        'accent-amber': '#FFB800',
        'text-primary': '#E2E8F0',
        'text-secondary': '#64748B',
        'text-data': '#00F5FF',
      },
      fontFamily: {
        rajdhani: ['Rajdhani', 'sans-serif'],
        mono: ['"Share Tech Mono"', 'monospace'],
      },
      animation: {
        pulse: 'pulse 1.2s ease-in-out infinite',
        'ticker-scroll': 'ticker-scroll 60s linear infinite',
        'slide-down': 'slide-down 0.4s ease-out',
        'fade-in': 'fade-in 0.3s ease-out',
      },
      keyframes: {
        'ticker-scroll': {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(-100%)' },
        },
        'slide-down': {
          '0%': { transform: 'translateY(-100%)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}

export default config
