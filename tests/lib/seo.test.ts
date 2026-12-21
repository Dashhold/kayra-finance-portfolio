import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { SITE } from '../../src/config/site';
import { DEFAULT_KEYWORDS, renderKeywords } from '../../src/data/keywords';
import {
  DESCRIPTION_MAX_LENGTH,
  DESCRIPTION_MIN_LENGTH,
  TITLE_MAX_LENGTH,
  resolveMeta,
  validateMeta,
  type SeoProps,
} from '../../src/lib/seo';
import { absoluteUrl } from '../../src/lib/urls';
import { asciiTextOfLength, cleanRoutePathArb, shortTextArb } from '../support/arbitraries';

const nonBlank = (value: string): boolean => value.trim() !== '';

const textOfLength = (length: number): fc.Arbitrary<string> => asciiTextOfLength(length, length);

/**
 * Lengths concentrated on the validation boundaries, with a random tail. Uniform random
 * lengths would almost never land on 60/61 or 119/120/160/161, which are the only values
 * that distinguish an exact bound from an off-by-one.
 */
const lengthArb = (boundaries: readonly number[], max: number): fc.Arbitrary<number> =>
  fc.oneof(
    { arbitrary: fc.constantFrom(...boundaries), weight: 3 },
    { arbitrary: fc.integer({ min: 0, max }), weight: 1 },
  );

const imagePathArb: fc.Arbitrary<string> = fc
  .tuple(fc.constantFrom('/images', 'images', '/images//social'), fc.constantFrom('a', 'og-x', 'share'), fc.constantFrom('png', 'jpg', 'webp'))
  .map(([dir, name, extension]) => `${dir}/${name}.${extension}`);

const seoPropsArb: fc.Arbitrary<SeoProps> = fc.record({
  title: shortTextArb,
  description: fc.option(asciiTextOfLength(1, 200).filter(nonBlank), { nil: undefined }),
  path: cleanRoutePathArb,
  image: fc.option(imagePathArb, { nil: undefined }),
  type: fc.option(fc.constantFrom<'website' | 'article'>('website', 'article'), { nil: undefined }),
});

describe('resolveMeta', () => {
  it('resolves a fully supplied set of props', () => {
    const resolved = resolveMeta({
      title: 'Services',
      description: 'x'.repeat(140),
      path: '/services',
      image: '/images/services.png',
      type: 'article',
      keywords: ['business loan', 'Business Loan', 'AIF funding'],
    });

    expect(resolved).toEqual({
      title: 'Services',
      description: 'x'.repeat(140),
      canonical: 'https://kayrabridgefund.com/services/',
      image: 'https://kayrabridgefund.com/images/services.png',
      type: 'article',
      siteName: SITE.name,
      // Rendered and de-duplicated case-insensitively, keeping the first spelling seen.
      keywords: 'business loan, AIF funding',
    });
  });

  it('treats a blank description, image, or keyword list as unsupplied', () => {
    const resolved = resolveMeta({
      title: 'Home',
      path: '/',
      description: '   ',
      image: '',
      keywords: [],
    });

    expect(resolved.description).toBe(SITE.defaultDescription);
    expect(resolved.image).toBe(absoluteUrl(SITE.defaultShareImage));
    // An empty list falls back to the default set rather than emitting an empty tag.
    expect(resolved.keywords).toBe(renderKeywords(DEFAULT_KEYWORDS));
    expect(resolved.keywords).toContain('Kayra Dhansiddhi');
  });

  /**
   * Feature: kayra-bridge-fund-website, Property 4: Omitted metadata resolves to the configured defaults
   *
   * **Validates: Requirements 2.6, 2.9**
   */
  it('Feature: kayra-bridge-fund-website, Property 4: Omitted metadata resolves to the configured defaults', () => {
    fc.assert(
      fc.property(seoPropsArb, (props) => {
        const resolved = resolveMeta(props);

        expect(resolved.description).toBe(props.description ?? SITE.defaultDescription);
        expect(resolved.image).toBe(absoluteUrl(props.image ?? SITE.defaultShareImage));
      }),
      { numRuns: 200 },
    );
  });
});

describe('validateMeta', () => {
  it('accepts compliant metadata and reports the offending field otherwise', () => {
    expect(validateMeta({ title: 'a'.repeat(60), description: 'd'.repeat(120) })).toEqual([]);
    expect(validateMeta({ title: 'a'.repeat(61), description: 'd'.repeat(140) })).toEqual([
      { field: 'title', reason: 'too-long', actual: 61, limit: TITLE_MAX_LENGTH },
    ]);
    expect(validateMeta({ title: 'a', description: 'd'.repeat(119) })).toEqual([
      { field: 'description', reason: 'too-short', actual: 119, limit: DESCRIPTION_MIN_LENGTH },
    ]);
    expect(validateMeta({ title: 'a', description: 'd'.repeat(161) })).toEqual([
      { field: 'description', reason: 'too-long', actual: 161, limit: DESCRIPTION_MAX_LENGTH },
    ]);
  });

  /**
   * Feature: kayra-bridge-fund-website, Property 5: Metadata length validation is exact
   *
   * **Validates: Requirements 2.8**
   */
  it('Feature: kayra-bridge-fund-website, Property 5: Metadata length validation is exact', () => {
    const titleArb = lengthArb([0, 1, 58, 59, 60, 61, 62], 120).chain(textOfLength);
    const descriptionArb = lengthArb([0, 1, 118, 119, 120, 121, 158, 159, 160, 161, 162], 220).chain(
      textOfLength,
    );

    fc.assert(
      fc.property(titleArb, descriptionArb, (title, description) => {
        const issues = validateMeta({ title, description });

        const titleViolates = title.length > TITLE_MAX_LENGTH;
        const descriptionViolates =
          description.length < DESCRIPTION_MIN_LENGTH || description.length > DESCRIPTION_MAX_LENGTH;

        // Reported if and only if a bound is broken.
        expect(issues.some((issue) => issue.field === 'title')).toBe(titleViolates);
        expect(issues.some((issue) => issue.field === 'description')).toBe(descriptionViolates);
        expect(issues.length === 0).toBe(!titleViolates && !descriptionViolates);

        // Every reported issue names its field and carries the measured length.
        for (const issue of issues) {
          expect(['title', 'description']).toContain(issue.field);
          expect(issue.actual).toBe(
            issue.field === 'title' ? title.length : description.length,
          );
        }
      }),
      { numRuns: 300 },
    );
  });
});
