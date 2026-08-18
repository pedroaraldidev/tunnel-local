import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: {
    port: 4000,
    strictPort: true,
    allowedHosts: true,
    cors: true
  }
});
