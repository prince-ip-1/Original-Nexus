/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        matte: '#0F1115',
        graphite: {
          DEFAULT: '#1A1D24',
          light: '#222630',
          dark: '#14171E',
          50: '#2C313D',
        },
        gold: {
          DEFAULT: '#C6A15B',
          light: '#D4B87A',
          dark: '#A88748',
          50: '#F0E6CE',
        },
        champagne: '#E5D3B3',
        ivory: '#F5F1E8',
        olive: {
          DEFAULT: '#5E674D',
          light: '#6E7A5A',
          dark: '#4E5640',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.35s ease-out',
        'slide-up': 'slideUp 0.35s ease-out',
        'slide-in': 'slideIn 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(12px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        slideIn: { from: { opacity: '0', transform: 'translateX(-12px)' }, to: { opacity: '1', transform: 'translateX(0)' } },
        scaleIn: { from: { opacity: '0', transform: 'scale(0.95)' }, to: { opacity: '1', transform: 'scale(1)' } },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      boxShadow: {
        gold: '0 0 20px rgba(198,161,91,0.2), 0 4px 16px rgba(0,0,0,0.4)',
        card: '0 4px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.04)',
        'card-lg': '0 8px 40px rgba(0,0,0,0.5)',
        glow: '0 0 30px rgba(198,161,91,0.3)',
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #C6A15B 0%, #D4B87A 50%, #E5D3B3 100%)',
        'graphite-gradient': 'linear-gradient(135deg, #14171E 0%, #1A1D24 100%)',
        'card-shine': 'linear-gradient(135deg, rgba(198,161,91,0.06) 0%, rgba(198,161,91,0.01) 100%)',
        'shimmer-gradient': 'linear-gradient(90deg, transparent 0%, rgba(198,161,91,0.08) 50%, transparent 100%)',
      },
    },
  },

  // ✅ Add safelist to force generate all color classes
  safelist: [
    'bg-matte',
    'bg-graphite', 'bg-graphite-light', 'bg-graphite-dark', 'bg-graphite-50',
    'bg-gold', 'bg-gold-light', 'bg-gold-dark', 'bg-gold-50',
    'bg-champagne',
    'bg-ivory',
    'bg-olive', 'bg-olive-light', 'bg-olive-dark',
  ],

  plugins: [],
};