/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#060e20",
        surface: "#0b1326",
        panel: "#131b2e",
        raised: "#222a3d",
        line: "#424754",
        ink: "#dae2fd",
        muted: "#9da6bd",
        primary: "#adc6ff",
        "primary-strong": "#4d8eff",
        success: "#4edea3",
        warning: "#ffb95f",
        danger: "#ffb4ab"
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"]
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(173,198,255,.2), 0 18px 50px rgba(0,0,0,.25)"
      }
    }
  },
  plugins: []
};
