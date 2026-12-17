import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { viteMongoDbApiPlugin } from './scripts/vite-mongodb-api.mjs';

export default defineConfig({
  plugins: [react(), viteMongoDbApiPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  optimizeDeps: {
    entries: ['index.html'],
  },
  server: {
    port: 3000,
    host: '0.0.0.0',
    strictPort: true,
    watch: {
      ignored: [
        '**/backend/**',
        '**/dist/**',
        '**/dist-host/**',
        '**/frontend/**',
        '**/assets/**',
        '**/public/sitemap.xml',
        '**/sitemap.xml',
        '**/*.zip',
      ],
    },
  },
  preview: {
    port: 3000,
    host: '0.0.0.0',
    strictPort: true,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
