/**
 * Inquiry_Form field table.
 *
 * This lives in `src/data/`, not in `InquiryForm.astro`, because an `.astro` module's
 * frontmatter exports cannot be imported from a test file. Property 18 imports this table
 * as its source of expectations, so the component and the test read the same array — a
 * property that restated the field list would only prove the test agrees with itself.
 */

/**
 * Funding type options offered by the select (Requirement 6.2). One option per product the
 * business arranges, plus an open `other` so a requirement that does not fit still reaches
 * us with a usable label rather than being forced into the nearest wrong box.
 */
export const FUNDING_TYPES = [
  { value: 'home-loan', label: 'Home loan' },
  { value: 'loan-against-property', label: 'Loan against property' },
  { value: 'business-loan', label: 'Business loan' },
  { value: 'working-capital', label: 'Working capital (OD / CC / BG / LC)' },
  { value: 'angel-funding', label: 'Angel funding' },
  { value: 'investor-funding', label: 'Investor funding' },
  { value: 'aif-funding', label: 'AIF funding' },
  { value: 'fdi-funding', label: 'FDI funding' },
  { value: 'ipo', label: 'IPO' },
  { value: 'startup-funding', label: 'Start-up funding' },
  { value: 'project-funding', label: 'Project funding' },
  { value: 'other', label: 'Something else' },
] as const;

/**
 * Empty-valued first option on the funding type select.
 *
 * A `required` select whose first option carries a real value is always valid, so without
 * this placeholder the required flag on the select would be decorative and Requirement 6.7
 * would not hold for it. It is not disabled, so a visitor (and the browser test) can return
 * the control to its empty state.
 */
export const FUNDING_TYPE_PLACEHOLDER = 'Select a funding type';

/**
 * Path the form service redirects to after a successful submission (Requirement 6.6).
 * Exported so the component and Property 18 resolve the same target.
 */
export const CONFIRMATION_PATH = '/thank-you/';

export interface FormField {
  /** Submitted field name — the key the form service receives. */
  name: string;
  /** DOM id, and the `for` target of the field's visible label (Requirement 6.5). */
  id: string;
  label: string;
  control: 'input' | 'select' | 'textarea';
  /** Input type; unset for `select` and `textarea` controls. */
  type?: 'text' | 'email' | 'tel' | 'number';
  required: boolean;
  autocomplete?: string;
  /**
   * Optional hint rendered below the control and wired up with `aria-describedby`. It sits
   * in the table rather than in the component so the component holds no field data of its
   * own.
   */
  hint?: string;
}

/**
 * The six collected fields (Requirement 6.1). Full name, email address, funding type, and
 * message are required (Requirement 6.3); business name and requested amount are not, so a
 * visitor who does not have a figure yet can still reach us.
 */
export const FORM_FIELDS: readonly FormField[] = [
  {
    name: 'fullName',
    id: 'full-name',
    label: 'Full name',
    control: 'input',
    type: 'text',
    required: true,
    autocomplete: 'name',
  },
  {
    name: 'businessName',
    id: 'business-name',
    label: 'Business name',
    control: 'input',
    type: 'text',
    required: false,
    autocomplete: 'organization',
  },
  {
    name: 'email',
    id: 'email',
    label: 'Email address',
    control: 'input',
    type: 'email',
    required: true,
    autocomplete: 'email',
    hint: 'We reply to this address, so use one you check.',
  },
  {
    name: 'fundingType',
    id: 'funding-type',
    label: 'Funding type',
    control: 'select',
    required: true,
    hint: 'Choose the closest fit. We will tell you if another route suits the requirement better.',
  },
  {
    name: 'fundingAmount',
    id: 'funding-amount',
    label: 'Requested funding amount',
    control: 'input',
    type: 'text',
    required: false,
    hint: 'A range is fine, for example INR 50 lakh to 2 crore.',
  },
  {
    name: 'message',
    id: 'message',
    label: 'How can we help?',
    control: 'textarea',
    required: true,
    hint: 'What the funding is for, and where the business stands today.',
  },
];
