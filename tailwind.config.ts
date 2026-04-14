import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './hooks/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['var(--font-cormorant)', 'Georgia', 'serif'],
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        display: ['var(--font-cormorant)', 'Georgia', 'serif'],
      },
      colors: {
        cream: {
          DEFAULT: '#EEEAE3',
          50: '#F9F7F3',
          100: '#EEEAE3',
          200: '#DDD8CE',
          300: '#C8C0B3',
        },
        charcoal: {
          DEFAULT: '#1A1A1A',
          50: '#F5F5F5',
          100: '#E8E8E8',
          200: '#C8C8C8',
          500: '#7A7A7A',
          700: '#404040',
          800: '#2D2D2D',
          900: '#0D0D0D',
        },
        forest: {
          DEFAULT: '#1C3D3A',
          light: '#254E4A',
          muted: 'rgba(28,61,58,0.12)',
        },
        mint: {
          DEFAULT: '#3DB887',
          light: '#4AC994',
          muted: 'rgba(61,184,135,0.15)',
        },
        gold: {
          DEFAULT: '#F5C832',
          light: '#F7D154',
          muted: 'rgba(245,200,50,0.2)',
          dark: '#B8921A',
        },
        ink: '#0D0D0D',
      },
      fontSize: {
        'display-xl': ['5rem', { lineHeight: '1.0', letterSpacing: '-0.02em' }],
        'display-lg': ['3.75rem', { lineHeight: '1.05', letterSpacing: '-0.02em' }],
        'display-md': ['2.75rem', { lineHeight: '1.1', letterSpacing: '-0.015em' }],
        'display-sm': ['2rem', { lineHeight: '1.15', letterSpacing: '-0.01em' }],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
        full: '9999px',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'fade-in-slow': 'fadeIn 0.8s ease-out',
        blink: 'blink 1s step-end infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
