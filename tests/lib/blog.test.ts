import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { blogPostPath, blogRoutes, publishedPosts, type BlogPostView } from '../../src/lib/blog';
import { blogPostViewArb, collidingBlogPostViewArb } from '../support/arbitraries';

/** Mixed collections: wide-ranging entries plus entries that collide on date and slug. */
const postCollectionArb: fc.Arbitrary<BlogPostView[]> = fc.array(
  fc.oneof(blogPostViewArb, collidingBlogPostViewArb),
  { maxLength: 12 },
);

function post(overrides: Partial<BlogPostView> & { slug: string }): BlogPostView {
  return {
    path: blogPostPath(overrides.slug),
    title: 'A post',
    description: 'd'.repeat(140),
    pubDate: new Date('2024-01-01T00:00:00.000Z'),
    author: 'Kayra Bridge Fund',
    tags: [],
    draft: false,
    ...overrides,
  };
}

describe('publishedPosts', () => {
  it('drops drafts and orders most recent first, breaking ties on slug', () => {
    const entries = [
      post({ slug: 'older', pubDate: new Date('2024-01-01T00:00:00.000Z') }),
      post({ slug: 'draft-post', pubDate: new Date('2030-01-01T00:00:00.000Z'), draft: true }),
      post({ slug: 'newest', pubDate: new Date('2025-05-05T00:00:00.000Z') }),
      post({ slug: 'a-tie', pubDate: new Date('2024-01-01T00:00:00.000Z') }),
    ];

    expect(publishedPosts(entries).map((entry) => entry.slug)).toEqual([
      'newest',
      'a-tie',
      'older',
    ]);
  });

  it('does not mutate its input', () => {
    const entries = [post({ slug: 'b' }), post({ slug: 'a', pubDate: new Date('2025-01-01') })];
    const order = entries.map((entry) => entry.slug);

    publishedPosts(entries);

    expect(entries.map((entry) => entry.slug)).toEqual(order);
  });

  /**
   * Feature: kayra-bridge-fund-website, Property 9: Published post selection excludes drafts and orders by recency
   *
   * **Validates: Requirements 4.4, 5.4, 5.5**
   */
  it('Feature: kayra-bridge-fund-website, Property 9: Published post selection excludes drafts and orders by recency', () => {
    fc.assert(
      fc.property(postCollectionArb, (entries) => {
        const selected = publishedPosts(entries);
        const expected = entries.filter((entry) => !entry.draft);

        // Exactly the non-draft entries, nothing added, nothing dropped.
        expect(selected).toHaveLength(expected.length);
        for (const entry of expected) {
          expect(selected).toContain(entry);
        }
        for (const entry of selected) {
          expect(entry.draft).toBe(false);
        }

        // Descending publication date, ties on ascending slug.
        for (let index = 1; index < selected.length; index += 1) {
          const previous = selected[index - 1]!;
          const current = selected[index]!;
          expect(previous.pubDate.getTime()).toBeGreaterThanOrEqual(current.pubDate.getTime());
          if (previous.pubDate.getTime() === current.pubDate.getTime()) {
            expect(previous.slug <= current.slug).toBe(true);
          }
        }

        // Idempotent.
        expect(publishedPosts(selected)).toEqual(selected);
      }),
      { numRuns: 200 },
    );
  });
});

describe('blogRoutes', () => {
  /**
   * Feature: kayra-bridge-fund-website, Property 10: A route is generated for exactly the non-draft posts
   *
   * The Sitemap half of this property is verified against the build output in task 12.2;
   * here the route set is the thing `getStaticPaths` consumes, and a slug with no route
   * cannot reach the sitemap.
   *
   * **Validates: Requirements 1.2, 4.1, 4.4, 5.4**
   */
  it('Feature: kayra-bridge-fund-website, Property 10: A route is generated for exactly the non-draft posts', () => {
    fc.assert(
      fc.property(postCollectionArb, (entries) => {
        const routes = blogRoutes(entries);
        const routeSlugs = routes.map((route) => route.slug);

        const publishedSlugs = entries.filter((entry) => !entry.draft).map((entry) => entry.slug);
        const draftOnlySlugs = entries
          .filter((entry) => entry.draft)
          .map((entry) => entry.slug)
          .filter((slug) => !publishedSlugs.includes(slug));

        // Same slug set as the non-draft entries.
        expect(new Set(routeSlugs)).toEqual(new Set(publishedSlugs));
        // A slug that only ever appears on a draft gets no route.
        for (const slug of draftOnlySlugs) {
          expect(routeSlugs).not.toContain(slug);
        }
        // One route per published entry, in published order.
        expect(routeSlugs).toEqual(publishedPosts(entries).map((entry) => entry.slug));
      }),
      { numRuns: 200 },
    );
  });
});
