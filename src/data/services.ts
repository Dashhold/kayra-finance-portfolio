/**
 * Services offered, rendered by `ServiceList.astro` on the Services page.
 *
 * REVIEW BEFORE LAUNCH — the descriptions below state what a funding broker does and make
 * no claim about outcomes, approval odds, amounts, or timescales. The `criteria` entries are
 * the documents and readiness signals lenders and investors commonly ask for; confirm them
 * against the panels Kayra Bridge Fund actually works with, and do not add numeric
 * thresholds (income multiples, turnover, vintage, credit score) unless they are genuinely
 * applied.
 */
export interface Service {
  slug: string;
  title: string;
  description: string;
  /** Qualifying criteria, rendered as a list under the description. */
  criteria: string[];
}

export const SERVICES: readonly Service[] = [
  {
    slug: 'home-loan',
    title: 'Home loan',
    description:
      'Home loans for purchase, self-construction, plot-plus-construction, and balance transfer, placed with banks and housing finance companies. We work out what your income profile and existing obligations will actually support before an application is filed anywhere.',
    criteria: [
      'Identity, address, and income proof for every applicant',
      'Salary slips and Form 16, or business ITRs and computation for self-employed applicants',
      'Bank statements covering the recent months of income and EMI conduct',
      'Clear property title with the chain of documents available',
      'Details of any running loans, credit cards, or guarantees',
    ],
  },
  {
    slug: 'loan-against-property',
    title: 'Loan against property',
    description:
      'Raise capital against residential, commercial, or industrial property you already own, without selling it or bringing in a partner. We compare what different lenders will value the property at and what each one will lend against that value.',
    criteria: [
      'Ownership documents and a clear, marketable title',
      'Latest ITRs and financials, or salary records for a salaried applicant',
      'Property tax receipts and approved building plan where applicable',
      'Existing charge or mortgage details, if the property is already funded',
      'A stated purpose for the funds and a repayment plan',
    ],
  },
  {
    slug: 'business-loan',
    title: 'Business loan',
    description:
      'Secured and unsecured term facilities for expansion, equipment, or refinancing existing debt at a better cost. We review what your accounts and banking conduct will carry, then approach lenders whose credit policy matches your profile rather than sending one application everywhere.',
    criteria: [
      'Audited financials and ITRs for the recent years, with GST returns',
      'Current account statements showing regular trading',
      'Business registration, GST, and Udyam or equivalent registration',
      'A stated purpose for the facility and how it will be repaid',
      'Details of existing debt, security offered, and any personal guarantees',
    ],
  },
  {
    slug: 'working-capital',
    title: 'Working capital — OD, CC, BG, LC',
    description:
      'Overdraft and cash credit limits, bank guarantees, and letters of credit arranged as one working-capital package. Treating the limits together rather than product by product is usually what gets a meaningful enhancement rather than a marginal one.',
    criteria: [
      'Audited financials, provisional figures for the current year, and GST returns',
      'Stock and debtor statements, and an ageing of receivables',
      'Existing sanction letters and current limit utilisation',
      'Order book or contracts supporting the limit you are asking for',
      'Collateral or security available, where the lender requires it',
    ],
  },
  {
    slug: 'angel-and-investor-funding',
    title: 'Angel and investor funding',
    description:
      'Introductions to individual angels, angel networks, family offices, and private investors. We position the opportunity, prepare what an investor reads before a first meeting, and stay in the conversation through to terms.',
    criteria: [
      'A defined raise amount and a specific use of funds',
      'Pitch deck, financial model, and summary financials ready to share',
      'Cap table and shareholding structure documented',
      'Traction a founder can demonstrate rather than describe',
      'Willingness to accept investor consent rights and reporting obligations',
    ],
  },
  {
    slug: 'aif-and-fdi-funding',
    title: 'AIF and FDI funding',
    description:
      'Access to SEBI-registered Alternative Investment Funds across Category I, II, and III, and foreign direct investment routes where overseas capital is the better fit. Both come with compliance that has to be planned for rather than discovered late.',
    criteria: [
      'A corporate structure that can take the investment as proposed',
      'Audited financials and a model covering the investment period',
      'Sector eligibility confirmed against the applicable FDI policy and caps',
      'Statutory and regulatory filings up to date',
      'Board and shareholder approvals achievable within the transaction timeline',
    ],
  },
  {
    slug: 'ipo',
    title: 'IPO — SME and mainboard',
    description:
      'Listing support from an honest readiness review through merchant banker appointment to listing day. If the answer is that you need more clean quarters first, we say so at the start rather than after the costs are sunk.',
    criteria: [
      'Audited financials for the periods the applicable listing rules require',
      'A corporate structure and board composition that can meet listing norms',
      'Statutory compliance, related-party transactions, and litigation disclosed',
      'Promoter shareholding and lock-in position understood',
      'Management capacity to carry a listed company’s reporting obligations',
    ],
  },
  {
    slug: 'startup-and-project-funding',
    title: 'Start-up and project funding',
    description:
      'Early-stage capital for founders with a product in market, and term funding for a defined project — plant, real estate, infrastructure, or capacity expansion — structured around the project’s own cash flows.',
    criteria: [
      'A detailed project report or business plan with costed assumptions',
      'Promoter contribution confirmed and available',
      'Approvals, licences, and land or site documentation in place',
      'A repayment schedule tied to when the project starts generating cash',
      'Security or collateral available where the lender requires it',
    ],
  },
  {
    slug: 'funding-readiness',
    title: 'Funding readiness review',
    description:
      'A structured look at your business through a funder’s eyes before you approach anyone. We identify the gaps that cause declines, tell you which funding routes are realistic today, and set out what needs to be in place for the rest.',
    criteria: [
      'Access to your financials, forecasts, and existing funding arrangements',
      'A decision-maker available for a working session',
      'An outline of what you want to fund and by when',
    ],
  },
];
