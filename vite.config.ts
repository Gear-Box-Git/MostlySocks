import { defineConfig } from 'vitest/config';
import preact from '@preact/preset-vite';
import pkg from './package.json' with { type: 'json' };

export default defineConfig({
  base: './',
  plugins: [preact()],
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  // Everything, fonts included, is inlined so the offline download can be one HTML file.
  build: { target: 'es2022', assetsInlineLimit: 1_000_000, cssCodeSplit: false, modulePreload: false, rollupOptions: { output: { inlineDynamicImports: true } } },
  test: { include: ['tests/unit/**/*.test.ts', 'tests/unit/**/*.test.tsx'], environment: 'node' },
});
