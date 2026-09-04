import { expect, test, type Page } from '@playwright/test';

import { FORM_FIELDS, FUNDING_TYPES, type FormField } from '../../src/data/form-fields';

/**
 * Feature: kayra-bridge-fund-website, Property 19: An empty required field blocks submission
 * and identifies itself
 *
 * **Validates: Requirements 6.7**
 *
 * Native constraint validation is the only validation the site has — no client JavaScript is
 * shipped — so this behaviour exists only in a real browser and cannot be checked by
 * rendering the component. The required fields are read from `FORM_FIELDS`, so adding a
 * required field to the table extends this spec automatically.
 *
 * The form is never submitted in a valid state on purpose: its action is the third-party
 * Form_Endpoint, and a valid submission would leave the site under test.
 */
const FORM = '#inquiry-form';
const REQUIRED_FIELDS = FORM_FIELDS.filter((field) => field.required);

/** A value that satisfies the control's own constraints, derived from the field table. */
function validValue(field: FormField): string {
  if (field.control === 'select') return FUNDING_TYPES[0].value;
  if (field.type === 'email') return 'founder@example.test';
  return `Property 19 check for ${field.label}`;
}

async function setValue(page: Page, field: FormField, value: string): Promise<void> {
  const control = page.locator(`#${field.id}`);

  if (field.control === 'select') {
    await control.selectOption(value);
  } else {
    await control.fill(value);
  }
}

async function populateRequiredFields(page: Page): Promise<void> {
  for (const field of REQUIRED_FIELDS) {
    await setValue(page, field, validValue(field));
  }
}

/** The form's own validity state — what decides whether the browser performs the POST. */
async function validityReport(page: Page) {
  return page.locator(FORM).evaluate((element) => {
    const form = element as HTMLFormElement;
    const controls = Array.from(form.elements).filter(
      (candidate): candidate is HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement =>
        candidate instanceof HTMLInputElement ||
        candidate instanceof HTMLSelectElement ||
        candidate instanceof HTMLTextAreaElement,
    );

    return {
      formValid: form.checkValidity(),
      invalid: controls
        .filter((control) => control.willValidate && !control.checkValidity())
        .map((control) => ({ id: control.id, message: control.validationMessage })),
    };
  });
}

test.describe('Inquiry form required-field validation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/contact/');
  });

  test('is valid once every required field is populated', async ({ page }) => {
    await populateRequiredFields(page);

    const report = await validityReport(page);

    // Not submitted: this only establishes that each per-field case below fails because of
    // the field it clears, and not because something else on the form is invalid.
    expect(report.invalid).toEqual([]);
    expect(report.formValid).toBe(true);
  });

  for (const field of REQUIRED_FIELDS) {
    test(`blocks submission and identifies ${field.name} when it is empty`, async ({ page }) => {
      await populateRequiredFields(page);
      await setValue(page, field, '');

      const report = await validityReport(page);

      expect(report.formValid).toBe(false);
      expect(report.invalid.map((control) => control.id)).toEqual([field.id]);
      expect(report.invalid[0]?.message ?? '').not.toBe('');

      // The POST never leaves the page, and the browser points at the offending control.
      await page.locator(`${FORM} button[type="submit"]`).click();

      await expect(page).toHaveURL(/\/contact\/$/);
      await expect(page.locator(`#${field.id}`)).toBeFocused();
    });
  }
});
