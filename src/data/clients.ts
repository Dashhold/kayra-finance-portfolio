/**
 * The client types Kayra Bridge Fund works with, rendered by `ClientSectors.astro`.
 *
 * The business works with any type of client; these are the sectors it sees most often, so a
 * visitor can recognise themselves. The closing entry is deliberately open rather than a
 * list that implies anyone outside it is turned away — it carries no `image`, and the
 * component renders it as a text-only tile.
 *
 * Images are imported here rather than referenced by path so `astro:assets` can process
 * them: that is what supplies the `width`, `height`, and `loading` attributes Property 22
 * checks on every `<img>` in the build output.
 */
import type { ImageMetadata } from 'astro';

import buildersImage from '../assets/sectors/builders.jpeg';
import educationImage from '../assets/sectors/education.jpeg';
import hotelsImage from '../assets/sectors/hotels.jpeg';
import industryImage from '../assets/sectors/industry.jpeg';
import jewellersImage from '../assets/sectors/jewellers.jpeg';
import manufacturingImage from '../assets/sectors/manufacturing.jpeg';

export interface ClientSector {
  slug: string;
  name: string;
  summary: string;
  image?: ImageMetadata;
  /** Descriptive alt text. Required whenever `image` is set (Requirement 10.4). */
  imageAlt?: string;
}

export const CLIENT_SECTORS: readonly ClientSector[] = [
  {
    slug: 'builders',
    name: 'Builders & developers',
    summary:
      'Project funding and loan against property for sites in progress, structured around the milestone schedule.',
    image: buildersImage,
    imageAlt: 'A residential building under construction, with scaffolding and a tower crane',
  },
  {
    slug: 'industrial',
    name: 'Industrial units',
    summary:
      'Term facilities and working capital limits for plants with a capex plan or a lengthening receivables cycle.',
    image: industryImage,
    imageAlt: 'An industrial plant with storage tanks and pipework',
  },
  {
    slug: 'manufacturing',
    name: 'Manufacturing',
    summary:
      'Equipment finance, OD and CC limits, and LC lines for units buying capacity or importing inputs.',
    image: manufacturingImage,
    imageAlt: 'A factory production line with machinery on the shop floor',
  },
  {
    slug: 'jewellers',
    name: 'Jewellers',
    summary:
      'Stock and premises-backed funding for retailers who need capital without releasing inventory or taking a partner.',
    image: jewellersImage,
    imageAlt: 'Gold jewellery displayed in a retail showroom cabinet',
  },
  {
    slug: 'hotels',
    name: 'Hotels & hospitality',
    summary:
      'Funding for refurbishment, expansion, and seasonal working capital, read against occupancy rather than headline turnover.',
    image: hotelsImage,
    imageAlt: 'The reception and lounge area of a hotel',
  },
  {
    slug: 'education',
    name: 'Schools & colleges',
    summary:
      'Facilities matched to fee cycles, placed with lenders who have funded education institutions before.',
    image: educationImage,
    imageAlt: 'Students on the campus of a school and college building',
  },
  {
    slug: 'any-business',
    name: 'Any other business',
    summary:
      'If your requirement does not fit a category above, describe it. We will tell you honestly whether there is a route to fund it.',
  },
];
