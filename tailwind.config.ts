import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      boxShadow: {
        panel: "0 18px 45px -28px rgb(15 23 42 / 0.38)",
      },
    },
  },
  plugins: [],
};

export default config;
