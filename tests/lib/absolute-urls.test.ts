import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { SITE, type SiteConfig } from '../../src/config/site';
import type { BlogPostView } from '../../src/lib/blog';
import { renderRobots } from '../../src/lib/robots';
import {
  blogPostingSchema,
  breadcrumbSchema,
  financialServiceSchema,
  organizationSchema,
} from '../../src/lib/schema';
import { resolveMeta } from '../../src/lib/seo';
import { absoluteUrl } from '../../src/lib/urls';
import { blogPostViewArb, distinctBaseUrlsArb, routePathArb } from '../support/arbitraries';

interface ProducedUrl {
  label: string;
  url: string;
}

const SITEMAP_LINE = /^Sitemap: (\S+)$/m;

/**
 * Every absolute URL the lib layer produces for one configuration, labelled by producer.
 *
 * The Sitemap `<loc>` clause of this property is checked against the build output in task
 * 12.2 — `@astrojs/sitemap` needs a real build, and it reads the same `SITE.baseUrl`
 * through `astro.config.ts`.
 */
function producedUrls(baseUrl: string, path: string, post: BlogPostView): ProducedUrl[] {
  const config: SiteConfig = { ...SITE, baseUrl };

  const meta = resolveMeta({ title: 'Kayra Bridge Fund', path, image: post.image }, config);
  const financialService = financialServiceSchema(config);
  const organization = organizationSchema(config);
  const blogPosting = blogPostingSchema(post, config);
  const breadcrumb = breadcrumbSchema(post, config);
  const breadcrumbItems = breadcrumb.itemListElement as { position: number; item: string }[];

  const sitemapUrl = SITEMAP_LINE.exec(renderRobots(baseUrl))?.[1];
  expect(sitemapUrl, 'robots.txt declares a Sitemap line').toBeDefined();

  return [
    { label: 'absoluteUrl(path)', url: absoluteUrl(path, baseUrl) },
    { label: 'resolveMeta canonical', url: meta.canonical },
    { label: 'resolveMeta image', url: meta.image },
    { label: 'FinancialService.url', url: String(financialService.url) },
    { label: 'Organization.url', url: String(organization.url) },
    { label: 'Organization.logo', url: String(organization.logo) },
    { label: 'BlogPosting.url', url: String(blogPosting.url) },
    ...(post.image === undefined
      ? []
      : [{ label: 'BlogPosting.image', url: String(blogPosting.image) }]),
    ...breadcrumbItems.map((item) => ({
      label: `BreadcrumbList item ${item.position}`,
      url: item.item,
    })),
    { label: 'robots.txt Sitemap', url: sitemapUrl as string },
  ];
}

describe('absolute URL derivation', () => {
  /**
   * Feature: kayra-bridge-fund-website, Property 1: Every absolute URL derives from the configured base URL
   *
   * **Validates: Requirements 2.3, 4.2, 4.3, 11.3, 11.5**
   */
  it('Feature: kayra-bridge-fund-website, Property 1: Every absolute URL derives from the configured base URL', () => {
    fc.assert(
      fc.property(distinctBaseUrlsArb, routePathArb, blogPostViewArb, ([first, second], path, post) => {
        const firstOrigin = new URL(first).origin;
        const secondOrigin = new URL(second).origin;

        const fromFirst = producedUrls(first, path, post);
        const fromSecond = producedUrls(second, path, post);

        expect(fromSecond.map((produced) => produced.label)).toEqual(
          fromFirst.map((produced) => produced.label),
        );

        for (const [index, produced] of fromFirst.entries()) {
          const counterpart = fromSecond[index]!;

          // Parses as a valid URL on the configured origin, for either configuration.
          expect(new URL(produced.url).origin, produced.label).toBe(firstOrigin);
          expect(new URL(counterpart.url).origin, counterpart.label).toBe(secondOrigin);
          expect(produced.url.startsWith(firstOrigin), produced.label).toBe(true);

          // Changing the base URL moves every producer together.
          expect(counterpart.url, produced.label).not.toBe(produced.url);
        }
      }),
      { numRuns: 200 },
    );
  });

  it('produces the configured origin for the default configuration', () => {
    const urls = producedUrls(SITE.baseUrl, '/blog/example-post/', {
      slug: 'example-post',
      path: '/blog/example-post/',
      title: 'Example post',
      description: 'd'.repeat(140),
      pubDate: new Date('2025-01-01T00:00:00.000Z'),
      author: 'Kayra Bridge Fund',
      tags: [],
      draft: false,
    });

    for (const produced of urls) {
      expect(produced.url.startsWith('https://kayrabridgefund.com/'), produced.label).toBe(true);
    }
  });
});
