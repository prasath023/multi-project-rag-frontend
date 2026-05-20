/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { 900: "#0b0f17", 800: "#111827", 700: "#1f2937" },
        accent: { 500: "#6366f1", 600: "#4f46e5" },
      },
    },
  },
  plugins: [],
};
