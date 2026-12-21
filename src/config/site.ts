export const SITE = {
  // PLACEHOLDER DOMAIN — replace with the production domain when confirmed.
  // Changing this one value updates canonical links, Open Graph URLs,
  // JSON-LD, the sitemap, and robots.txt on the next build.
  baseUrl: 'https://kayrabridgefund.com',

  name: 'Kayra Dhansiddhi',
  legalName: 'Kayra Dhansiddhi Services Pvt Ltd',
  email: 'deepanshu4u5@gmail.com',
  phone: '+91 99902 22201',
  businessHours: 'Monday to Saturday, 10:00am - 7:00pm IST',
  areaServed: 'India',

  // Office address, surfaced on the Contact page and in the FinancialService JSON-LD.
  addressStreet: 'Kasra No. 2019, Chaudhary Complex, Loni Bhopura Road, opposite D-Mart',
  addressLocality: 'Ghaziabad',
  addressRegion: 'Uttar Pradesh',
  addressCountry: 'IN',

  // 155 characters — inside the 120-160 window `validateMeta` enforces, so a page that
  // supplies no description of its own still passes the length rules.
  defaultDescription:
    'Kayra Dhansiddhi arranges home loans, business loans, working capital, angel and AIF ' +
    'funding, FDI, IPO and project finance for businesses across India.',
  defaultShareImage: '/images/og-default.png',
  logoPath: '/kayra-logo-1.png',

  // PLACEHOLDER FORM ENDPOINT — replace `REPLACE_ME` with the live form service ID before
  // launch. Until then the Inquiry_Form renders and validates normally but delivers nothing,
  // so `InquiryForm.astro` logs a warning on every dev and production build.
  formEndpoint: 'https://formspree.io/f/REPLACE_ME',
  formRedirectField: '_next',
} as const;

/**
 * The shape of Site_Config, with the literal types of `SITE` widened to `string`.
 *
 * Every consumer that takes a config (the meta resolver, the JSON-LD builders) accepts
 * this type so an alternate configuration can be injected — that injection point is what
 * lets the correctness properties quantify over base URLs and business details instead of
 * asserting against the one hardcoded constant.
 */
export type SiteConfig = { readonly [K in keyof typeof SITE]: string };

/** Single-line postal address, for the Contact page and the footer. */
export function formattedAddress(config: SiteConfig = SITE): string {
  return [config.addressStreet, config.addressLocality, config.addressRegion]
    .filter((part) => part.trim() !== '')
    .join(', ');
}
