/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Surfaces (Dark Theme)
        'studio-base': '#0A0A0A',
        'studio-surface': '#141414',
        'studio-elevated': '#1C1C1C',
        'studio-border': '#2A2A2A',
        // Accents
        'studio-saffron': '#FF7A00',
        'studio-green': '#22C55E',
        'studio-green-flag': '#138808',
        'studio-blue': '#3B82F6',
        'studio-blue-flag': '#0066CC',
        'studio-red': '#EF4444',
        // Text
        'studio-text-primary': '#F5F5F5',
        'studio-text-secondary': '#A3A3A3',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"Fira Code"', '"SF Mono"', '"Cascadia Code"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        'studio-card': '20px',
        'studio-pill': '9999px',
      },
      boxShadow: {
        'studio-card': '0 4px 24px rgba(0,0,0,0.4)',
        'studio-card-hover': '0 12px 40px rgba(0,0,0,0.5)',
        'studio-skeuo-outer': '0 12px 32px rgba(0,0,0,0.45)',
        'studio-skeuo-inner': 'inset 0 1px 0 rgba(255,255,255,0.05)',
        'studio-glow-saffron': '0 0 24px rgba(255, 122, 0, 0.35)',
        'studio-glow-green': '0 0 20px rgba(34, 197, 94, 0.3)',
        'studio-glow-red': '0 0 20px rgba(239, 68, 68, 0.3)',
        'studio-pressable': '0 2px 4px rgba(0,0,0,0.3)',
        'studio-pressable-inset': 'inset 0 2px 4px rgba(0,0,0,0.4)',
      },
      transitionDuration: {
        'studio-fast': '80ms',
        'studio-normal': '120ms',
      },
      transitionTimingFunction: {
        'studio-knob': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      backdropBlur: {
        'studio-glass': '16px',
      },
      backgroundImage: {
        'studio-glass': 'linear-gradient(rgba(20, 20, 20, 0.6), rgba(20, 20, 20, 0.6))',
      },
      animation: {
        'fade-in': 'fade-in 0.5s ease-out forwards',
        'slide-up': 'slide-up 0.5s cubic-bezier(0.4, 0, 0.2, 1) forwards',
        'message-slide-up': 'message-slide-up 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards',
        'studio-grid': 'studio-grid 30s linear infinite',
        'pulse': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'slide-up': {
          from: { transform: 'translateY(20px)', opacity: '0' },
          to: { transform: 'translateY(0)', opacity: '1' },
        },
        'message-slide-up': {
          from: { transform: 'translateY(15px)', opacity: '0' },
          to: { transform: 'translateY(0)', opacity: '1' },
        },
        'studio-grid': {
          '0%': { transform: 'translate(0, 0)' },
          '100%': { transform: 'translate(40px, 40px)' },
        },
      },
      borderColor: {
        'studio-divider': 'rgba(255,255,255,0.04)',
        'studio-divider-strong': 'rgba(255,255,255,0.08)',
      },
    },
  },
  plugins: [],
};
