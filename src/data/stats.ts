/**
 * The four facts shown in the highlights band on the Home page, rendered by
 * `StatsBand.astro`.
 *
 * Every entry below is derived from something the business has stated about itself — years
 * in the market, the size of the product range, the client sectors served, and the single
 * point of contact. None of them is a performance claim (funding disbursed, approval rate,
 * turnaround time), because those are factual assertions a financial services firm has to
 * be able to evidence. If the business wants to publish a figure of that kind, add it here
 * only once it can stand behind it.
 */
export interface Stat {
  /** Short headline value, e.g. '15+'. */
  value: string;
  label: string;
  caption?: string;
}

export const STATS: readonly Stat[] = [
  {
    value: '15+',
    label: 'Years in the funding market',
    caption: 'Led by Neetu Singh, Director, with fifteen years of lending and investment experience.',
  },
  {
    value: '11',
    label: 'Funding products arranged',
    caption: 'Home loans and LAP through to AIF, FDI, IPO, and project funding.',
  },
  {
    value: '7+',
    label: 'Client sectors served',
    caption: 'Builders, industrial and manufacturing units, jewellers, hotels, schools, and colleges.',
  },
  {
    value: '1',
    label: 'Named adviser, start to finish',
    caption: 'The person who takes your first call is the person who sees the funding through.',
  },
];
