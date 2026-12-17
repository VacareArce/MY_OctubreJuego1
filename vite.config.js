import { defineConfig } from 'vite';

// base './' permite publicar el juego en itch.io o GitHub Pages sin cambios.
export default defineConfig({
  base: './',
  server: { port: 5173 },
});
