/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: {
          50:  '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb', // Requested Primary
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        secondary: {
          900: '#0f172a', // Requested Secondary
        },
        accent: {
          500: '#22c55e', // Requested Accent
        },
        success: {
          50:  '#ecfdf5',
          100: '#d1fae5',
          400: '#34d399',
          500: '#22c55e', // Emerald 500 aligned with Accent
          600: '#16a34a',
        },
        warning: {
          50:  '#fffbeb',
          100: '#fef3c7',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
        },
        danger: {
          50:  '#fff1f2',
          100: '#ffe4e6',
          300: '#fda4af',
          400: '#fb7185',
          500: '#ef4444',
          600: '#dc2626',
        },
        slate: {
          50:  '#f8fafc', // Requested Background
          100: '#f1f5f9',
          150: '#eaecf0',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          450: '#8899aa',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          750: '#3d4a5c',
          800: '#1e293b',
          850: '#1a2332',
          900: '#0f172a',
          950: '#020617',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        '2xs': ['0.65rem', { lineHeight: '1rem' }],
      },
      boxShadow: {
        soft:  '0 4px 24px -4px rgba(0,0,0,0.03), 0 2px 8px -2px rgba(0,0,0,0.02)',
        card:  '0 8px 32px -4px rgba(0,0,0,0.04), 0 2px 12px -2px rgba(0,0,0,0.02)',
        glow:  '0 0 0 3px rgba(37,99,235,0.15)',
        'glow-emerald': '0 0 0 3px rgba(34,197,94,0.15)',
        'glow-purple':  '0 0 0 3px rgba(139,92,246,0.15)',
        modal: '0 32px 80px -12px rgba(0,0,0,0.1), 0 8px 32px -8px rgba(0,0,0,0.05)',
      },
      borderRadius: {
        card: '16px',
        '4xl': '2rem',
      },
      animation: {
        'slide-in':    'slideIn 0.3s cubic-bezier(0.16,1,0.3,1) forwards',
        'fade-in':     'fadeIn 0.25s ease forwards',
        'scale-up':    'scaleUp 0.3s cubic-bezier(0.16,1,0.3,1) forwards',
        'pulse-soft':  'pulseSoft 3s ease-in-out infinite',
        'spin-slow':   'spin 2s linear infinite',
        'float':       'float 6s ease-in-out infinite',
        'float-delayed': 'float 6s ease-in-out 3s infinite',
        'gradient-x':  'gradient-x 15s ease infinite',
      },
      keyframes: {
        slideIn:   { from: { transform: 'translateY(1rem)', opacity: '0' }, to: { transform: 'translateY(0)', opacity: '1' } },
        fadeIn:    { from: { opacity: '0' }, to: { opacity: '1' } },
        scaleUp:   { from: { transform: 'scale(0.96)', opacity: '0' }, to: { transform: 'scale(1)', opacity: '1' } },
        pulseSoft: { '0%,100%': { opacity: '1' }, '50%': { opacity: '0.6' } },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'gradient-x': {
          '0%, 100%': {
            'background-size': '200% 200%',
            'background-position': 'left center'
          },
          '50%': {
            'background-size': '200% 200%',
            'background-position': 'right center'
          },
        },
      },
      spacing: {
        18: '4.5rem',
        88: '22rem',
      },
      transitionTimingFunction: {
        spring: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};
