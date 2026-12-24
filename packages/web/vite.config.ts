import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const resolvePath = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  base: './',
  plugins: [react()],
  define: {
    'process.env.NODE_DEBUG': 'undefined',
  },
  resolve: {
    alias: {
      '@vanflux/viking-core': resolvePath('../core/src/index.ts'),
    },
  },
  optimizeDeps: {
    include: ['@vanflux/viking-core > antlr4ts', '@vanflux/viking-core > events', '@vanflux/viking-core > unraw'],
  },
  test: {
    include: ['tests/**/*.test.ts'],
  },
});
