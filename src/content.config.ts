import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

import { DESCRIPTION_MAX_LENGTH, DESCRIPTION_MIN_LENGTH, TITLE_MAX_LENGTH } from './lib/seo';

/** Directory the Blog_Collection loads Markdown entries from. */
export const BLOG_CONTENT_BASE = './src/content/blog';

/**
 * The `image()` helper Astro hands the schema factory, typed by the one thing the factory
 * does with it: call it and get a Zod schema back. Narrowing it this way is what lets the
 * front matter property test build the same schema without the content layer's image
 * resolution — Astro's own `SchemaContext` is assignable to it.
 */
export type ImageSchemaHelper = () => z.ZodTypeAny;

/**
 * Blog_Post front matter schema (Requirements 5.1, 5.2, 5.3).
 *
 * The `title` and `description` bounds are the same limits `validateMeta` enforces for
 * pages, imported rather than restated so the two cannot drift: pushing them into the
 * collection schema is what extends Requirement 2.8 to Blog_Post entries, and a violation
 * fails the build with the offending file path and field name instead of shipping.
 *
 * Exported as a factory so it is exercisable outside a build.
 */
export function blogFrontmatterSchema({ image }: { image: ImageSchemaHelper }) {
  return z.object({
    title: z.string().min(1).max(TITLE_MAX_LENGTH),
    description: z.string().min(DESCRIPTION_MIN_LENGTH).max(DESCRIPTION_MAX_LENGTH),
    pubDate: z.coerce.date(),
    author: z.string().min(1),
    updatedDate: z.coerce.date().optional(),
    heroImage: image().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  });
}

const blog = defineCollection({
  loader: glob({ base: BLOG_CONTENT_BASE, pattern: '**/*.md' }),
  schema: blogFrontmatterSchema,
});

export const collections = { blog };
