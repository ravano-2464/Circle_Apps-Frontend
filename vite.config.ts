import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve("./src/"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          "vendor-react": ["react", "react-dom", "react-router-dom"],
          "vendor-chakra": ["@chakra-ui/react", "@emotion/react", "@emotion/styled", "framer-motion"],
          "vendor-data": ["@reduxjs/toolkit", "react-redux", "@tanstack/react-query", "axios"],
          "vendor-socket": ["socket.io-client"],
        },
      },
    },
  },
});
