/** @type {import('tailwindcss').Config} */
export default {
    content: ["./index.html", "./src/**/*.{js,jsx}"],
    theme: {
      extend: {
        fontFamily: {
          sans: ['"DM Sans"', 'sans-serif'],
          mono: ['"JetBrains Mono"', 'monospace'],
        },
        colors: {
          navy: { 50: '#f0f4ff', 100: '#d9e4ff', 200: '#b3c9ff', 400: '#5a8cff', 600: '#1a56db', 800: '#0e2f6e', 900: '#0a1f4a' },
          mint: { 50: '#edfdf5', 100: '#d1fae5', 400: '#34d399', 500: '#10b981' },
          coral: { 50: '#fff5f5', 100: '#ffe0e0', 400: '#f87171', 500: '#ef4444' },
          amber: { 50: '#fffbeb', 100: '#fef3c7', 400: '#fbbf24', 500: '#f59e0b' },
        }
      },
    },
    plugins: [],
  }