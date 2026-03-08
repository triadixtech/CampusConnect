/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'campus-brand': '#4C1D95',
        'campus-accent': '#C026D3',
      }
    },
  },
  plugins: [],
}
