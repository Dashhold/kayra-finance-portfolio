import type { APIRoute } from 'astro';

import { SITE } from '../config/site';
import { renderRobots } from '../lib/robots';

/**
 * Robots_File endpoint (Requirements 4.3, 11.3). Prerendered as a static asset so it
 * ships in `dist/robots.txt`, allows every crawler, and declares the sitemap through
 * `absoluteUrl` — the same producer every other absolute URL on the site goes through.
 */
export const prerender = true;

export const GET: APIRoute = () =>
  new Response(renderRobots(SITE.baseUrl), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
