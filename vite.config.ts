// Written by Thomas Conway.
// Vite config for the Permission Replay viewer. The app is a static client.

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
});
