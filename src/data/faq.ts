/**
 * Frequently asked questions, rendered by `FaqSection.astro` and emitted as `FAQPage`
 * structured data.
 *
 * These exist for two reasons at once. They answer what people actually ask before making
 * contact, and they are the part of the site that matches long-tail queries — a search for
 * "who is the director of Kayra Dhansiddhi" or "loan against property consultant in
 * Ghaziabad" matches a question-and-answer pair far more readily than it matches marketing
 * copy.
 *
 * REVIEW BEFORE LAUNCH — every answer below is a statement about how the business operates.
 * Confirm each one is accurate before publishing. Nothing here promises an outcome, an
 * approval, a rate, or a timescale, and it should stay that way: a broker cannot commit a
 * lender, and an answer implying otherwise is a compliance problem as well as a false one.
 */
import type { FaqEntry } from '../lib/schema';

export const FAQS: readonly FaqEntry[] = [
  {
    question: 'Who are the directors of Kayra Dhansiddhi?',
    answer:
      'Kayra Dhansiddhi is led by two directors, Neetu Singh and Deepanshu Sharma. Neetu Singh brings fifteen years of experience across lending and investment funding and leads the debt side of the business, including home loans, loan against property, business loans, and working capital limits. Deepanshu Sharma handles the investor side: angel and private investor funding, AIF and FDI structuring, IPO readiness, and start-up funding.',
  },
  {
    question: 'Is KDS the same business as Kayra Dhansiddhi?',
    answer:
      'Yes. KDS stands for Kayra Dhansiddhi Services Pvt Ltd. The business is referred to as Kayra Dhansiddhi, Kayra Dhansiddhi Services, Dhansiddhi, and KDS, and all of these refer to the same funding brokerage based in Ghaziabad, Uttar Pradesh. You can reach us on +91 99902 22201 or at deepanshu4u5@gmail.com whichever name you found us under.',
  },
  {
    question: 'Where is Kayra Dhansiddhi located?',
    answer:
      'Our office is at Kasra No. 2019, Chaudhary Complex, Loni Bhopura Road, opposite D-Mart, Ghaziabad, Uttar Pradesh. Most of our clients are across Ghaziabad, Loni, Noida, and the wider Delhi NCR region, and we work with businesses across India.',
  },
  {
    question: 'What types of funding does Kayra Dhansiddhi arrange?',
    answer:
      'Eleven products in total: home loans, loan against property, business loans, working capital facilities including OD, CC, bank guarantee and letter of credit limits, angel funding, private investor funding, AIF funding, FDI funding, IPO support for SME and mainboard listings, start-up funding, and project funding.',
  },
  {
    question: 'What is the difference between a funding broker and a lender?',
    answer:
      'A lender decides whether to approve your funding and provides the money. A broker does not. We assess your requirement the way a credit or investment committee would, prepare the case, and take it to the lenders and investors whose criteria you actually meet. We cannot approve a facility or commit an investor, and any broker claiming they can is worth walking away from.',
  },
  {
    question: 'Which industries do you work with?',
    answer:
      'We work with builders and developers, industrial units, manufacturers, jewellers, hotels and hospitality businesses, schools and colleges, and any other type of business with a funding requirement. Different sectors are read differently by lenders, which is part of what determines where a case is placed.',
  },
  {
    question: 'What documents do I need before applying for a business loan?',
    answer:
      'Typically audited financials and ITRs for the recent years, GST returns, current account statements showing regular trading, business registration and GST or Udyam registration, a stated purpose for the facility with a repayment plan, and details of any existing debt, security, or personal guarantees. We tell you exactly what is needed for your case before anything is filed.',
  },
  {
    question: 'Do you charge a fee, and is the first conversation free?',
    answer:
      'The introductory call is free and carries no obligation. It covers what you need to fund, what the money is for, and where the business stands, with no documents required. We agree any fee arrangement with you in writing before work begins, and nothing is filed with a lender or investor on your behalf until you have agreed to it.',
  },
  {
    question: 'Can you help if my business has already been rejected by a bank?',
    answer:
      'Often, yes. Most declines happen because the requirement was taken to a funder whose criteria it never met, or because the file left questions unanswered. We look at why the decline happened, tell you whether it is fixable now, and if it is not, set out what would need to change to make the business fundable.',
  },
  {
    question: 'What is AIF funding and who is it suitable for?',
    answer:
      'An Alternative Investment Fund is a SEBI-registered pooled investment vehicle, available in Categories I, II, and III. AIF funding suits requirements that need structured rather than plain vanilla capital, and it comes with compliance that has to be planned for rather than discovered late. It generally requires a corporate structure that can take the investment as proposed and statutory filings that are up to date.',
  },
];
