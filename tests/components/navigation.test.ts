import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import fc from 'fast-check';
import { parseHTML } from 'linkedom';
import { beforeAll, describe, expect, it } from 'vitest';

import SiteHeader from '../../src/components/SiteHeader.astro';
import { PRIMARY_NAV } from '../../src/data/navigation';
import { normalizePath } from '../../src/lib/urls';
import { cleanRoutePathArb } from '../support/arbitraries';

let container: AstroContainer;

beforeAll(async () => {
  container = await AstroContainer.create();
});

const ORIGIN = 'https://kayrabridgefund.com';

/** Renders the header as it renders during a build: current route taken from the request. */
async function renderHeader(currentPath: string) {
  const html = await container.renderToString(SiteHeader, {
    request: new Request(new URL(currentPath, ORIGIN)),
  });
  const { document } = parseHTML(`<!doctype html><html lang="en"><body>${html}</body></html>`);
  return document;
}

/**
 * The header renders the link set twice: the horizontal bar for `lg` and up, and the
 * off-canvas sidebar below it. Both are in the DOM at once and CSS decides which is visible,
 * so every navigation assertion is scoped to one `<nav>` landmark at a time — a flat
 * `nav a` query would see both sets and conflate them.
 */
function navLandmarks(document: Document): Element[] {
  const navs = [...document.querySelectorAll('nav')];
  // Desktop bar + mobile sidebar. If this count changes, the scoping below is wrong.
  expect(navs).toHaveLength(2);
  return navs;
}

function linksIn(nav: Element): HTMLAnchorElement[] {
  return [...nav.querySelectorAll('a')] as HTMLAnchorElement[];
}

const NAV_PATHS = PRIMARY_NAV.map((item) => normalizePath(item.href));

/** Nav routes as a visitor may arrive at them: canonical, and without the trailing slash. */
const navPathArb: fc.Arbitrary<string> = fc
  .tuple(fc.constantFrom(...NAV_PATHS), fc.boolean())
  .map(([path, stripSlash]) =>
    stripSlash && path !== '/' ? path.replace(/\/$/, '') : path,
  );

/** Paths that are not navigation routes: blog posts, the confirmation page, unknown URLs. */
const offNavPathArb: fc.Arbitrary<string> = fc
  .oneof(
    fc.constantFrom('/thank-you/', '/blog/a-post/', '/blog/deeper/post/', '/does-not-exist/'),
    cleanRoutePathArb,
  )
  .filter((path) => !NAV_PATHS.includes(normalizePath(path)));

describe('SiteHeader / SiteNav', () => {
  it('links every marketing page and the blog index, and renders the logo through astro:assets', async () => {
    const document = await renderHeader('/');

    // Both the desktop bar and the mobile sidebar carry the full link set, in order.
    for (const nav of navLandmarks(document)) {
      const hrefs = linksIn(nav).map((link) => link.getAttribute('href'));
      expect(hrefs).toEqual(PRIMARY_NAV.map((item) => item.href));
    }

    // Each nav landmark is distinctly labelled, so they are not announced as duplicates.
    const labels = navLandmarks(document).map((nav) => nav.getAttribute('aria-label'));
    expect(new Set(labels).size).toBe(labels.length);

    // The sidebar is a <details> disclosure, so it opens without client JavaScript.
    const drawer = document.querySelector('details.mobile-nav');
    expect(drawer).not.toBeNull();
    expect(drawer?.querySelector('summary')).not.toBeNull();

    /**
     * The brand mark is a raster PNG, so it goes through `astro:assets` rather than being
     * inlined as SVG. That keeps `astro:assets` the only producer of `<img>` in the build,
     * which is the invariant Property 22 depends on — so the assertion here is not "no
     * images" but "every image carries dimensions, loading behaviour, and alt text".
     */
    const images = [...document.querySelectorAll('header img')];
    expect(images).toHaveLength(1);

    for (const image of images) {
      expect(image.getAttribute('alt')).toBeTruthy();
      expect(Number(image.getAttribute('width'))).toBeGreaterThan(0);
      expect(Number(image.getAttribute('height'))).toBeGreaterThan(0);
      expect(image.getAttribute('loading')).toMatch(/^(lazy|eager)$/);
    }

    // The home link is reachable and names its destination through the wordmark text.
    const homeLink = document.querySelector('header a[href="/"]');
    expect(homeLink).not.toBeNull();
    expect(homeLink?.textContent).toContain('Kayra');
  });

  /**
   * Feature: kayra-bridge-fund-website, Property 13: The navigation marks exactly the current route
   *
   * **Validates: Requirements 1.5**
   */
  it('Feature: kayra-bridge-fund-website, Property 13: The navigation marks exactly the current route', async () => {
    // Quantified over both nav landmarks: the desktop bar and the mobile sidebar have to
    // agree about the current route, since they are driven by the same PRIMARY_NAV array.
    await fc.assert(
      fc.asyncProperty(navPathArb, async (currentPath) => {
        for (const nav of navLandmarks(await renderHeader(currentPath))) {
          const marked = linksIn(nav).filter(
            (link) => link.getAttribute('aria-current') === 'page',
          );

          expect(marked).toHaveLength(1);
          expect(normalizePath(marked[0]?.getAttribute('href') ?? '')).toBe(
            normalizePath(currentPath),
          );
        }
      }),
      { numRuns: 40 },
    );

    await fc.assert(
      fc.asyncProperty(offNavPathArb, async (currentPath) => {
        for (const nav of navLandmarks(await renderHeader(currentPath))) {
          expect(
            linksIn(nav).filter((link) => link.getAttribute('aria-current') === 'page'),
          ).toHaveLength(0);
        }
      }),
      { numRuns: 40 },
    );
  });
});
