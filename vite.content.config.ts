import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  plugins: [preact()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    target: 'chrome110',
    assetsInlineLimit: 200_000,
    sourcemap: false,
    lib: {
      entry: 'src/content/main.tsx',
      name: 'JsonLensContent',
      formats: ['iife'],
      fileName: () => 'content.js',
    },
  },
  define: {
    'process.env.NODE_ENV': '"production"',
  },
});
