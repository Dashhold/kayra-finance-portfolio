/**
 * The funding products Kayra Bridge Fund arranges, summarised on the Home page by
 * `FundingTypeGrid.astro`.
 *
 * REVIEW BEFORE LAUNCH — every `range` is intentionally left unset. A published funding
 * range is a commercial claim about what the business can arrange, so it should only appear
 * once the business confirms the figure it wants to stand behind. Set `range` on an entry
 * (for example `range: 'INR 25L - 10Cr'`) and the card renders a range line; leave it
 * undefined and the card renders without one.
 */
export interface FundingType {
  slug: string;
  name: string;
  summary: string;
  /** Optional, e.g. 'INR 25L - 10Cr'. Unset until the business confirms the figure. */
  range?: string;
  /** Grouping label shown on the card: 'Debt', 'Equity', 'Capital markets', 'Advisory'. */
  group?: string;
}

/**
 * Named `FUNDING_TYPE_SUMMARIES` rather than `FUNDING_TYPES` so it is never confused with
 * the `FUNDING_TYPES` value/label pairs in `src/data/form-fields.ts`, which drive the
 * Inquiry_Form select and are a different list with a different job.
 */
export const FUNDING_TYPE_SUMMARIES: readonly FundingType[] = [
  {
    slug: 'home-loan',
    name: 'Home loan',
    group: 'Debt',
    summary:
      'Purchase, construction, and balance-transfer home loans placed with banks and housing finance companies on the terms your income profile supports.',
  },
  {
    slug: 'loan-against-property',
    name: 'Loan against property',
    group: 'Debt',
    summary:
      'Raise capital against residential, commercial, or industrial property you already own, without selling the asset.',
  },
  {
    slug: 'business-loan',
    name: 'Business loan',
    group: 'Debt',
    summary:
      'Secured and unsecured term facilities for expansion, equipment, or refinancing, matched to what your accounts and banking conduct will carry.',
  },
  {
    slug: 'working-capital',
    name: 'Working capital',
    group: 'Debt',
    summary:
      'OD, CC, bank guarantee, and letter of credit limits arranged as a full working-capital package rather than one product at a time.',
  },
  {
    slug: 'angel-funding',
    name: 'Angel funding',
    group: 'Equity',
    summary:
      'Individual investors and angel networks who back founders directly, usually bringing sector experience alongside the cheque.',
  },
  {
    slug: 'investor-funding',
    name: 'Investor funding',
    group: 'Equity',
    summary:
      'Private investors, family offices, and PE desks writing growth cheques into businesses with a proven model and headroom to scale.',
  },
  {
    slug: 'aif-funding',
    name: 'AIF funding',
    group: 'Equity',
    summary:
      'SEBI-registered Alternative Investment Funds across Category I, II, and III, for requirements that need structured rather than vanilla capital.',
  },
  {
    slug: 'fdi-funding',
    name: 'FDI funding',
    group: 'Equity',
    summary:
      'Foreign direct investment routes, including the approvals, sectoral caps, and reporting the transaction has to satisfy.',
  },
  {
    slug: 'ipo',
    name: 'IPO',
    group: 'Capital markets',
    summary:
      'SME and mainboard listing support, from a readiness review through merchant banker appointment to listing day.',
  },
  {
    slug: 'startup-funding',
    name: 'Start-up funding',
    group: 'Equity',
    summary:
      'Early-stage capital for founders with a product in market, including the pack investors expect before they take a first meeting.',
  },
  {
    slug: 'project-funding',
    name: 'Project funding',
    group: 'Debt',
    summary:
      'Term funding for a defined project — plant, real estate, infrastructure, or capacity expansion — structured around the project cash flows.',
  },
];
