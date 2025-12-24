import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Professional color palette per PRD requirements
        background: "var(--background)",
        foreground: "var(--foreground)",
        border: "var(--border)",
        accent: "var(--accent)",
        secondary: "var(--text-secondary)",
        primary: {
          DEFAULT: "#2563eb", // Professional blue
          dark: "#3b82f6",
        },
      },
      borderColor: {
        DEFAULT: "var(--border)",
        border: "var(--border)",
      },
      textColor: {
        secondary: "var(--text-secondary)",
      },
    },
  },
  plugins: [],
};
export default config;
