import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#2ECC71",
          dark: "#27AE60",
          light: "#A9DFBF",
        },
        accent: "#F39C12",
        info: "#3498DB",
        ink: "#2C3E50",
        muted: "#7F8C8D",
        surface: "#FFFFFF",
        canvas: "#F8FAF9",
        protein: "#9B59B6",
        carb: "#F39C12",
        fat: "#F1C40F",
        danger: "#E74C3C",
        warn: "#E67E22",
      },
      fontFamily: {
        sans: ["var(--font-nunito)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
    },
  },
  plugins: [],
};

export default config;
