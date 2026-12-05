import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "var(--navy-950)",
          900: "var(--navy-900)",
          800: "var(--navy-800)",
        },
        blue: {
          700: "var(--blue-700)",
          600: "var(--blue-600)",
          500: "var(--blue-500)",
          400: "var(--blue-400)",
        },
        cyan: {
          400: "var(--cyan-400)",
        },
        ice: {
          50: "var(--ice-50)",
        },
        gray: {
          600: "var(--gray-600)",
          400: "var(--gray-400)",
          200: "var(--gray-200)",
          100: "var(--gray-100)",
        },
        success: "var(--success)",
        warning: "var(--warning)",
        danger: "var(--danger)",
      },
      fontFamily: {
        sans: ["var(--font-jakarta)", "system-ui", "-apple-system", "sans-serif"],
      },
      boxShadow: {
        floating: "0 12px 32px rgba(4, 9, 20, 0.08)",
      },
      transitionTimingFunction: {
        "out-expo": "var(--ease-out-expo)",
        spring: "var(--ease-spring)",
      },
    },
  },
  plugins: [],
};

export default config;