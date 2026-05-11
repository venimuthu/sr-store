/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        green: {
          50:  '#eaf3de',
          100: '#c0dd97',
          200: '#97c459',
          400: '#639922',
          500: '#22a85f',
          600: '#1a7a4a',
          700: '#3b6d11',
          800: '#27500a',
          900: '#173404',
        },
      },
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        serif: ['DM Serif Display', 'Georgia', 'serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
};
