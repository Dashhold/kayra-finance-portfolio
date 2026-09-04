import fc from 'fast-check';

import type { SiteConfig } from '../../src/config/site';
import { blogPostPath, type BlogPostView } from '../../src/lib/blog';

/**
 * Shared fast-check generators.
 *
 * Strings are assembled from single-code-unit ASCII characters rather than through
 * `fc.string({ minLength, maxLength })`, because the built-in bounds count grapheme
 * units — the length assertions in the metadata properties need `String.length` to
 * equal the requested length exactly.
 */
const TEXT_CHARS = [...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 ,.-'];

/** A string whose `.length` is guaranteed to fall in `[minLength, maxLength]`. */
export function asciiTextOfLength(minLength: number, maxLength: number): fc.Arbitrary<string> {
  return fc
    .array(fc.constantFrom(...TEXT_CHARS), { minLength, maxLength })
    .map((chars) => chars.join(''));
}

/** Non-empty single-line text, for names, labels, and other short content values. */
export const shortTextArb: fc.Arbitrary<string> = asciiTextOfLength(1, 40);

const SEGMENT_CHARS = [...'abcdefghijklmnopqrstuvwxyz0123456789-_'];

const pathSegmentArb: fc.Arbitrary<string> = fc
  .array(fc.constantFrom(...SEGMENT_CHARS), { minLength: 1, maxLength: 10 })
  .map((chars) => chars.join(''));

const fileSegmentArb: fc.Arbitrary<string> = fc
  .tuple(pathSegmentArb, fc.constantFrom('txt', 'xml', 'png', 'svg', 'json', 'webp'))
  .map(([name, extension]) => `${name}.${extension}`);

/**
 * Route paths in the shapes real callers pass: clean routes, file routes, missing
 * leading slashes, duplicate slashes, Windows-style backslashes, and empty values.
 */
export const routePathArb: fc.Arbitrary<string> = fc.oneof(
  fc.constantFrom(
    '',
    '/',
    '//',
    '///',
    ' ',
    ' /services/ ',
    'services',
    '/robots.txt',
    '/sitemap-index.xml',
    '/blog//my-post',
    '\\about\\',
    '//evil.com/x',
    '/\\evil.com/x',
  ),
  fc
    .tuple(
      fc.constantFrom('', '/', '//', '\\'),
      fc.array(
        fc
          .tuple(fc.constantFrom('/', '//', '\\', '/\\'), fc.oneof(pathSegmentArb, fileSegmentArb))
          .map(([separator, segment]) => separator + segment),
        { maxLength: 4 },
      ),
      fc.constantFrom('', '/', '//'),
    )
    .map(([prefix, parts, suffix]) => prefix + parts.join('') + suffix),
);

/** Clean route paths only — for callers that need a plausible canonical path. */
export const cleanRoutePathArb: fc.Arbitrary<string> = fc
  .array(pathSegmentArb, { minLength: 0, maxLength: 3 })
  .map((segments) => (segments.length === 0 ? '/' : `/${segments.join('/')}/`));

/** Origin-only base URLs: scheme, host, optional port. No path, query, or fragment. */
export const baseUrlArb: fc.Arbitrary<string> = fc
  .tuple(
    fc.constantFrom('https', 'http'),
    fc.domain(),
    fc.option(fc.integer({ min: 1, max: 65535 }), { nil: undefined }),
  )
  .map(([scheme, host, port]) => `${scheme}://${host}${port === undefined ? '' : `:${port}`}`);

/** Two base URLs guaranteed to have different origins. */
export const distinctBaseUrlsArb: fc.Arbitrary<[string, string]> = fc
  .tuple(baseUrlArb, baseUrlArb)
  .filter(([first, second]) => new URL(first).origin !== new URL(second).origin);

/**
 * Content text that includes the characters a JSON-LD block has to survive: angle
 * brackets, ampersands, and quotes, with a literal `</script>` injected some of the time.
 */
const RICH_TEXT_CHARS = [...'abcdefghijklmnopqrstuvwxyz 0123456789<>&"\'/-'];

export const richTextArb: fc.Arbitrary<string> = fc
  .tuple(
    fc.array(fc.constantFrom(...RICH_TEXT_CHARS), { minLength: 1, maxLength: 40 }),
    fc.option(fc.constantFrom('</script>', '<b>', '&amp;'), { nil: undefined }),
  )
  .map(([chars, injected]) => `${chars.join('')}${injected ?? ''}`);

const assetPathArb = (extension: string): fc.Arbitrary<string> =>
  fc
    .tuple(fc.constantFrom('/images', 'images', '/assets//brand'), fc.constantFrom('logo', 'mark', 'og'))
    .map(([dir, name]) => `${dir}/${name}.${extension}`);

/** Alternate Site_Config values, so the properties quantify over configuration. */
export const siteConfigArb: fc.Arbitrary<SiteConfig> = fc.record({
  baseUrl: baseUrlArb,
  name: richTextArb,
  legalName: richTextArb,
  email: fc.emailAddress(),
  phone: fc.constantFrom('+1-000-000-0000', '+1 (555) 010-9999', '+44 20 7946 0000'),
  businessHours: richTextArb,
  areaServed: richTextArb,
  addressStreet: richTextArb,
  addressLocality: richTextArb,
  addressRegion: richTextArb,
  addressCountry: fc.constantFrom('IN', 'US', 'GB'),
  defaultDescription: richTextArb,
  defaultShareImage: assetPathArb('png'),
  logoPath: assetPathArb('svg'),
  formEndpoint: fc.constantFrom('https://formspree.io/f/abc123', 'https://forms.example.test/submit'),
  formRedirectField: fc.constantFrom('_next', '_redirect'),
});

const SLUG_CHARS = [...'abcdefghijklmnopqrstuvwxyz0123456789-'];

export const slugArb: fc.Arbitrary<string> = fc
  .array(fc.constantFrom(...SLUG_CHARS), { minLength: 1, maxLength: 12 })
  .map((chars) => chars.join(''))
  // A slug that ends in a dot-extension shape would normalize without a trailing slash;
  // content slugs never do.
  .filter((slug) => !slug.startsWith('-') && !slug.endsWith('-'));

const postDateArb: fc.Arbitrary<Date> = fc.date({
  min: new Date('2015-01-01T00:00:00.000Z'),
  max: new Date('2035-01-01T00:00:00.000Z'),
  noInvalidDate: true,
});

/** Dates drawn from a tiny pool, so equal `pubDate` values (and tie-breaks) actually occur. */
const clusteredDateArb: fc.Arbitrary<Date> = fc.constantFrom(
  new Date('2024-01-01T00:00:00.000Z'),
  new Date('2024-06-15T09:30:00.000Z'),
  new Date('2025-03-02T12:00:00.000Z'),
);

function postArbFrom(
  dateArb: fc.Arbitrary<Date>,
  slugSource: fc.Arbitrary<string>,
): fc.Arbitrary<BlogPostView> {
  return fc
    .record({
      slug: slugSource,
      title: asciiTextOfLength(1, 60),
      description: asciiTextOfLength(120, 160),
      pubDate: dateArb,
      updatedDate: fc.option(dateArb, { nil: undefined }),
      author: shortTextArb,
      tags: fc.array(shortTextArb, { maxLength: 3 }),
      draft: fc.boolean(),
      image: fc.option(assetPathArb('png'), { nil: undefined }),
    })
    .map((fields) => ({ ...fields, path: blogPostPath(fields.slug) }));
}

/** A Blog_Post view with wide-ranging dates and slugs. */
export const blogPostViewArb: fc.Arbitrary<BlogPostView> = postArbFrom(postDateArb, slugArb);

/** Blog_Post views that collide on date and slug, for ordering and route-set properties. */
export const collidingBlogPostViewArb: fc.Arbitrary<BlogPostView> = postArbFrom(
  clusteredDateArb,
  fc.constantFrom('alpha', 'beta', 'gamma', 'delta'),
);
