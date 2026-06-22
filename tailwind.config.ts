import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#0C0D10",
        panel: "#16181D",
        panel2: "#1C1F26",
        line: "#262A33",
        ink: "#E8EAED",
        muted: "#8A8F98",
        amber: "#E5A50A",
        amberdim: "#7a5a07",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["'Space Grotesk'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
