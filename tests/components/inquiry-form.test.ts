import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import fc from 'fast-check';
import { parseHTML } from 'linkedom';
import { beforeAll, describe, expect, it } from 'vitest';

import InquiryForm from '../../src/components/InquiryForm.astro';
import { SITE, type SiteConfig } from '../../src/config/site';
import {
  CONFIRMATION_PATH,
  FORM_FIELDS,
  FUNDING_TYPES,
  FUNDING_TYPE_PLACEHOLDER,
} from '../../src/data/form-fields';
import { absoluteUrl } from '../../src/lib/urls';
import { siteConfigArb } from '../support/arbitraries';

let container: AstroContainer;

beforeAll(async () => {
  container = await AstroContainer.create();
});

/**
 * Renders the form against a given Site_Config and returns the parsed document.
 *
 * The expectations in this file come from `FORM_FIELDS`, `FUNDING_TYPES`, and
 * `CONFIRMATION_PATH` — the same modules the component reads. Restating the field list here
 * would only prove the test agrees with itself.
 */
async function renderForm(config: SiteConfig) {
  const html = await container.renderToString(InquiryForm, { props: { config } });
  const { document } = parseHTML(`<!doctype html><html lang="en"><body>${html}</body></html>`);
  return document;
}

describe('InquiryForm.astro', () => {
  it('posts to the configured endpoint and ships no client script', async () => {
    const document = await renderForm(SITE);
    const form = document.querySelector('form');

    expect(form?.getAttribute('action')).toBe(SITE.formEndpoint);
    // Native constraint validation only, so nothing may opt out of it.
    expect(form?.hasAttribute('novalidate')).toBe(false);
    expect(document.querySelectorAll('script')).toHaveLength(0);

    // The submit control and the trailing hint are siblings of the textarea, not content
    // swallowed by it — a self-closed <textarea> in the source would fail here first.
    expect(document.querySelector('form button[type="submit"]')?.textContent?.trim()).not.toBe('');

    for (const field of FORM_FIELDS.filter((entry) => entry.hint !== undefined)) {
      const describedBy = document.querySelector(`#${field.id}`)?.getAttribute('aria-describedby');

      expect(describedBy).toBe(`${field.id}-hint`);
      expect(document.querySelector(`#${describedBy}`)?.textContent?.trim()).toBe(field.hint);
    }
  });

  /**
   * Feature: kayra-bridge-fund-website, Property 18: The Inquiry_Form honours its field contract
   *
   * **Validates: Requirements 6.1, 6.2, 6.3, 6.4, 6.5**
   */
  it('Feature: kayra-bridge-fund-website, Property 18: The Inquiry_Form honours its field contract', async () => {
    await fc.assert(
      fc.asyncProperty(siteConfigArb, async (config) => {
        const document = await renderForm(config);

        // Requirement 6.4: POST to the configured Form_Endpoint.
        const form = document.querySelector('form');
        expect(form).not.toBeNull();
        expect(form?.getAttribute('method')?.toUpperCase()).toBe('POST');
        expect(form?.getAttribute('action')).toBe(config.formEndpoint);

        // Requirement 6.6: the hidden redirect field carries the absolute confirmation URL.
        const redirect = document.querySelector(
          `form input[type="hidden"][name="${config.formRedirectField}"]`,
        );
        expect(redirect?.getAttribute('value')).toBe(
          absoluteUrl(CONFIRMATION_PATH, config.baseUrl),
        );

        // Requirement 6.1: the collected controls are exactly the table's, plus the redirect.
        expect(document.querySelectorAll('form input, form select, form textarea')).toHaveLength(
          FORM_FIELDS.length + 1,
        );

        for (const field of FORM_FIELDS) {
          const control = document.querySelector(`#${field.id}`);
          expect(control, `control for ${field.name}`).not.toBeNull();
          expect(control?.tagName.toLowerCase()).toBe(field.control);
          expect(control?.getAttribute('name')).toBe(field.name);

          // Requirement 6.3: type from the table, so the email control is type="email".
          if (field.control === 'input') {
            expect(control?.getAttribute('type')).toBe(field.type ?? 'text');
          }

          // Requirement 6.5: a visible label bound to the control by for/id.
          const label = document.querySelector(`label[for="${field.id}"]`);
          expect(label, `label for ${field.name}`).not.toBeNull();
          expect(label?.textContent?.trim()).not.toBe('');
          expect(label?.textContent).toContain(field.label);

          // Requirement 6.3: required present exactly when the table says so.
          expect(control?.hasAttribute('required')).toBe(field.required);
          expect(control?.getAttribute('aria-required')).toBe(field.required ? 'true' : null);
        }

        // Requirement 6.2: the select offers every funding type, in table order.
        const select = document.querySelector('form select');
        const options = [...(select?.querySelectorAll('option') ?? [])];

        // The empty-valued placeholder is what makes `required` on a select bite; the funding
        // types are the options that carry a value.
        expect(options[0]?.getAttribute('value')).toBe('');
        expect(options[0]?.textContent?.trim()).toBe(FUNDING_TYPE_PLACEHOLDER);

        const offered = options.slice(1);
        expect(offered.map((option) => option.getAttribute('value'))).toEqual(
          FUNDING_TYPES.map((option) => option.value),
        );
        expect(offered.map((option) => option.textContent?.trim())).toEqual(
          FUNDING_TYPES.map((option) => option.label),
        );
      }),
      { numRuns: 40 },
    );
  });
});
