import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        shell: "#F4EDE2",
        ink: "#173734",
        mist: "#FBF7F1",
        sand: "#F6EFE4",
        stone: "#556560",
        ember: "#BA6A3F",
        emberDeep: "#8E4B28",
        moss: "#2F715B",
        wheat: "#E8D3B8",
        amberSoft: "#F3E7D1",
        blushSoft: "#F5DDD8",
        mossSoft: "#DDEEE7"
      },
      fontFamily: {
        sans: ['"Inter"', "sans-serif"],
        display: ['"Inter"', "sans-serif"]
      },
      boxShadow: {
        panel: "0 24px 60px rgba(23, 55, 52, 0.12)",
        float: "0 16px 34px rgba(23, 55, 52, 0.08)"
      },
      borderRadius: {
        "5xl": "2rem"
      }
    }
  },
  plugins: []
};

export default config;
