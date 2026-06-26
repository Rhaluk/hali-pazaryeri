/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        'bg-primary': '#0a0a0f',
        'bg-secondary': '#12121a',
        'bg-card': '#1a1a2e',
        'bg-card-hover': '#22223a',
        'bg-modal': '#16162a',
        'border': '#2a2a4a',
        'border-focus': '#6366f1',
        'accent': '#6366f1',
        'accent-hover': '#818cf8',
        'accent-glow': 'rgba(99, 102, 241, 0.5)',
        'success': '#22c55e',
        'success-hover': '#16a34a',
        'danger': '#ef4444',
        'danger-hover': '#dc2626',
        'text-primary': '#f0f0f5',
        'text-secondary': '#9ca3af',
        'text-muted': '#6b7280',
        'gold': '#f59e0b',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out both',
        'slide-up': 'slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) both',
        'shimmer': 'shimmer 1.5s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(40px) scale(0.96)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
}
