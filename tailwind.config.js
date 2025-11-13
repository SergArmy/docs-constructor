/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './src/**/*.{html,ts,js}',
    './index.html'
  ],
  theme: {
    extend: {
      colors: {
        primary: 'rgb(var(--color-primary) / <alpha-value>)',
        secondary: 'rgb(var(--color-secondary) / <alpha-value>)',
        accent: 'rgb(var(--accent-color) / <alpha-value>)',
        success: 'rgb(var(--success-color) / <alpha-value>)',
        warning: 'rgb(var(--warning-color) / <alpha-value>)',
        danger: 'rgb(var(--danger-color) / <alpha-value>)',
        info: 'rgb(var(--info-color) / <alpha-value>)'
      },
      fontFamily: {
        sans: ['Segoe UI', 'Tahoma', 'Geneva', 'Verdana', 'sans-serif']
      },
      spacing: {
        'xs': 'var(--spacing-xs)',
        'sm': 'var(--spacing-sm)',
        'md': 'var(--spacing-md)',
        'lg': 'var(--spacing-lg)',
        'xl': 'var(--spacing-xl)',
        'xxl': 'var(--spacing-xxl)',
        'xxxl': 'var(--spacing-xxxl)'
      },
      borderRadius: {
        'DEFAULT': 'var(--border-radius)'
      },
      boxShadow: {
        'DEFAULT': 'var(--shadow)'
      }
    },
  },
  plugins: [],
}
