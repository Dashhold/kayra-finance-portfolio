/**
 * Keyword sets for the site.
 *
 * ── A note on what actually does the work ──────────────────────────────────────────────
 * `<meta name="keywords">` has been ignored by Google since 2009 and carries no ranking
 * weight there. It is emitted anyway because it costs nothing, some smaller engines and
 * most site-search and CMS tools still read it, and it doubles as machine-readable
 * documentation of the terms this site is built to answer.
 *
 * The parts of this file that genuinely affect discoverability are the ones consumed
 * elsewhere:
 *   - `BRAND_KEYWORDS` feeds `alternateName` on the Organization and FinancialService
 *     structured data, which is how a search engine learns "Kayra Dhansiddhi
 *     Services", "Dhansiddhi", and "KDS" all denote the same entity as "Kayra Dhansiddhi".
 *   - `DIRECTOR_NAME_KEYWORDS` feeds the `Person` blocks and the named About-page copy, so
 *     a search for a director's name resolves to this business.
 *   - `PRODUCT_KEYWORDS` feeds `knowsAbout` and the offer catalogue.
 *
 * Keywords in a meta tag that appear nowhere in the visible copy do nothing. Every term
 * below is either rendered somewhere on the site or expressed in structured data.
 */
import { DIRECTOR_NAME_KEYWORDS } from './directors';

/** Re-exported so consumers can pull the whole keyword surface from one module. */
export { DIRECTOR_NAME_KEYWORDS };

/**
 * Every way someone might type the business name, including misspellings and the
 * abbreviation on the logo. Order matters only for the meta tag's readability.
 */
export const BRAND_KEYWORDS: readonly string[] = [
  'Kayra Dhansiddhi',
  'Kayra Dhansiddhi Services',
  'Kayra Dhansiddhi Services Pvt Ltd',
  'Kayra Dhansiddhi Finance',
  'Kayra Dhansiddhi loan',
  'Kayra Dhansiddhi Ghaziabad',
  'Dhansiddhi',
  'KDS',
  'KDS finance',
  'Kayra',
  'Kayra Dhan Siddhi',
  'Kaira Dhansiddhi',
  'Kayra Dhansidhi',
];

/** The eleven products, plus the phrasings people actually search for. */
export const PRODUCT_KEYWORDS: readonly string[] = [
  'home loan',
  'home loan in Ghaziabad',
  'housing loan',
  'home loan balance transfer',
  'loan against property',
  'LAP loan',
  'mortgage loan',
  'business loan',
  'unsecured business loan',
  'MSME loan',
  'working capital loan',
  'OD limit',
  'CC limit',
  'cash credit limit',
  'overdraft facility',
  'bank guarantee',
  'letter of credit',
  'BG and LC limits',
  'angel funding',
  'angel investor',
  'angel investment India',
  'investor funding',
  'private investor funding',
  'equity funding',
  'AIF funding',
  'Alternative Investment Fund',
  'AIF Category 1 2 3',
  'FDI funding',
  'foreign direct investment',
  'IPO',
  'SME IPO',
  'mainboard IPO',
  'IPO advisory',
  'merchant banker',
  'start-up funding',
  'startup funding India',
  'seed funding',
  'project funding',
  'project finance',
  'bridge loan',
  'bridge finance',
];

/** Where the business operates. Local intent is most of the search volume here. */
export const LOCATION_KEYWORDS: readonly string[] = [
  'Ghaziabad',
  'Loni',
  'Bhopura',
  'Loni Bhopura Road',
  'Delhi NCR',
  'Noida',
  'Uttar Pradesh',
  'India',
];

/** The role and service phrasings people search instead of a product name. */
export const SERVICE_KEYWORDS: readonly string[] = [
  'funding broker',
  'loan consultant',
  'loan agent',
  'finance consultant',
  'financial services',
  'loan DSA',
  'funding consultant Ghaziabad',
  'loan consultant in Ghaziabad',
  'business funding consultant',
  'investment consultant',
  'funding advisory',
];

/** Client types the business serves, which people search as "loan for a …". */
export const CLIENT_KEYWORDS: readonly string[] = [
  'builder finance',
  'loan for builders',
  'industrial loan',
  'manufacturing loan',
  'machinery loan',
  'loan for jewellers',
  'hotel loan',
  'hospitality finance',
  'school loan',
  'college funding',
  'education institution loan',
];

/**
 * The default keyword set, used by any page that does not supply its own.
 * De-duplicated case-insensitively so the tag never repeats a term.
 */
export const DEFAULT_KEYWORDS: readonly string[] = dedupe([
  ...BRAND_KEYWORDS,
  ...DIRECTOR_NAME_KEYWORDS,
  ...SERVICE_KEYWORDS,
  ...PRODUCT_KEYWORDS,
  ...LOCATION_KEYWORDS,
]);

/**
 * Case-insensitive de-duplication that keeps the first spelling seen.
 *
 * Exported because the per-page helper below and the meta renderer both need the same
 * rule — two tags that disagree about duplicates would be a silent inconsistency.
 */
export function dedupe(keywords: readonly string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const keyword of keywords) {
    const normalized = keyword.trim().toLowerCase();
    if (normalized === '' || seen.has(normalized)) continue;
    seen.add(normalized);
    result.push(keyword.trim());
  }

  return result;
}

/**
 * Builds a page's keyword list: the page's own terms first, so the most specific ones lead,
 * followed by the brand and director names that should appear on every page.
 */
export function pageKeywords(...specific: readonly string[][]): string[] {
  return dedupe([
    ...specific.flat(),
    ...BRAND_KEYWORDS,
    ...DIRECTOR_NAME_KEYWORDS,
    ...LOCATION_KEYWORDS,
  ]);
}

/** Renders a keyword list into the comma-separated form the meta tag expects. */
export function renderKeywords(keywords: readonly string[]): string {
  return dedupe(keywords).join(', ');
}
