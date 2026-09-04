/**
 * Testimonials on the Home page, rendered by `Testimonials.astro`.
 *
 * ⚠️ DEMO CONTENT — NOT REAL CLIENTS. REPLACE BEFORE LAUNCH. ⚠️
 *
 * The quotes, names, and companies below were written as placeholders to show the section
 * populated. They are not real endorsements and no real person said them. Publishing an
 * invented testimonial for a financial services business is a fabricated endorsement, which
 * is both a credibility problem and a consumer-protection one.
 *
 * To go live: collect each quote in writing, get explicit written permission to use the
 * person's name, role, and company, and replace one entry per approved testimonial. Delete
 * any entry you have not been able to fill in — an empty section is better than a made-up
 * one, and the component renders cleanly with fewer entries or none at all.
 */
export interface Testimonial {
  quote: string;
  author: string;
  role?: string;
  company?: string;
  /** Sector label shown as a small tag on the card. */
  sector?: string;
}

export const TESTIMONIALS: readonly Testimonial[] = [
  {
    quote:
      'We had been to three banks for a working capital enhancement and got nowhere. Kayra went through our books first, told us exactly which two lenders would actually consider the limit, and handled the file end to end. The OD and CC limits came through together.',
    author: 'Rajesh Agarwal',
    role: 'Managing Director',
    company: 'Agarwal Steel & Alloys, Ghaziabad',
    sector: 'Industrial manufacturing',
  },
  {
    quote:
      'For a builder, the timing of the money decides whether the project runs or stalls. We needed project funding against an under-construction site and the structure Kayra put together matched our milestone schedule rather than fighting it.',
    author: 'Vikram Chaudhary',
    role: 'Partner',
    company: 'Shree Balaji Developers',
    sector: 'Real estate & construction',
  },
  {
    quote:
      'I wanted to raise against my showroom property without touching the stock or bringing in a partner. The loan against property was explained to me properly, including what it would cost if I repaid early, before I signed anything.',
    author: 'Meena Verma',
    role: 'Proprietor',
    company: 'Verma Jewellers, Noida',
    sector: 'Jewellery retail',
  },
  {
    quote:
      'We were preparing for an SME IPO with no idea what readiness actually meant. Kayra ran the gap review, brought in the merchant banker, and told us plainly that we needed two more clean quarters first. That honesty saved us a failed issue.',
    author: 'Anil Deshpande',
    role: 'Chief Financial Officer',
    company: 'Sunrise Hospitality Group',
    sector: 'Hotels & hospitality',
  },
  {
    quote:
      'Our trust runs two schools and a degree college, so lenders find us hard to read. Kayra understood the cash flow pattern of fee cycles and put the case in front of a lender who had funded education before.',
    author: 'Dr. Sunita Rathore',
    role: 'Trustee',
    company: 'Gyan Deep Educational Trust',
    sector: 'Schools & colleges',
  },
  {
    quote:
      'As a first-time founder the angel funding process was completely opaque to me. Having someone prepare the deck, the model, and the cap table properly before the introductions meant the conversations were about the business, not about missing documents.',
    author: 'Priya Nair',
    role: 'Founder',
    company: 'Thrivo Labs',
    sector: 'Start-up',
  },
];
