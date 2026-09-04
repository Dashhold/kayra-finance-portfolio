/**
 * Team members on the About page, rendered by `TeamGrid.astro` (Requirements 7.4, 7.5).
 *
 * The names, roles, and bios are derived from `src/data/directors.ts` rather than restated
 * here, so the About page, the `Person` structured data, and the FAQ answer about who runs
 * the business cannot drift apart. This module only adds the presentational fields.
 *
 * `image` is optional and unset. Until real headshots exist, `TeamGrid` renders an initials
 * monogram instead. To add a photo, drop the file in `src/assets/team/`, import it, and
 * assign it to the matching entry in `TEAM_MEDIA`; it is then served through `astro:assets`
 * with `width`, `height`, and `loading` applied.
 */
import type { ImageMetadata } from 'astro';

import { DIRECTORS } from './directors';

export interface TeamMember {
  name: string;
  role: string;
  bio?: string;
  image?: ImageMetadata;
  /** Optional short facts shown under the bio. */
  highlights?: readonly string[];
}

/**
 * Presentation-only additions, keyed by director name. Keeping these separate is what lets
 * `directors.ts` stay free of `astro` imports so `src/lib/schema.ts` can read it in a plain
 * Node test.
 */
const TEAM_MEDIA: Record<string, { image?: ImageMetadata; highlights?: readonly string[] }> = {
  'Neetu Singh': {
    highlights: [
      '15 years of experience in lending and investment funding',
      'Leads home loan, LAP, business loan, and working capital mandates',
      'Based in Ghaziabad, serving Uttar Pradesh and Delhi NCR',
    ],
  },
  'Deepanshu Sharma': {
    highlights: [
      'Leads angel, private investor, AIF, and FDI mandates',
      'IPO readiness and merchant banker coordination',
      'Works with founders and promoters on investor-facing material',
    ],
  },
};

export const TEAM: readonly TeamMember[] = DIRECTORS.map((director) => ({
  name: director.name,
  role: director.jobTitle,
  bio: director.bio,
  ...TEAM_MEDIA[director.name],
}));
