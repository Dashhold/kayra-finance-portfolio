/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

// getViteConfig hands Vitest the project's own Astro-aware Vite pipeline, which is
// what resolves the `astro:*` virtual modules and transforms `.astro` files. A bare
// `defineConfig` cannot do either, so the Container API component tests and the
// content-collection schema test would fail at module load.
export default getViteConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
