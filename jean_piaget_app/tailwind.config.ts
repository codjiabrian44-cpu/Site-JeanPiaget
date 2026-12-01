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
        background: "var(--background)",
        foreground: "var(--foreground)",
        jp: {
          ink: "#0A1628",
          primary: "#0A3D91",
          primaryLight: "#3B7DDB",
          green: "#0D8A6A",
          red: "#D32F2F"
        }
      },
    },
  },
  plugins: [],
};
export default config;
