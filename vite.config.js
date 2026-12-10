import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [tailwindcss()],
  server: { open: '/footer-01.html' },
  preview: { open: '/footer-01.html' },
  build: {
    rollupOptions: { input: 'footer-01.html' },
  },
});
