import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts', 'bin/smart-env.ts'],
  format: ['cjs', 'esm'],
  dts: true,
  clean: true,
  sourcemap: true,
  splitting: false,
});
