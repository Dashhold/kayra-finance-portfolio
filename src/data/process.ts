/**
 * Engagement stages, rendered by `ProcessTimeline.astro` on the Process page.
 *
 * REVIEW BEFORE LAUNCH — these stages describe how the engagement runs and deliberately
 * commit to no timescales, fee figures, or success rates. If the business wants to publish
 * turnaround times or a fee structure, add them here only once they are what actually
 * happens on every engagement.
 */
export interface ProcessStage {
  /** 1-based and unique; the timeline renders in ascending order regardless of array order. */
  step: number;
  name: string;
  description: string;
}

export const PROCESS_STAGES: readonly ProcessStage[] = [
  {
    step: 1,
    name: 'Introductory call',
    description:
      'A conversation about what you need to fund, what the money is for, and where the business stands. No documents required. You leave knowing whether we are the right broker for the requirement.',
  },
  {
    step: 2,
    name: 'Funding review',
    description:
      'We work through your financials, ITRs and GST position, existing limits, and shareholding, then tell you which funding routes are realistic now and which need groundwork first.',
  },
  {
    step: 3,
    name: 'Preparing the case',
    description:
      'We assemble the file a lender or investor will assess: the numbers, the security or use of funds, and the story that connects them. Gaps get closed here rather than surfacing as questions later.',
  },
  {
    step: 4,
    name: 'Approaching funders',
    description:
      'We take the case to the banks, NBFCs, funds, and investors whose criteria fit your profile, and manage the outreach. You are not applying blind or repeating yourself at every branch.',
  },
  {
    step: 5,
    name: 'Offers and terms',
    description:
      'As sanctions and term sheets come in we set them side by side: rate, processing cost, security, covenants, dilution, and what each one commits you to. You decide with the trade-offs written down.',
  },
  {
    step: 6,
    name: 'Completion and follow-up',
    description:
      'We stay involved through sanction conditions, documentation, and disbursement, then check in afterwards so the next facility is a shorter conversation than the first.',
  },
];
