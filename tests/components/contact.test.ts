import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import fc from 'fast-check';
import { parseHTML } from 'linkedom';
import { beforeAll, describe, expect, it } from 'vitest';

import ContactDetails from '../../src/components/ContactDetails.astro';
import SiteFooter from '../../src/components/SiteFooter.astro';
import { SITE, type SiteConfig } from '../../src/config/site';
import ContactPage from '../../src/pages/contact.astro';
import { siteConfigArb } from '../support/arbitraries';

let container: AstroContainer;

beforeAll(async () => {
  container = await AstroContainer.create();
});

const ORIGIN = 'https://kayrabridgefund.com';

/** Renders a fragment component against an injected Site_Config. */
async function renderWithConfig(
  Component: Parameters<AstroContainer['renderToString']>[0],
  config: SiteConfig,
) {
  const html = await container.renderToString(Component, { props: { config } });
  const { document } = parseHTML(`<!doctype html><html lang="en"><body>${html}</body></html>`);
  return {
    text: document.body.textContent ?? '',
    hrefs: [...document.querySelectorAll('a')].map((link) => link.getAttribute('href') ?? ''),
  };
}

describe('Contact page', () => {
  it('renders the inquiry form beside the configured contact details, with no closing CTA', async () => {
    const html = await container.renderToString(ContactPage, {
      request: new Request(new URL('/contact/', ORIGIN)),
    });
    const { document } = parseHTML(html);
    const text = document.body.textContent ?? '';

    // Requirement 6.8: the Contact page carries the Site_Config details alongside the form.
    expect(document.querySelector('form#inquiry-form')).not.toBeNull();
    expect(text).toContain(SITE.email);
    expect(text).toContain(SITE.phone);
    expect(text).toContain(SITE.businessHours);

    // showCta={false}: the page is the destination the banner points at.
    expect(document.querySelector('#cta-heading')).toBeNull();

    // A single <h1>, and the next heading is an <h2>, so no level is skipped.
    expect(document.querySelectorAll('h1')).toHaveLength(1);
    expect(document.querySelectorAll('h1, h2, h3, h4')[1]?.tagName.toLowerCase()).toBe('h2');
  });

  /**
   * Feature: kayra-bridge-fund-website, Property 16: Site_Config contact details reach the rendered page
   *
   * **Validates: Requirements 1.4, 6.8**
   */
  it('Feature: kayra-bridge-fund-website, Property 16: Site_Config contact details reach the rendered page', async () => {
    await fc.assert(
      fc.asyncProperty(siteConfigArb, async (config) => {
        // Requirement 1.4: the footer, on every page, carries name, email, and phone.
        const footer = await renderWithConfig(SiteFooter, config);

        expect(footer.text).toContain(config.name);
        expect(footer.text).toContain(config.email);
        expect(footer.text).toContain(config.phone);
        expect(
          footer.hrefs.some((href) => href.startsWith('mailto:') && href.endsWith(config.email)),
        ).toBe(true);
        expect(footer.hrefs.some((href) => href.startsWith('tel:'))).toBe(true);

        // Requirement 6.8: the Contact page block adds the business hours.
        const details = await renderWithConfig(ContactDetails, config);

        expect(details.text).toContain(config.email);
        expect(details.text).toContain(config.phone);
        expect(details.text).toContain(config.businessHours);
        expect(
          details.hrefs.some((href) => href.startsWith('mailto:') && href.endsWith(config.email)),
        ).toBe(true);
        expect(details.hrefs.some((href) => href.startsWith('tel:'))).toBe(true);
      }),
      { numRuns: 40 },
    );
  });
});
