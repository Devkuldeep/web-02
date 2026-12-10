import { readdirSync } from 'node:fs';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

// Every .html file in the project root is a page; no per-page wiring needed.
const pages = readdirSync(import.meta.dirname).filter((file) => file.endsWith('.html'));

export default defineConfig({
  plugins: [tailwindcss()],
  build: {
    rollupOptions: { input: pages },
  },
});
