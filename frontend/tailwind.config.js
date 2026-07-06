/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#1A56DB",
        "primary-light": "#EBF2FF",
      }
    }
  },
  plugins: []
}
