import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';

export default defineConfig({
  plugins: [preact()],
  root: 'src/popup',
  publicDir: '../../public',
  base: './',
  build: {
    outDir: '../../dist',
    emptyOutDir: true,
    target: 'chrome110',
    assetsInlineLimit: 200_000,
    sourcemap: false,
    modulePreload: { polyfill: false },
  },
});
