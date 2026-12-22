import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        night: "#142C3D", dusk: "#28506A", lamp: "#FFD66B", pine: "#0F5C4A", mist: "#EEF3F5", line: "#D3DDE2", slate: "#4C6270",
        // Names used by the shared reception dashboard.
        brand: "#0F5C4A", mint: { bg: "#EEF3F5", border: "#D3DDE2", muted: "#4C6270" },
      },
      fontFamily: { display: ['"Bricolage Grotesque Variable"', "system-ui", "sans-serif"] },
      boxShadow: { card: "0 10px 34px -20px rgba(16,33,46,.4)" },
    },
  },
} satisfies Config;
