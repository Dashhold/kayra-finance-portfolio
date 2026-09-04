import { SITE, type SiteConfig } from '../config/site';
import { DEFAULT_KEYWORDS, renderKeywords } from '../data/keywords';
import { absoluteUrl } from './urls';

/** Inputs the SEO_Component accepts from a page (Requirement 2.1). */
export interface SeoProps {
  /** Page title, 60 characters or fewer. */
  title: string;
  /** 120-160 characters; falls back to `SITE.defaultDescription`. */
  description?: string;
  /** Canonical path, e.g. `/services/`. */
  path: string;
  /** Social share image path; falls back to `SITE.defaultShareImage`. */
  image?: string;
  type?: 'website' | 'article';
  /** Only `/thank-you/` sets this. */
  noindex?: boolean;
  /** Present for Blog_Post pages. */
  article?: {
    publishedTime: string;
    modifiedTime?: string;
    author: string;
  };
  /**
   * Page-specific search terms. Omitted falls back to `DEFAULT_KEYWORDS`.
   *
   * These render as `<meta name="keywords">`, which Google ignores — the terms that
   * actually carry weight are the ones expressed in the visible copy and in the
   * structured data. See the header comment in `src/data/keywords.ts`.
   */
  keywords?: readonly string[];
}

export interface ResolvedMeta {
  title: string;
  description: string;
  /** Absolute canonical URL. */
  canonical: string;
  /** Absolute social share image URL. */
  image: string;
  type: 'website' | 'article';
  siteName: string;
  /** Comma-separated keyword string, already de-duplicated. Never empty. */
  keywords: string;
}

export const TITLE_MAX_LENGTH = 60;
export const DESCRIPTION_MIN_LENGTH = 120;
export const DESCRIPTION_MAX_LENGTH = 160;

/** A value counts as supplied only when it carries content — `''` falls back. */
function supplied(value: string | undefined): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

/**
 * Resolves page-supplied metadata against Site_Config, filling the description and share
 * image defaults (Requirements 2.6, 2.9) and deriving the canonical and image URLs from
 * the configured base URL (Requirements 2.3, 11.3).
 */
export function resolveMeta(props: SeoProps, config: SiteConfig = SITE): ResolvedMeta {
  const description = supplied(props.description) ? props.description : config.defaultDescription;
  const image = supplied(props.image) ? props.image : config.defaultShareImage;
  // An empty array is treated as "not supplied", the same rule `supplied` applies to strings.
  const keywords =
    props.keywords && props.keywords.length > 0 ? props.keywords : DEFAULT_KEYWORDS;

  return {
    title: props.title,
    description,
    canonical: absoluteUrl(props.path, config.baseUrl),
    image: absoluteUrl(image, config.baseUrl),
    type: props.type ?? 'website',
    siteName: config.name,
    keywords: renderKeywords(keywords),
  };
}

export interface MetaIssue {
  field: 'title' | 'description';
  reason: 'too-long' | 'too-short';
  actual: number;
  limit: number;
}

/**
 * Reports the length violations behind Requirement 2.8: a title over 60 characters, or a
 * description outside the inclusive 120-160 range. Each issue names the offending field
 * so the caller can fail the build with an actionable message.
 */
export function validateMeta(meta: Pick<ResolvedMeta, 'title' | 'description'>): MetaIssue[] {
  const issues: MetaIssue[] = [];

  if (meta.title.length > TITLE_MAX_LENGTH) {
    issues.push({
      field: 'title',
      reason: 'too-long',
      actual: meta.title.length,
      limit: TITLE_MAX_LENGTH,
    });
  }

  if (meta.description.length > DESCRIPTION_MAX_LENGTH) {
    issues.push({
      field: 'description',
      reason: 'too-long',
      actual: meta.description.length,
      limit: DESCRIPTION_MAX_LENGTH,
    });
  } else if (meta.description.length < DESCRIPTION_MIN_LENGTH) {
    issues.push({
      field: 'description',
      reason: 'too-short',
      actual: meta.description.length,
      limit: DESCRIPTION_MIN_LENGTH,
    });
  }

  return issues;
}

/** Human-readable form of an issue, used by the component's build-time failure. */
export function describeMetaIssue(issue: MetaIssue): string {
  const bound = issue.reason === 'too-long' ? 'at most' : 'at least';
  return `${issue.field} is ${issue.reason} (${issue.actual} characters; expected ${bound} ${issue.limit})`;
}
