import { SITE, type SiteConfig } from '../config/site';
import { DIRECTORS, type Director } from '../data/directors';
import { BRAND_KEYWORDS, PRODUCT_KEYWORDS, SERVICE_KEYWORDS } from '../data/keywords';
import { BLOG_INDEX_PATH, type BlogPostView } from './blog';
import { absoluteUrl } from './urls';

/** Schema.org vocabulary URL, declared by every Structured_Data_Block. */
export const SCHEMA_CONTEXT = 'https://schema.org';

/** Label the Blog_Index carries in navigation and breadcrumbs. */
export const BLOG_INDEX_NAME = 'Insights';

/**
 * Serialized form of a Structured_Data_Block, ready to inline inside a
 * `<script type="application/ld+json">` element.
 *
 * `<` and `>` are escaped as `\u003c` and `\u003e`, so a `</script>` sequence inside
 * content cannot break out of the script element. Both are valid JSON string escapes, so
 * the output stays parseable by `JSON.parse` (Requirement 3.5). `&` is left as-is: it is
 * not an escape-hatch character inside a script element.
 *
 * This lives beside the builders rather than inside `JsonLd.astro` so the escaping is
 * covered by the same property that checks the builders' output.
 */
export function serializeSchema(schema: Record<string, unknown>): string {
  return JSON.stringify(schema).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
}

/**
 * Brand name variants, minus whichever one is already the canonical `name`.
 *
 * This is the single most useful piece of entity SEO on the site: it is how a search engine
 * learns that "Kayra Finance", "Kayra Investment", and "KBF" all denote the same business as
 * "Kayra Bridge Fund", so a query for any of them can resolve here.
 */
function alternateNames(config: SiteConfig): string[] {
  const canonical = config.name.trim().toLowerCase();
  return BRAND_KEYWORDS.filter((brand) => brand.trim().toLowerCase() !== canonical);
}

/** The postal address sub-object, shared by the business blocks. */
function postalAddress(config: SiteConfig): Record<string, unknown> {
  return {
    '@type': 'PostalAddress',
    streetAddress: config.addressStreet,
    addressLocality: config.addressLocality,
    addressRegion: config.addressRegion,
    addressCountry: config.addressCountry,
  };
}

/**
 * `Person` block for a director (Requirement 3.6).
 *
 * `worksFor` points back at the business by URL, which is what makes a search for the
 * person's name resolve to this organisation rather than to an unconnected individual.
 */
export function personSchema(
  director: Director,
  config: SiteConfig = SITE,
): Record<string, unknown> {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'Person',
    name: director.name,
    alternateName: director.nameVariants.filter((variant) => variant !== director.name),
    jobTitle: director.jobTitle,
    description: director.description,
    knowsAbout: [...director.knowsAbout],
    ...(director.sameAs.length > 0 ? { sameAs: [...director.sameAs] } : {}),
    worksFor: {
      '@type': 'Organization',
      name: config.name,
      url: absoluteUrl('/', config.baseUrl),
    },
    address: postalAddress(config),
  };
}

/** Every director as a `Person` block. */
export function directorSchemas(
  directors: readonly Director[] = DIRECTORS,
  config: SiteConfig = SITE,
): Record<string, unknown>[] {
  return directors.map((director) => personSchema(director, config));
}

/**
 * `FinancialService` block, rendered on every Marketing_Page (Requirement 3.1).
 *
 * Carries the business identity, contact, address, and service coverage. The logo belongs to
 * the `Organization` block, not here.
 */
export function financialServiceSchema(config: SiteConfig = SITE): Record<string, unknown> {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'FinancialService',
    name: config.name,
    alternateName: alternateNames(config),
    description: config.defaultDescription,
    url: absoluteUrl('/', config.baseUrl),
    telephone: config.phone,
    email: config.email,
    areaServed: config.areaServed,
    address: postalAddress(config),
    // What the business is qualified to advise on, as search terms rather than prose.
    knowsAbout: [...SERVICE_KEYWORDS, ...PRODUCT_KEYWORDS],
    // Named so a personal-name query can resolve to the business.
    employee: DIRECTORS.map((director) => ({
      '@type': 'Person',
      name: director.name,
      jobTitle: director.jobTitle,
    })),
  };
}

/**
 * `Organization` block, rendered on the Home page (Requirement 3.2).
 *
 * Beyond the logo, this is where the brand name variants and the founders live — the two
 * fields that let a search engine tie "Kayra Finance", "Kayra Investment", "Neetu Singh",
 * and "Deepanshu Sharma" to this one entity.
 */
export function organizationSchema(config: SiteConfig = SITE): Record<string, unknown> {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'Organization',
    name: config.name,
    alternateName: alternateNames(config),
    legalName: config.legalName,
    url: absoluteUrl('/', config.baseUrl),
    logo: absoluteUrl(config.logoPath, config.baseUrl),
    description: config.defaultDescription,
    telephone: config.phone,
    email: config.email,
    areaServed: config.areaServed,
    address: postalAddress(config),
    founder: DIRECTORS.map((director) => ({
      '@type': 'Person',
      name: director.name,
      jobTitle: director.jobTitle,
    })),
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      telephone: config.phone,
      email: config.email,
      areaServed: config.areaServed,
      availableLanguage: ['en', 'hi'],
    },
  };
}

/**
 * `WebSite` block, rendered on the Home page. Declares the site name and its alternates so
 * a branded query can surface the site itself rather than only a single page.
 */
export function webSiteSchema(config: SiteConfig = SITE): Record<string, unknown> {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'WebSite',
    name: config.name,
    alternateName: alternateNames(config),
    url: absoluteUrl('/', config.baseUrl),
    description: config.defaultDescription,
    inLanguage: 'en-IN',
    publisher: {
      '@type': 'Organization',
      name: config.name,
      url: absoluteUrl('/', config.baseUrl),
    },
  };
}

export interface FaqEntry {
  question: string;
  answer: string;
}

/**
 * `FAQPage` block. Question-and-answer pairs are how long-tail queries ("can I get a loan
 * against property in Ghaziabad") get matched, and they are eligible for rich results.
 */
export function faqSchema(entries: readonly FaqEntry[]): Record<string, unknown> {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'FAQPage',
    mainEntity: entries.map((entry) => ({
      '@type': 'Question',
      name: entry.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: entry.answer,
      },
    })),
  };
}

/**
 * `BlogPosting` block for a post page (Requirement 3.3). `dateModified` is emitted only
 * when the entry defines `updatedDate`.
 */
export function blogPostingSchema(
  post: BlogPostView,
  config: SiteConfig = SITE,
): Record<string, unknown> {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.pubDate.toISOString(),
    ...(post.updatedDate ? { dateModified: post.updatedDate.toISOString() } : {}),
    author: { '@type': 'Person', name: post.author },
    url: absoluteUrl(post.path, config.baseUrl),
    ...(post.image ? { image: absoluteUrl(post.image, config.baseUrl) } : {}),
  };
}

/**
 * `BreadcrumbList` block for a post page: Home, Insights, post, at positions 1-3
 * (Requirement 3.4).
 */
export function breadcrumbSchema(
  post: BlogPostView,
  config: SiteConfig = SITE,
): Record<string, unknown> {
  const trail = [
    { name: 'Home', path: '/' },
    { name: BLOG_INDEX_NAME, path: BLOG_INDEX_PATH },
    { name: post.title, path: post.path },
  ];

  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path, config.baseUrl),
    })),
  };
}
