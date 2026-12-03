import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        term: { bg: "#0a0f0a", fg: "#33ff66", amber: "#ffb000", line: "#1d3a24", dim: "#1f8f3d" },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "Noto Sans Mono CJK SC", "Sarasa Mono SC", "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
