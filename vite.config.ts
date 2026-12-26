import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/**
 * Puts a compressed copy beside each script and style, which the server sends to
 * browsers that accept it.
 */
const compressAssets = (): Plugin => ({
  name: 'compress-assets',
  writeBundle({ dir = '' }, bundle) {
    const files = Object.keys(bundle)
      .filter((name) => /\.(js|css)$/.test(name))
      .map((name) => join(dir, name));
    for (const file of files) {
      writeFileSync(`${file}.gz`, gzipSync(readFileSync(file)));
    }
  },
});

export default defineConfig({
  plugins: [react(), compressAssets()],
  resolve: { tsconfigPaths: true },
  server: {
    proxy: {
      '/api': { target: 'http://127.0.0.1:8080' },
    },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/index.spec.{ts,tsx}'],
    setupFiles: ['src/testUtils/setup.ts'],
    clearMocks: true,
    restoreMocks: true,
    unstubGlobals: true,
    unstubEnvs: true,
  },
});
