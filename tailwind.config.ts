import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      colors: {
        parchment: "#F7F3EB",
        limestone: "#EFE9DC",
        ink: "#1E1A16",
        clay: "#B64B28",
        "clay-dark": "#8F381B",
        olive: "#475B4B",
        bronze: "#9C7838",
      },
      boxShadow: {
        card: "0 18px 45px -18px rgba(30, 26, 22, 0.18), 0 4px 12px -4px rgba(30, 26, 22, 0.08)",
        soft: "0 6px 20px -8px rgba(30, 26, 22, 0.12)",
      },
    },
  },
  plugins: [],
};

export default config;
