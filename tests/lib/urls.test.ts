import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { SITE } from '../../src/config/site';
import { absoluteUrl, isCurrentPath, normalizePath } from '../../src/lib/urls';
import { routePathArb } from '../support/arbitraries';

/**
 * The canonical-form rule, stated independently of the implementation: a normalized
 * path ends with `/` unless its final segment names a file with an extension.
 */
const FILE_EXTENSION = /\.[A-Za-z0-9]+$/;

function namesAFile(path: string): boolean {
  const segments = path.split('/');
  return FILE_EXTENSION.test(segments.pop() ?? '');
}

describe('normalizePath', () => {
  it('normalizes the documented examples', () => {
    expect(normalizePath('')).toBe('/');
    expect(normalizePath('/')).toBe('/');
    expect(normalizePath('services')).toBe('/services/');
    expect(normalizePath('/blog//a')).toBe('/blog/a/');
    expect(normalizePath('/robots.txt')).toBe('/robots.txt');
    expect(normalizePath('/sitemap-index.xml')).toBe('/sitemap-index.xml');
    expect(normalizePath('/services/')).toBe('/services/');
  });

  it('neutralizes protocol-relative and backslash authority escapes', () => {
    expect(normalizePath('//evil.com/x')).toBe('/evil.com/x/');
    expect(normalizePath('/\\evil.com/x')).toBe('/evil.com/x/');
    expect(new URL(normalizePath('/\\evil.com/x'), SITE.baseUrl).origin).toBe(
      new URL(SITE.baseUrl).origin,
    );
  });

  /**
   * Feature: kayra-bridge-fund-website, Property 2: Path normalization is idempotent and canonical
   *
   * **Validates: Requirements 2.3, 11.3**
   */
  it('Feature: kayra-bridge-fund-website, Property 2: Path normalization is idempotent and canonical', () => {
    fc.assert(
      fc.property(routePathArb, (path) => {
        const normalized = normalizePath(path);

        expect(normalized.startsWith('/')).toBe(true);
        expect(normalized).not.toContain('//');
        expect(normalized).not.toContain('\\');
        // Trailing slash exactly when the path does not name a file.
        expect(normalized.endsWith('/')).toBe(!namesAFile(normalized));
        // Idempotent.
        expect(normalizePath(normalized)).toBe(normalized);
      }),
      { numRuns: 200 },
    );
  });
});

describe('absoluteUrl', () => {
  it('resolves against the configured base URL by default', () => {
    expect(absoluteUrl('/services')).toBe('https://kayrabridgefund.com/services/');
    expect(absoluteUrl('/', 'https://example.test')).toBe('https://example.test/');
    expect(absoluteUrl('/sitemap-index.xml', 'https://example.test')).toBe(
      'https://example.test/sitemap-index.xml',
    );
  });
});

describe('isCurrentPath', () => {
  it('matches exactly, never by prefix', () => {
    expect(isCurrentPath('/services/', '/services/')).toBe(true);
    expect(isCurrentPath('/services/', '/services')).toBe(true);
    expect(isCurrentPath('/', '/services/')).toBe(false);
    expect(isCurrentPath('/blog/', '/blog/my-post/')).toBe(false);
  });
});
