import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { contrastRatio, parseHexColor, relativeLuminance } from '../../src/lib/contrast';
import {
  BODY_COLOR_PAIRS,
  MINIMUM_BODY_CONTRAST,
  parseThemeTokens,
  readThemeTokens,
  tokenValue,
} from '../../src/lib/theme-tokens';

describe('contrast math', () => {
  it('matches the WCAG reference values', () => {
    expect(relativeLuminance('#000000')).toBeCloseTo(0, 10);
    expect(relativeLuminance('#ffffff')).toBeCloseTo(1, 10);
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 10);
    // The canonical AA boundary grey on white.
    expect(contrastRatio('#767676', '#ffffff')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#777777', '#ffffff')).toBeLessThan(4.5);
  });

  it('is symmetric and accepts shorthand hex', () => {
    expect(contrastRatio('#000', '#fff')).toBeCloseTo(contrastRatio('#fff', '#000'), 10);
    expect(parseHexColor('#0f172a')).toEqual({ r: 15, g: 23, b: 42 });
    expect(() => parseHexColor('rgb(0,0,0)')).toThrow(/Not a hex color/);
  });
});

describe('theme tokens', () => {
  it('parses the @theme block into a token map', () => {
    const tokens = parseThemeTokens(`
      @import 'tailwindcss';
      @theme {
        --color-ink: #0f172a; /* body text */
        --font-sans: 'Inter', sans-serif;
      }
      body { color: var(--color-ink); }
    `);

    expect(tokens['--color-ink']).toBe('#0f172a');
    expect(tokens['--font-sans']).toBe("'Inter', sans-serif");
    expect(() => tokenValue(tokens, '--color-missing')).toThrow(/not declared/);
  });

  /**
   * Feature: kayra-bridge-fund-website, Property 23: Body text and surface token pairs meet the contrast threshold
   *
   * **Validates: Requirements 8.6**
   */
  it('Feature: kayra-bridge-fund-website, Property 23: Body text and surface token pairs meet the contrast threshold', () => {
    const tokens = readThemeTokens();

    fc.assert(
      fc.property(fc.constantFrom(...BODY_COLOR_PAIRS), (pair) => {
        const ratio = contrastRatio(
          tokenValue(tokens, pair.text),
          tokenValue(tokens, pair.surface),
        );

        expect(ratio, `${pair.label} is ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(
          MINIMUM_BODY_CONTRAST,
        );
      }),
      { numRuns: 100 },
    );
  });
});
