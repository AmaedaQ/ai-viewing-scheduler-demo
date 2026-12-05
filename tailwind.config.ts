import type { Config } from "tailwindcss";
const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-body)", "ui-sans-system", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Inter", "sans-serif"],
        display: ["var(--font-display)", "ui-sans-system", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Inter", "sans-serif"],
      },
      colors: {
        brand: { DEFAULT: "#1B4D2E", dark: "#143B23", soft: "#EDF3EC" },
        gold: { DEFAULT: "#B98A2F", dark: "#7D5C1C", soft: "#F7EFDD" },
        warm: { bg: "#FAF8F4", surface: "#FFFFFF", text: "#1C1A16", muted: "#6B655C", border: "#E5DFD5" },
      },
      boxShadow: {
        soft: "0 1px 2px rgb(16 24 40 / .06), 0 4px 16px rgb(16 24 40 / .08)",
        lift: "0 12px 32px rgb(16 24 40 / .12)",
      },
      borderRadius: { "4xl": "2rem" },
    },
  },
  plugins: [],
};
export default config;
