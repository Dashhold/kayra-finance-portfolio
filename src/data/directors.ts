/**
 * The people behind the business.
 *
 * This module is deliberately plain data with no `astro:*` or asset imports, because
 * `src/lib/schema.ts` reads it to build the `Person` and `Organization` structured data —
 * and that library has to stay loadable in a bare Node test with no build step.
 * `src/data/team.ts` layers the presentational fields (headshot, highlights) on top.
 *
 * REVIEW BEFORE LAUNCH — confirm each `jobTitle`, the years of experience, and the bio
 * wording with the person named. `sameAs` is where a verified LinkedIn or Google Business
 * profile URL goes; an entry there is one of the stronger signals tying a personal-name
 * search to this business, so it is worth filling in.
 */
export interface Director {
  /** Full name as a person would type it into a search box. */
  name: string;
  /** Common alternate spellings people search for. Used for keyword coverage. */
  nameVariants: readonly string[];
  jobTitle: string;
  /** Short description used in the Person structured data. */
  description: string;
  /** Longer bio rendered on the About page. */
  bio: string;
  /** What this person is known for, emitted as `knowsAbout`. */
  knowsAbout: readonly string[];
  /** Verified profile URLs (LinkedIn, Google Business). Empty until confirmed. */
  sameAs: readonly string[];
}

export const DIRECTORS: readonly Director[] = [
  {
    name: 'Neetu Singh',
    // 'Nitu' and 'Neetu' are both commonly typed; covering both is the point of this list.
    nameVariants: [
      'Neetu Singh',
      'Nitu Singh',
      'Neetu Singh Kayra',
      'Neetu Singh director Kayra',
      'Neetu Singh Kayra Finance',
      'Neetu Singh Ghaziabad',
      'Neetu Singh loan consultant Ghaziabad',
    ],
    jobTitle: 'Director',
    description:
      'Director at Kayra Bridge Fund, with fifteen years of experience across lending, investment, and capital markets funding.',
    bio: 'Neetu Singh leads Kayra Bridge Fund and brings fifteen years of experience across lending and investment funding. She works directly on every mandate — from home loans and loan against property through to working capital limits, angel and AIF funding, FDI, IPO readiness, and project finance — and is the point of contact clients deal with from the first call to completion.',
    knowsAbout: [
      'Home loan',
      'Loan against property',
      'Business loan',
      'Working capital finance',
      'Angel funding',
      'AIF funding',
      'Project funding',
    ],
    sameAs: [],
  },
  {
    name: 'Deepanshu Sharma',
    nameVariants: [
      'Deepanshu Sharma',
      'Dipanshu Sharma',
      'Deepanshu Sharma Kayra',
      'Deepanshu Sharma director Kayra',
      'Deepanshu Sharma Kayra Bridge Fund',
      'Deepanshu Sharma Ghaziabad',
      'Deepanshu Sharma finance consultant',
    ],
    jobTitle: 'Director',
    description:
      'Director at Kayra Bridge Fund, working on investor, AIF, FDI, and IPO mandates alongside the debt funding desk.',
    bio: 'Deepanshu Sharma is a Director at Kayra Bridge Fund and handles the investor side of the business: angel and private investor introductions, AIF and FDI structuring, IPO readiness, and start-up funding. He works with founders and promoters on what an investor reads before a first meeting, and stays in the conversation through to terms.',
    knowsAbout: [
      'Angel investor funding',
      'Private investor funding',
      'AIF funding',
      'FDI funding',
      'IPO advisory',
      'Start-up funding',
      'Merchant banking',
    ],
    sameAs: [],
  },
];

/** Every name spelling across every director, de-duplicated. */
export const DIRECTOR_NAME_KEYWORDS: readonly string[] = [
  ...new Set(DIRECTORS.flatMap((director) => director.nameVariants)),
];
