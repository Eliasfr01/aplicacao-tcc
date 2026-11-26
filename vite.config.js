import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' permite abrir o build em qualquer pasta (ex.: preview ou servidor estático).
export default defineConfig({
  plugins: [react()],
  base: './',
  server: { port: 5173, open: true },
  test: { environment: 'node' },
});
