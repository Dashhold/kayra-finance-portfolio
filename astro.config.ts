import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { SITE } from './src/config/site';

// Routes that must stay out of the sitemap. Draft blog posts never reach it because
// no route is generated for them, so only the form confirmation page needs filtering.
const NOINDEX_ROUTES = new Set(['/thank-you/']);

export default defineConfig({
  site: SITE.baseUrl,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  vite: { plugins: [tailwindcss()] },
  integrations: [
    sitemap({
      filter: (page) => !NOINDEX_ROUTES.has(new URL(page).pathname),
    }),
  ],
});
