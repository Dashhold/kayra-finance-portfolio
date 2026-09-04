import { normalizePath } from './urls';

/** Route path of the Blog_Index. */
export const BLOG_INDEX_PATH = '/blog/';

/**
 * A Blog_Post reduced to the fields the site renders. Pages map content-collection
 * entries into this shape, which keeps selection, ordering, and structured data as pure
 * functions that need neither a build nor `astro:content`.
 */
export interface BlogPostView {
  slug: string;
  /** `/blog/<slug>/` */
  path: string;
  title: string;
  description: string;
  pubDate: Date;
  updatedDate?: Date;
  author: string;
  tags: string[];
  draft: boolean;
  /** Optional share image path, emitted as an absolute URL in the BlogPosting block. */
  image?: string;
}

/** Route path for a post slug. */
export function blogPostPath(slug: string): string {
  return normalizePath(`${BLOG_INDEX_PATH}${slug}`);
}

/**
 * The part of a Blog_Collection entry the view mapping reads.
 *
 * Typed structurally rather than as `CollectionEntry<'blog'>` so this module stays free of
 * `astro:content` and therefore testable without a build. A real collection entry is
 * assignable to it.
 */
export interface BlogCollectionEntryLike {
  id: string;
  data: {
    title: string;
    description: string;
    pubDate: Date;
    author: string;
    updatedDate?: Date | undefined;
    tags?: string[] | undefined;
    draft?: boolean | undefined;
    /** `image()` front matter resolves to asset metadata; only its path is needed here. */
    heroImage?: { src: string } | undefined;
  };
}

/**
 * Maps a collection entry onto the view the site renders. Both blog routes go through it,
 * so the Blog_Index and a post page cannot disagree about a post's slug, path, or dates.
 */
export function toBlogPostView(entry: BlogCollectionEntryLike): BlogPostView {
  return {
    slug: entry.id,
    path: blogPostPath(entry.id),
    title: entry.data.title,
    description: entry.data.description,
    pubDate: entry.data.pubDate,
    updatedDate: entry.data.updatedDate,
    author: entry.data.author,
    tags: entry.data.tags ?? [],
    draft: entry.data.draft ?? false,
    image: entry.data.heroImage?.src,
  };
}

/** ISO calendar date (`YYYY-MM-DD`) for a `<time datetime>` attribute, in UTC. */
export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Human-readable date for the visible text of a `<time>` element, in UTC. */
export function formatPostDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

/**
 * Non-draft posts, most recent first (Requirements 4.4, 5.4, 5.5).
 *
 * Ties on `pubDate` break on ascending slug so the order is a total function of the
 * entries rather than of the order the loader happened to read files in.
 */
export function publishedPosts(entries: readonly BlogPostView[]): BlogPostView[] {
  return entries
    .filter((entry) => !entry.draft)
    .sort((a, b) => {
      const byDate = b.pubDate.getTime() - a.pubDate.getTime();
      if (byDate !== 0) return byDate;
      if (a.slug < b.slug) return -1;
      if (a.slug > b.slug) return 1;
      return 0;
    });
}

/**
 * The `getStaticPaths` route set. Drafts have no route, which is what keeps them out of
 * the build output and therefore out of the Sitemap (Requirement 4.4).
 */
export function blogRoutes(entries: readonly BlogPostView[]): { slug: string }[] {
  return publishedPosts(entries).map((post) => ({ slug: post.slug }));
}
