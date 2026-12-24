import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0b1220",
        dusk: "#152238",
        gold: "#e8b84a",
        sun: "#f6c445",
        cream: "#f3ead8",
        clay: "#c45c26",
        leaf: "#3d7a5a",
      },
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        sans: ["Outfit", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 40px rgba(232, 184, 74, 0.18)",
      },
    },
  },
  plugins: [],
};

export default config;
