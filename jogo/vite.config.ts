import { defineConfig } from 'vite';
export default defineConfig({ base: './', build: { chunkSizeWarningLimit: 2000, assetsInlineLimit: 0 }, server: { host: '127.0.0.1' }, preview: { host: '127.0.0.1' } });
