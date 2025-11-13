import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        "federal-blue": "#3B4D82",
      },
      fontFamily: {
        sans: ['"neue-haas-grotesk-display"', 'system-ui', 'sans-serif'],
        serif: ['"Spectral"', 'serif'],
        mono: ['"ocr-b"', 'monospace'],
        ocr: ['"ocr-b"', 'monospace'],
      },
      fontWeight: {
        light: '300',
        normal: '400',
      },
    },
  },
  plugins: [],
};

export default config;

