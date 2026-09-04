import { readFileSync } from 'node:fs';

/** The Theme_System stylesheet, the single source of the design tokens. */
export const GLOBAL_CSS_URL = new URL('../styles/global.css', import.meta.url);

export type ThemeTokens = Readonly<Record<string, string>>;

const THEME_BLOCK = /@theme\s*\{([^}]*)\}/;
const CSS_COMMENT = /\/\*[\s\S]*?\*\//g;
const DECLARATION = /(--[a-z0-9-]+)\s*:\s*([^;]+);/gi;

/**
 * Parses the `@theme` block of a Tailwind 4 stylesheet into a token map. The block holds
 * flat custom-property declarations and no nested rules, so matching to the first closing
 * brace is sufficient.
 */
export function parseThemeTokens(css: string): ThemeTokens {
  const block = THEME_BLOCK.exec(css);
  if (!block?.[1]) {
    throw new Error('No @theme block found in the stylesheet');
  }

  const body = block[1].replace(CSS_COMMENT, '');
  const tokens: Record<string, string> = {};

  for (const [, name, value] of body.matchAll(DECLARATION)) {
    if (name && value) {
      tokens[name] = value.trim();
    }
  }

  return tokens;
}

/** Reads and parses the Theme_System tokens from disk. */
export function readThemeTokens(source: URL | string = GLOBAL_CSS_URL): ThemeTokens {
  return parseThemeTokens(readFileSync(source, 'utf-8'));
}

/** Looks up a declared token, failing loudly when the stylesheet no longer declares it. */
export function tokenValue(tokens: ThemeTokens, name: string): string {
  const value = tokens[name];
  if (value === undefined) {
    throw new Error(`Theme token ${name} is not declared in the @theme block`);
  }
  return value;
}

export interface ColorPair {
  label: string;
  /** Text color token name. */
  text: string;
  /** Surface color token name the text sits on. */
  surface: string;
}

/**
 * The body text and surface pairings the design declares. Every pairing the site actually
 * applies to body copy appears here, so the contrast threshold (Requirement 8.6) is
 * checked against the token values rather than by eye.
 */
export const BODY_COLOR_PAIRS: readonly ColorPair[] = [
  // Body copy on light surfaces.
  { label: 'ink on surface', text: '--color-ink', surface: '--color-surface' },
  { label: 'ink on muted surface', text: '--color-ink', surface: '--color-surface-muted' },
  { label: 'ink on subtle surface', text: '--color-ink', surface: '--color-surface-subtle' },
  { label: 'ink on accent surface', text: '--color-ink', surface: '--color-surface-accent' },
  { label: 'muted ink on surface', text: '--color-ink-muted', surface: '--color-surface' },
  {
    label: 'muted ink on muted surface',
    text: '--color-ink-muted',
    surface: '--color-surface-muted',
  },
  {
    label: 'muted ink on subtle surface',
    text: '--color-ink-muted',
    surface: '--color-surface-subtle',
  },
  {
    label: 'muted ink on accent surface',
    text: '--color-ink-muted',
    surface: '--color-surface-accent',
  },

  // White copy on the solid brand fills used by buttons and bands.
  { label: 'inverted ink on brand 600', text: '--color-ink-invert', surface: '--color-brand-600' },
  { label: 'inverted ink on brand 700', text: '--color-ink-invert', surface: '--color-brand-700' },
  { label: 'inverted ink on brand 800', text: '--color-ink-invert', surface: '--color-brand-800' },
  { label: 'inverted ink on accent 700', text: '--color-ink-invert', surface: '--color-accent-700' },

  /**
   * The amber call to action carries navy text, not white: white on `--color-accent-500`
   * is only about 2.1:1, while navy on it is comfortably past the threshold. Pinning the
   * pair here is what stops a future edit from flipping that button to white text.
   */
  { label: 'ink on accent 400', text: '--color-ink', surface: '--color-accent-400' },
  { label: 'ink on accent 500', text: '--color-ink', surface: '--color-accent-500' },

  // White copy on every dark navy field.
  { label: 'inverted ink on navy 700', text: '--color-ink-invert', surface: '--color-navy-700' },
  { label: 'inverted ink on navy 800', text: '--color-ink-invert', surface: '--color-navy-800' },
  { label: 'inverted ink on navy 900', text: '--color-ink-invert', surface: '--color-navy-900' },
  { label: 'inverted ink on deep surface', text: '--color-ink-invert', surface: '--color-surface-deep' },

  // The amber highlight word, and light-on-dark accents, over the navy hero field.
  { label: 'accent 400 on navy 900', text: '--color-accent-400', surface: '--color-navy-900' },
  { label: 'accent 300 on navy 900', text: '--color-accent-300', surface: '--color-navy-900' },
  { label: 'brand 200 on navy 900', text: '--color-brand-200', surface: '--color-navy-900' },

  // Tinted text on its own tinted chip.
  { label: 'brand 800 on brand 50', text: '--color-brand-800', surface: '--color-brand-50' },
  { label: 'accent 800 on accent 50', text: '--color-accent-800', surface: '--color-accent-50' },
];

/** WCAG AA threshold for body text (Requirement 8.6). */
export const MINIMUM_BODY_CONTRAST = 4.5;
