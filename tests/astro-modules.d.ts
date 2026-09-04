/**
 * `.astro` module typing for plain `tsc --noEmit`.
 *
 * The Container API tests import `.astro` components directly. Vitest resolves those
 * through Astro's own Vite pipeline (see `vitest.config.ts`), but `tsc` has no `.astro`
 * loader and reports TS2307 on every one of those imports.
 *
 * This wildcard declaration only applies where the compiler cannot resolve a real module,
 * so Astro's own tooling — which resolves `.astro` files precisely and keeps per-component
 * prop checking — takes precedence inside `.astro` files.
 */
declare module '*.astro' {
  const Component: import('astro/runtime/server/index.js').AstroComponentFactory;
  export default Component;
}
