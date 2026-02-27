// Legacy configuration for the original Vite-based prototype.
// The application has since migrated to Next.js 14; this file can be deleted.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true
  },
  build: {
    target: 'es2018'
  }
});
