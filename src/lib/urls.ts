import { SITE } from '../config/site';

/**
 * A final path segment "names a file" when it ends in a dot followed by one or more
 * alphanumerics (`/robots.txt`, `/sitemap-index.xml`). Those paths keep their exact
 * form; everything else is a directory route and gets a trailing slash, which is what
 * keeps canonical links, sitemap entries, and nav hrefs agreeing byte-for-byte with
 * `trailingSlash: 'always'`.
 */
const FILE_EXTENSION = /\.[A-Za-z0-9]+$/;

function finalSegment(path: string): string {
  const segments = path.split('/');
  return segments[segments.length - 1] ?? '/';
}

/**
 * Canonical form of a route path: rooted at `/`, no repeated slashes, trailing slash
 * unless the final segment names a file. Idempotent — `normalizePath(normalizePath(p))`
 * always equals `normalizePath(p)`.
 */
export function normalizePath(path: string): string {
  // Backslashes collapse into slashes before duplicate slashes are collapsed: the URL
  // parser reads a leading `/\` as an authority, so `/\evil.com/` would otherwise be
  // able to escape the configured origin once handed to `new URL()`.
  const collapsed = path.trim().replace(/\\/g, '/').replace(/\/{2,}/g, '/');
  const rooted = collapsed.startsWith('/') ? collapsed : `/${collapsed}`;
  const withoutTrailing = rooted.replace(/\/+$/, '');

  if (withoutTrailing === '') return '/';

  return FILE_EXTENSION.test(finalSegment(withoutTrailing)) ? withoutTrailing : `${withoutTrailing}/`;
}

/**
 * Absolute URL for a route path, resolved against the configured base URL. This is the
 * only place absolute URLs are constructed, so canonical links, Open Graph tags, JSON-LD,
 * and robots.txt cannot drift from Site_Config (Requirements 2.3, 4.2, 4.3, 11.3).
 *
 * The path is resolved against the base origin, so a base URL carrying a sub-path is not
 * treated as a deployment prefix — the site is served from an origin root.
 */
export function absoluteUrl(path: string, baseUrl: string = SITE.baseUrl): string {
  return new URL(normalizePath(path), baseUrl).href;
}

/**
 * Whether a navigation href points at the current route. Exact match on normalized
 * paths, never a prefix match, so `/` does not mark itself current on `/services/`
 * and at most one navigation item is ever current (Requirement 1.5).
 */
export function isCurrentPath(navHref: string, currentPath: string): boolean {
  return normalizePath(navHref) === normalizePath(currentPath);
}
