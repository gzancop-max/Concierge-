import { defineConfig } from 'vite';
// só woff2: todo navegador que roda o jogo o lê, e são 8 arquivos a menos
const soWoff2 = {
  name: 'so-woff2',
  enforce: 'pre' as const,
  transform: (c: string, id: string) => (id.includes('@fontsource') && id.endsWith('.css') ? c.replace(/,\s*url\([^)]*\.woff\)\s*format\(['"]woff['"]\)/g, '') : null),
};
export default defineConfig({ base: './', plugins: [soWoff2], build: { chunkSizeWarningLimit: 2000, assetsInlineLimit: 0 }, server: { host: '127.0.0.1' }, preview: { host: '127.0.0.1' } });
