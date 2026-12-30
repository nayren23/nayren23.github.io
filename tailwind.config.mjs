export default {
  darkMode: 'class',
  content: ['./src/**/*.{astro,html,js,ts}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter Variable', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans Variable', 'Inter Variable', 'sans-serif'],
        mono: ['JetBrains Mono Variable', 'ui-monospace', 'monospace']
      },
      animation: { 'fade-in-up': 'fadeInUp 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards' },
      keyframes: {
        fadeInUp: { '0%': { opacity: '0', transform: 'translateY(18px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } }
      }
    }
  }
};
