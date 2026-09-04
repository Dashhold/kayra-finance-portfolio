import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { SITE } from '../../src/config/site';
import { DIRECTORS } from '../../src/data/directors';
import { FAQS } from '../../src/data/faq';
import {
  BRAND_KEYWORDS,
  DIRECTOR_NAME_KEYWORDS,
  dedupe,
  pageKeywords,
  renderKeywords,
} from '../../src/data/keywords';
import {
  BLOG_INDEX_NAME,
  SCHEMA_CONTEXT,
  blogPostingSchema,
  breadcrumbSchema,
  directorSchemas,
  faqSchema,
  financialServiceSchema,
  organizationSchema,
  serializeSchema,
  webSiteSchema,
} from '../../src/lib/schema';
import { BLOG_INDEX_PATH } from '../../src/lib/blog';
import { absoluteUrl } from '../../src/lib/urls';
import { blogPostViewArb, siteConfigArb } from '../support/arbitraries';

/**
 * Round-trips a block through the serialization the JSON-LD component emits, which is the
 * form Requirement 3.5 is about.
 */
function parseBlock(schema: Record<string, unknown>): Record<string, unknown> {
  const serialized = serializeSchema(schema);
  // Escaped, so a `</script>` sequence in content cannot close the script element.
  expect(serialized).not.toContain('<');
  expect(serialized).not.toContain('>');
  return JSON.parse(serialized) as Record<string, unknown>;
}

describe('business structured data', () => {
  it('builds the FinancialService and Organization blocks from Site_Config', () => {
    const expectedAddress = {
      '@type': 'PostalAddress',
      streetAddress: SITE.addressStreet,
      addressLocality: SITE.addressLocality,
      addressRegion: SITE.addressRegion,
      addressCountry: SITE.addressCountry,
    };

    const financialService = financialServiceSchema();
    expect(financialService).toMatchObject({
      '@context': SCHEMA_CONTEXT,
      '@type': 'FinancialService',
      name: SITE.name,
      description: SITE.defaultDescription,
      url: 'https://kayrabridgefund.com/',
      telephone: SITE.phone,
      email: SITE.email,
      areaServed: SITE.areaServed,
      address: expectedAddress,
    });

    const organization = organizationSchema();
    expect(organization).toMatchObject({
      '@context': SCHEMA_CONTEXT,
      '@type': 'Organization',
      name: SITE.name,
      legalName: SITE.legalName,
      url: 'https://kayrabridgefund.com/',
      logo: absoluteUrl(SITE.logoPath),
      address: expectedAddress,
    });
  });

  /**
   * Feature: kayra-bridge-fund-website, Property 6: Every structured data block is valid JSON carrying its configured fields
   *
   * **Validates: Requirements 3.1, 3.2, 3.5**
   */
  it('Feature: kayra-bridge-fund-website, Property 6: Every structured data block is valid JSON carrying its configured fields', () => {
    fc.assert(
      fc.property(siteConfigArb, (config) => {
        const financialService = parseBlock(financialServiceSchema(config));
        const organization = parseBlock(organizationSchema(config));

        for (const block of [financialService, organization]) {
          expect(block['@context']).toBe(SCHEMA_CONTEXT);
          expect(typeof block['@type']).toBe('string');
          expect(block['@type']).not.toBe('');
        }

        // FinancialService: business identity and contact fields (Requirement 3.1).
        expect(financialService['@type']).toBe('FinancialService');
        expect(financialService.name).toBe(config.name);
        expect(financialService.description).toBe(config.defaultDescription);
        expect(financialService.url).toBe(absoluteUrl('/', config.baseUrl));
        expect(financialService.telephone).toBe(config.phone);
        expect(financialService.email).toBe(config.email);
        expect(financialService.areaServed).toBe(config.areaServed);

        // Organization: name, URL, absolute logo URL (Requirement 3.2).
        expect(organization['@type']).toBe('Organization');
        expect(organization.name).toBe(config.name);
        expect(organization.url).toBe(absoluteUrl('/', config.baseUrl));
        expect(organization.logo).toBe(absoluteUrl(config.logoPath, config.baseUrl));
        expect(new URL(String(organization.logo)).origin).toBe(new URL(config.baseUrl).origin);
      }),
      { numRuns: 200 },
    );
  });
});

/**
 * These cover the entity signals the site relies on for name-based discoverability: the
 * brand aliases, the directors, and the FAQ pairs. They are asserted against the data
 * modules rather than against hardcoded strings, so adding a brand variant or a director
 * extends the coverage automatically.
 */
