import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(moduleId) {
          if (moduleId.includes("node_modules/react") || moduleId.includes("node_modules/@remix-run")) {
            return "react";
          }
          if (moduleId.includes("node_modules/mathlive")) {
            return "editor";
          }
          if (moduleId.includes("node_modules/xlsx")) {
            return "spreadsheet";
          }
          if (moduleId.includes("node_modules/antd") || moduleId.includes("node_modules/@ant-design")) {
            return "ant-design";
          }
        },
      },
    },
  },
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    open: false,
  },
});
