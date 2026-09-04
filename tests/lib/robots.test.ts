import { describe, expect, it } from 'vitest';

import { SITE } from '../../src/config/site';
import { SITEMAP_INDEX_PATH, renderRobots } from '../../src/lib/robots';

describe('renderRobots', () => {
  it('allows every agent and declares the sitemap as an absolute URL', () => {
    const output = renderRobots('https://example.test');

    expect(output).toContain('User-agent: *');
    expect(output).toContain('Allow: /');
    expect(output).toContain(`Sitemap: https://example.test${SITEMAP_INDEX_PATH}`);
  });

  it('tracks the configured base URL', () => {
    expect(renderRobots(SITE.baseUrl)).toContain(
      `Sitemap: https://kayrabridgefund.com${SITEMAP_INDEX_PATH}`,
    );
  });
});
