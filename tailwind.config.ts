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
        brand: {
          black: "#080808",
          charcoal: "#151515",
          red: "#ED1717",
          "red-hover": "#C81111",
          silver: "#C0C0C0",
          white: "#FFFFFF",
          light: "#F5F5F5",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-space-grotesk)", "var(--font-inter)", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 3px rgba(8,8,8,0.06), 0 8px 24px rgba(8,8,8,0.04)",
        "card-hover": "0 4px 12px rgba(8,8,8,0.08), 0 16px 36px rgba(8,8,8,0.08)",
        "dark-card": "0 8px 32px rgba(0,0,0,0.45)",
      },
    },
  },
  plugins: [],
};

export default config;
