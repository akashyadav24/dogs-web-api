/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Semantic aliases mapped to the assessment palette.
        canvas: '#F8FAFC',
        surface: '#FFFFFF',
        brand: {
          DEFAULT: '#2563EB',
          hover: '#1D4ED8',
        },
        accent: '#14B8A6',
        ink: {
          DEFAULT: '#0F172A',
          soft: '#475569',
          muted: '#94A3B8',
        },
        hairline: '#E2E8F0',
      },
      fontSize: {
        hero: ['36px', { lineHeight: '1.1', fontWeight: '700', letterSpacing: '-0.02em' }],
        heading: ['30px', { lineHeight: '1.15', fontWeight: '700', letterSpacing: '-0.02em' }],
        section: ['24px', { lineHeight: '1.2', fontWeight: '600', letterSpacing: '-0.01em' }],
        cardtitle: ['20px', { lineHeight: '1.3', fontWeight: '600' }],
      },
      boxShadow: {
        soft: '0 1px 2px 0 rgba(15, 23, 42, 0.04), 0 1px 3px 0 rgba(15, 23, 42, 0.06)',
        card: '0 4px 16px -4px rgba(15, 23, 42, 0.08), 0 2px 6px -2px rgba(15, 23, 42, 0.06)',
        elevated: '0 12px 32px -8px rgba(15, 23, 42, 0.16), 0 6px 14px -6px rgba(15, 23, 42, 0.10)',
      },
      keyframes: {
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.6s infinite',
      },
    },
  },
  plugins: [],
};
