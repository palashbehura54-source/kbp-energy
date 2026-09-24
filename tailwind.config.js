/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: {
            DEFAULT: "#0F1E36",
            50: "#F2F5F9",
            100: "#E1E7F1",
            200: "#C2D0E4",
            300: "#98AFD1",
            400: "#698CBB",
            500: "#446DA6",
            600: "#325488",
            700: "#26416B",
            800: "#1A2E4E",
            900: "#0F1E36",
            950: "#0A1424",
          },
          green: {
            DEFAULT: "#15803D",
            50: "#F0FDF4",
            100: "#DCFCE7",
            200: "#BBF7D0",
            300: "#86EFAC",
            400: "#4ADE80",
            500: "#22C55E",
            600: "#16A34A",
            700: "#15803D",
            800: "#166534",
            900: "#14532D",
          },
        },
      },
    },
  },
  plugins: [],
};
