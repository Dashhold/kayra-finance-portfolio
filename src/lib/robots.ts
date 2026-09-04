import { absoluteUrl } from './urls';

/** Path of the sitemap index emitted by `@astrojs/sitemap`. */
export const SITEMAP_INDEX_PATH = '/sitemap-index.xml';

/**
 * Robots_File body: crawling allowed for every agent, with the sitemap declared as an
 * absolute URL derived from the configured base URL (Requirements 4.3, 11.3).
 */
export function renderRobots(baseUrl: string): string {
  return [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${absoluteUrl(SITEMAP_INDEX_PATH, baseUrl)}`,
    '',
  ].join('\n');
}
