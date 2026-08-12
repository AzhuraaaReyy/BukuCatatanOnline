/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        poppins: ['Poppins', 'sans-serif'],
        sans: ['Poppins', 'sans-serif'],
      },
      colors: {
        /* ─── Sidebar / Brand Navy ─── */
        navy: {
          50: '#eff6ff',
          100: '#dbeafe',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',   /* Sidebar background */
          950: '#172554',   /* Sidebar deeper */
        },
        /* ─── Main Background ─── */
        study: {
          bg: '#f0f4ff',   /* Light blue-tinted page bg */
          card: '#ffffff',
          border: '#e0e7ff',
        },
        /* ─── Subject Card Gradients (managed as CSS vars) ─── */
        /* ─── Functional colors ─── */
        brand: {
          DEFAULT: '#2563eb',
          light: '#dbeafe',
          dark: '#1e3a8a',
        },
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.25rem',
        '4xl': '1.5rem',
      },
      boxShadow: {
        card: '0 2px 16px 0 rgba(30, 58, 138, 0.08)',
        sidebar: '4px 0 24px 0 rgba(30, 58, 138, 0.12)',
        btn: '0 4px 12px 0 rgba(37, 99, 235, 0.25)',
        float: '0 8px 32px 0 rgba(30, 58, 138, 0.16)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.35s cubic-bezier(.16,1,.3,1)',
        'slide-in': 'slideIn 0.3s ease-out',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(16px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        slideIn: { from: { opacity: '0', transform: 'translateX(-12px)' }, to: { opacity: '1', transform: 'translateX(0)' } },
        pulseSoft: { '0%,100%': { opacity: '0.7' }, '50%': { opacity: '1' } },
      },
    },
  },
  plugins: [],
}
