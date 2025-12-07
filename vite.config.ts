import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,  // Allow access from ngrok and other external hosts
    allowedHosts: ['.ngrok-free.app']  // すべての*.ngrok-free.appを許可
  }
});
