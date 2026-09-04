import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import fc from 'fast-check';
import { parseHTML } from 'linkedom';
import { beforeAll, describe, expect, it } from 'vitest';

import FundingTypeGrid from '../../src/components/FundingTypeGrid.astro';
import ServiceList from '../../src/components/ServiceList.astro';
import StatsBand from '../../src/components/StatsBand.astro';
import TeamGrid from '../../src/components/TeamGrid.astro';
import Testimonials from '../../src/components/Testimonials.astro';
import type { FundingType } from '../../src/data/funding-types';
import { SERVICES, type Service } from '../../src/data/services';
import type { Stat } from '../../src/data/stats';
import type { TeamMember } from '../../src/data/team';
import type { Testimonial } from '../../src/data/testimonials';
import { shortTextArb } from '../support/arbitraries';

let container: AstroContainer;

beforeAll(async () => {
  container = await AstroContainer.create();
});

/** Renders a section component and returns the parsed document plus its text content. */
async function renderSection(
  Component: Parameters<AstroContainer['renderToString']>[0],
  props: Record<string, unknown>,
) {
  const html = await container.renderToString(Component, { props });
  const { document } = parseHTML(`<!doctype html><html lang="en"><body>${html}</body></html>`);
  return { document, text: document.body.textContent ?? '' };
}

/** Text with no leading or trailing whitespace, so `toContain` compares exactly. */
const contentTextArb: fc.Arbitrary<string> = shortTextArb
  .map((value) => value.trim())
  .filter((value) => value !== '');

const slugArb: fc.Arbitrary<string> = fc
  .array(fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789-'.split('')), {
    minLength: 1,
    maxLength: 10,
  })
  .map((chars) => chars.join(''));

const serviceArb: fc.Arbitrary<Service> = fc.record({
  slug: slugArb,
  title: contentTextArb,
  description: contentTextArb,
  criteria: fc.array(contentTextArb, { minLength: 1, maxLength: 4 }),
});

const fundingTypeArb: fc.Arbitrary<FundingType> = fc.record({
  slug: slugArb,
  name: contentTextArb,
  summary: contentTextArb,
  range: fc.option(contentTextArb, { nil: undefined }),
});

const statArb: fc.Arbitrary<Stat> = fc.record({
  value: contentTextArb,
  label: contentTextArb,
  caption: fc.option(contentTextArb, { nil: undefined }),
});

const testimonialArb: fc.Arbitrary<Testimonial> = fc.record({
  quote: contentTextArb,
  author: contentTextArb,
  role: fc.option(contentTextArb, { nil: undefined }),
  company: fc.option(contentTextArb, { nil: undefined }),
});

const teamMemberArb: fc.Arbitrary<TeamMember> = fc.record({
  name: contentTextArb,
  role: contentTextArb,
  bio: fc.option(contentTextArb, { nil: undefined }),
});

const arrayOf = <T,>(item: fc.Arbitrary<T>): fc.Arbitrary<T[]> =>
  fc.array(item, { minLength: 0, maxLength: 5 });

describe('data-driven sections', () => {
  it('renders the module data by default', async () => {
    const { document, text } = await renderSection(ServiceList, {});

    // Asserted against the data module rather than a hardcoded title, so editing the
    // service list cannot break this test without breaking the component.
    expect(document.querySelectorAll('section')).toHaveLength(SERVICES.length);
    for (const service of SERVICES) {
      expect(text).toContain(service.title);
    }
  });

  /**
   * Feature: kayra-bridge-fund-website, Property 20: Page content is rendered from its data source
   *
   * **Validates: Requirements 7.1, 7.2, 7.4, 7.5**
   */
  it('Feature: kayra-bridge-fund-website, Property 20: Page content is rendered from its data source', async () => {
    await fc.assert(
      fc.asyncProperty(arrayOf(serviceArb), async (items) => {
        const { document, text } = await renderSection(ServiceList, { items });

        expect(document.querySelectorAll('section')).toHaveLength(items.length);
        for (const service of items) {
          expect(text).toContain(service.title);
          expect(text).toContain(service.description);
          for (const criterion of service.criteria) {
            expect(text).toContain(criterion);
          }
        }
      }),
      { numRuns: 30 },
    );

    await fc.assert(
      fc.asyncProperty(arrayOf(fundingTypeArb), async (items) => {
        const { document, text } = await renderSection(FundingTypeGrid, { items });

        expect(document.querySelectorAll('ul > li')).toHaveLength(items.length);
        for (const item of items) {
          expect(text).toContain(item.name);
          expect(text).toContain(item.summary);
          if (item.range) expect(text).toContain(item.range);
        }
      }),
      { numRuns: 30 },
    );

    await fc.assert(
      fc.asyncProperty(arrayOf(statArb), async (items) => {
        const { document, text } = await renderSection(StatsBand, { items });

        expect(document.querySelectorAll('dl > div')).toHaveLength(items.length);
        for (const stat of items) {
          expect(text).toContain(stat.value);
          expect(text).toContain(stat.label);
        }
      }),
      { numRuns: 30 },
    );

    await fc.assert(
      fc.asyncProperty(arrayOf(testimonialArb), async (items) => {
        const { document, text } = await renderSection(Testimonials, { items });

        expect(document.querySelectorAll('figure')).toHaveLength(items.length);
        for (const testimonial of items) {
          expect(text).toContain(testimonial.quote);
          expect(text).toContain(testimonial.author);
        }
      }),
      { numRuns: 30 },
    );

    await fc.assert(
      fc.asyncProperty(arrayOf(teamMemberArb), async (items) => {
        const { document, text } = await renderSection(TeamGrid, { items });

        expect(document.querySelectorAll('ul > li')).toHaveLength(items.length);
        for (const member of items) {
          expect(text).toContain(member.name);
          expect(text).toContain(member.role);
        }
      }),
      { numRuns: 30 },
    );
  });
});
