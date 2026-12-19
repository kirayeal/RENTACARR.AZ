import { defineConfig } from "vite";

// React's JSX is compiled by Vite's own esbuild, so no extra plugin is needed.
export default defineConfig({
  esbuild: { jsx: "automatic" },
  css: { modules: { localsConvention: "camelCaseOnly" } },
  build: { target: "es2022", sourcemap: false },
});
