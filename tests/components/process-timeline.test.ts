import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import fc from 'fast-check';
import { parseHTML } from 'linkedom';
import { beforeAll, describe, expect, it } from 'vitest';

import ProcessTimeline from '../../src/components/ProcessTimeline.astro';
import { PROCESS_STAGES, type ProcessStage } from '../../src/data/process';
import { shortTextArb } from '../support/arbitraries';

let container: AstroContainer;

beforeAll(async () => {
  container = await AstroContainer.create();
});

async function renderTimeline(items?: readonly ProcessStage[]) {
  const html = await container.renderToString(ProcessTimeline, {
    props: items === undefined ? {} : { items },
  });
  const { document } = parseHTML(`<!doctype html><html lang="en"><body>${html}</body></html>`);
  return [...document.querySelectorAll('ol > li')].map((li) => li.textContent ?? '');
}

const contentTextArb: fc.Arbitrary<string> = shortTextArb
  .map((value) => value.trim())
  .filter((value) => value !== '');

/**
 * Stages with distinct step numbers, generated in an order unrelated to their steps, so
 * the assertion is about the component's sorting and not about the input order.
 */
const shuffledStagesArb: fc.Arbitrary<ProcessStage[]> = fc
  .uniqueArray(fc.integer({ min: 1, max: 40 }), { minLength: 0, maxLength: 6 })
  .chain((steps) =>
    fc
      .tuple(
        fc.array(fc.tuple(contentTextArb, contentTextArb), {
          minLength: steps.length,
          maxLength: steps.length,
        }),
        fc.shuffledSubarray(steps, { minLength: steps.length, maxLength: steps.length }),
      )
      .map(([texts, shuffled]) =>
        shuffled.map((step, index) => ({
          step,
          name: texts[index]?.[0] ?? 'name',
          description: texts[index]?.[1] ?? 'description',
        })),
      ),
  );

describe('ProcessTimeline.astro', () => {
  it('renders the module stages in order by default', async () => {
    const rendered = await renderTimeline();

    expect(rendered).toHaveLength(PROCESS_STAGES.length);
    expect(rendered[0]).toContain(PROCESS_STAGES[0]?.name ?? '');
  });

  /**
   * Feature: kayra-bridge-fund-website, Property 21: Process stages render in ascending step order
   *
   * **Validates: Requirements 7.3**
   */
  it('Feature: kayra-bridge-fund-website, Property 21: Process stages render in ascending step order', async () => {
    await fc.assert(
      fc.asyncProperty(shuffledStagesArb, async (stages) => {
        const rendered = await renderTimeline(stages);
        const expected = [...stages].sort((a, b) => a.step - b.step);

        expect(rendered).toHaveLength(expected.length);

        expected.forEach((stage, index) => {
          const entry = rendered[index] ?? '';
          expect(entry).toContain(stage.name);
          expect(entry).toContain(stage.description);
        });

        // Step numbers read off the rendered sequence itself, not off the sorted input.
        const renderedSteps = rendered.map((entry) => {
          const step = /Step (\d+):/.exec(entry)?.[1];
          expect(step).toBeDefined();
          return Number(step);
        });

        expect(renderedSteps).toEqual([...renderedSteps].sort((a, b) => a - b));
        expect(renderedSteps).toEqual(expected.map((stage) => stage.step));
      }),
      { numRuns: 40 },
    );
  });
});
