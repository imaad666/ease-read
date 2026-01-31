/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'ease-bg': '#0a0a0a',
        'ease-gray': '#6b7280',
        'ease-red': '#ef4444',
        'ease-light': '#9ca3af',
      },
      fontFamily: {
        'mono': ['SF Mono', 'Fira Code', 'Monaco', 'monospace'],
        'sans': ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