describe('entity and keyword structured data', () => {
  it('declares every brand variant as an alternateName on the business blocks', () => {
    for (const block of [financialServiceSchema(), organizationSchema(), webSiteSchema()]) {
      const alternates = block.alternateName as string[];
      expect(Array.isArray(alternates)).toBe(true);

      // The canonical name is not repeated as an alias.
      expect(alternates).not.toContain(SITE.name);

      // Every other brand spelling is present, so a query for any of them can resolve here.
      for (const brand of BRAND_KEYWORDS.filter((b) => b !== SITE.name)) {
        expect(alternates).toContain(brand);
      }
    }
  });

  it('names both directors on the business blocks and as their own Person blocks', () => {
    const organization = organizationSchema();
    const financialService = financialServiceSchema();

    const founders = (organization.founder as { name: string }[]).map((p) => p.name);
    const employees = (financialService.employee as { name: string }[]).map((p) => p.name);

    for (const director of DIRECTORS) {
      expect(founders).toContain(director.name);
      expect(employees).toContain(director.name);
    }

    const people = directorSchemas();
    expect(people).toHaveLength(DIRECTORS.length);

    for (const [index, person] of people.entries()) {
      const director = DIRECTORS[index]!;
      const parsed = parseBlock(person);

      expect(parsed['@type']).toBe('Person');
      expect(parsed.name).toBe(director.name);
      expect(parsed.jobTitle).toBe(director.jobTitle);

      // Alternate spellings are what let 'Nitu Singh' find 'Neetu Singh'.
      const alternates = parsed.alternateName as string[];
      expect(alternates).not.toContain(director.name);
      for (const variant of director.nameVariants.filter((v) => v !== director.name)) {
        expect(alternates).toContain(variant);
      }

      // worksFor ties the person to this business rather than leaving them unattached.
      expect((parsed.worksFor as { name: string }).name).toBe(SITE.name);
    }
  });

  it('builds a valid FAQPage block from every entry', () => {
    const parsed = parseBlock(faqSchema(FAQS));

    expect(parsed['@type']).toBe('FAQPage');

    const questions = parsed.mainEntity as {
      '@type': string;
      name: string;
      acceptedAnswer: { '@type': string; text: string };
    }[];

    expect(questions).toHaveLength(FAQS.length);

    for (const [index, question] of questions.entries()) {
      const entry = FAQS[index]!;
      expect(question['@type']).toBe('Question');
      expect(question.name).toBe(entry.question);
      expect(question.acceptedAnswer['@type']).toBe('Answer');
      expect(question.acceptedAnswer.text).toBe(entry.answer);
      expect(question.acceptedAnswer.text.trim()).not.toBe('');
    }
  });

  it('de-duplicates keywords case-insensitively and keeps page terms first', () => {
    expect(dedupe(['Home loan', 'home LOAN', ' home loan ', 'IPO'])).toEqual(['Home loan', 'IPO']);
    expect(dedupe(['', '   '])).toEqual([]);

    // Page-specific terms lead, and the brand and director names are always appended.
    const keywords = pageKeywords(['project funding']);
    expect(keywords[0]).toBe('project funding');
    expect(keywords).toContain('Kayra Finance');
    expect(keywords).toContain('Kayra Investment');
    for (const name of DIRECTOR_NAME_KEYWORDS) {
      expect(keywords).toContain(name);
    }

    // The rendered tag never repeats a term.
    const rendered = renderKeywords(keywords).split(', ');
    expect(new Set(rendered.map((k) => k.toLowerCase())).size).toBe(rendered.length);
  });
});

describe('blog structured data', () => {
  /**
   * Feature: kayra-bridge-fund-website, Property 7: BlogPosting structured data mirrors the post front matter
   *
   * **Validates: Requirements 3.3**
   */
  it('Feature: kayra-bridge-fund-website, Property 7: BlogPosting structured data mirrors the post front matter', () => {
    fc.assert(
      fc.property(blogPostViewArb, siteConfigArb, (post, config) => {
        const block = parseBlock(blogPostingSchema(post, config));

        expect(block['@context']).toBe(SCHEMA_CONTEXT);
        expect(block['@type']).toBe('BlogPosting');
        expect(block.headline).toBe(post.title);
        expect(block.description).toBe(post.description);
        expect(block.datePublished).toBe(post.pubDate.toISOString());
        expect(block.author).toEqual({ '@type': 'Person', name: post.author });
        expect(block.url).toBe(absoluteUrl(post.path, config.baseUrl));

        // dateModified present exactly when updatedDate is.
        expect('dateModified' in block).toBe(post.updatedDate !== undefined);
        if (post.updatedDate !== undefined) {
          expect(block.dateModified).toBe(post.updatedDate.toISOString());
        }
      }),
      { numRuns: 200 },
    );
  });

  /**
   * Feature: kayra-bridge-fund-website, Property 8: Blog post breadcrumbs describe the full path in order
   *
   * **Validates: Requirements 3.4**
   */
  it('Feature: kayra-bridge-fund-website, Property 8: Blog post breadcrumbs describe the full path in order', () => {
    fc.assert(
      fc.property(blogPostViewArb, siteConfigArb, (post, config) => {
        const block = parseBlock(breadcrumbSchema(post, config));

        expect(block['@type']).toBe('BreadcrumbList');

        const items = block.itemListElement as { position: number; item: string; name: string }[];
        expect(items).toHaveLength(3);

        // Strictly ascending positions 1, 2, 3.
        expect(items.map((item) => item.position)).toEqual([1, 2, 3]);

        // Home -> Insights -> post, in that order.
        expect(items.map((item) => item.item)).toEqual([
          absoluteUrl('/', config.baseUrl),
          absoluteUrl(BLOG_INDEX_PATH, config.baseUrl),
          absoluteUrl(post.path, config.baseUrl),
        ]);
        expect(items[1]?.name).toBe(BLOG_INDEX_NAME);
        expect(items[2]?.name).toBe(post.title);
      }),
      { numRuns: 200 },
    );
  });
});
