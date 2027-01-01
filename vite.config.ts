import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import tailwind from "tailwindcss";
import autoprefixer from "autoprefixer";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const target =
    env.VITE_API_BASE_URL?.trim()
      .replace(/\/+$/, "")
      .replace(/\/api(?:\/v1)?$/, "") || "http://127.0.0.1:8000";
  return {
    resolve: { preserveSymlinks: true },
    plugins: [react()],
    css: { postcss: { plugins: [tailwind({ content: ["./src/**/*.tsx"] }), autoprefixer()] } },
    server: { proxy: { "/api": { target, changeOrigin: true } } },
  };
});
