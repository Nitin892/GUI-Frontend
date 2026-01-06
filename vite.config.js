import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      usePolling: true,
    },
    hmr: {
      overlay: true,
    },
    host: true, // allow external access
    allowedHosts: ["starla-abeyant-extollingly.ngrok-free.dev"],
  },
});
