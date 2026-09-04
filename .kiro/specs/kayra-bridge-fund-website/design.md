# Design Document

## Overview

Kayra_Site is a fully static Astro site. Every route is pre-rendered at build time into HTML, CSS, and optimized assets; there is no server runtime, no serverless function, and no client-side framework island. The Inquiry_Form is a plain HTML form that POSTs directly to an external Form_Endpoint, which is what keeps the site deployable as flat files while still accepting submissions.

The design is organized around three single sources of truth:

1. **Site_Config** (`src/config/site.ts`) — the only place the domain and business details are written. The Astro config, the SEO_Component, every Structured_Data_Block, the Sitemap, and the Robots_File all derive from it.
2. **Data modules** (`src/data/*.ts`) — services, funding types, process stages, stats, testimonials, and team members as typed arrays. Pages iterate; they never hardcode entries.
3. **Blog_Collection** (`src/content.config.ts`) — Markdown front matter validated by a Zod schema, so publishing is a file drop and malformed content fails the build loudly.

SEO is treated as an architectural concern rather than a per-page chore: the SEO_Component and the JSON-LD builders are the only code paths that emit metadata, so a page cannot accidentally ship without it.

### Design Decisions

| Decision | Choice | Rationale |
| --- | --- | --- |
| Rendering mode | `output: 'static'` | Requirement 9.1. Flat-file hosting, no runtime attack surface, content readable without JS. |
| Styling | Tailwind CSS via `npx astro add tailwind` (Tailwind 4 + Vite plugin) | The current official Astro path. Theme tokens live in a CSS `@theme` block, which is the Tailwind 4 configuration surface. |
| Trailing slashes | `trailingSlash: 'always'`, `build.format: 'directory'` | Requirement routes are written with trailing slashes; this makes canonical URLs, sitemap entries, and nav hrefs agree byte-for-byte. |
| Astro config format | `astro.config.ts` | Lets the config import `SITE.baseUrl` directly from the TypeScript module (Requirement 11.2) instead of duplicating the domain. |
| robots.txt | Generated endpoint `src/pages/robots.txt.ts`, not a `public/` file | A static file cannot derive the absolute Sitemap URL from Site_Config (Requirements 4.3, 11.3). |
| Form confirmation | Hidden redirect field pointing at a prerendered `/thank-you/` page | Requirement 6.6 without JavaScript or a server. |
| Client JS | None shipped by default | Requirement 9.6 becomes structural rather than something to police. |
| Blog collection loader | Astro 5 `glob()` loader | Current content-collections API; gives typed entries and build-time schema errors. |
| Header logo | Inline SVG, read at build time | Keeps every `<img>` in the build output on the `astro:assets` path, so the image-attribute invariant (Property 22) holds universally instead of needing an exemption. |
| Form field table | Its own `src/data/form-fields.ts` module | An `.astro` file's frontmatter exports are not importable from a test file; a `.ts` module is the only way the component and the property test can share one table. |
| Test runner config | `vitest.config.ts` built with `getViteConfig` from `astro/config` | Resolves the `astro:*` virtual modules and the `.astro` transform, which the Container API component tests and the content-schema test both need. |

## Architecture

### Build pipeline

```
src/config/site.ts ──────┐
                         ├──> astro.config.ts (site, integrations)
src/content/blog/*.md ───┤
src/data/*.ts ───────────┤
src/pages/**            ─┘
        │
        ▼
   astro build  ──>  dist/
                      ├── index.html, services/, about/, process/, contact/, thank-you/
                      ├── blog/index.html, blog/<slug>/index.html   (non-draft only)
                      ├── 404.html
                      ├── sitemap-index.xml, sitemap-0.xml          (@astrojs/sitemap)
                      ├── robots.txt                                (prerendered endpoint)
                      └── _astro/*.css, optimized images
```

### Request-time model

There is none. A visitor receives pre-rendered HTML. The only outbound dynamic behavior is the browser's own form POST to the third-party Form_Endpoint, which redirects the visitor back to `/thank-you/`.

### Layering

```
┌─────────────────────────────────────────────────────────┐
│ Pages (src/pages)                                       │
│   compose sections, own the single <h1>, declare meta    │
├─────────────────────────────────────────────────────────┤
│ Layouts (BaseLayout, BlogPostLayout)                     │
│   document shell, landmarks, skip link, header/footer    │
├─────────────────────────────────────────────────────────┤
│ Components (Seo, JsonLd, Nav, sections, InquiryForm)     │
├─────────────────────────────────────────────────────────┤
│ Lib (pure, unit-testable: urls, seo, schema, blog)       │
├─────────────────────────────────────────────────────────┤
│ Config + Data + Content (Site_Config, data modules, MD)  │
└─────────────────────────────────────────────────────────┘
```

Everything in `src/lib` is a pure function of its arguments. That is deliberate: it is where the correctness properties below are exercised, without needing a browser or a build.

### Project structure

```
astro.config.ts
vitest.config.ts            # getViteConfig() wrapper — see Testing Strategy
tsconfig.json
package.json
public/
  favicon.svg
  images/
    og-default.png
    logo.svg                # single source for the header inline SVG and SITE.logoPath
src/
  config/
    site.ts                 # Site_Config
  content.config.ts         # Blog_Collection schema
  content/
    blog/
      *.md
  data/
    services.ts
    funding-types.ts
    process.ts
    stats.ts
    testimonials.ts
    team.ts
    navigation.ts
    form-fields.ts          # FUNDING_TYPES + FORM_FIELDS (importable from tests)
  lib/
    urls.ts                 # path normalization, absoluteUrl
    seo.ts                  # meta resolution + length validation
    schema.ts               # JSON-LD builders
    blog.ts                 # publishedPosts, blogRoutes
    robots.ts               # renderRobots
    contrast.ts             # WCAG ratio (used by tests and theme review)
    theme-tokens.ts         # parse @theme block (used by tests)
  layouts/
    BaseLayout.astro        # Layout_Component
    BlogPostLayout.astro
  components/
    Seo.astro               # SEO_Component
    JsonLd.astro            # Structured_Data_Block
    SiteHeader.astro
    SiteNav.astro
    SiteFooter.astro
    SkipLink.astro
    CtaBanner.astro
    Hero.astro
    FundingTypeGrid.astro
    StatsBand.astro
    Testimonials.astro
    ServiceList.astro
    ProcessTimeline.astro
    TeamGrid.astro
    PostCard.astro
    InquiryForm.astro
    ContactDetails.astro
  pages/
    index.astro
    services.astro
    about.astro
    process.astro
    contact.astro
    thank-you.astro
    404.astro
    robots.txt.ts
    blog/
      index.astro
      [...slug].astro
  styles/
    global.css              # Theme_System: @theme tokens + base styles
```

## Components and Interfaces

### Site_Config — `src/config/site.ts`

The single edit point for the domain swap (Requirement 11).

```ts
export const SITE = {
  // PLACEHOLDER DOMAIN — replace with the production domain when confirmed.
  // Changing this one value updates canonical links, Open Graph URLs,
  // JSON-LD, the sitemap, and robots.txt on the next build.
  baseUrl: 'https://kayrabridgefund.com',

  name: 'Kayra Bridge Fund',
  legalName: 'Kayra Bridge Fund',
  email: 'hello@kayrabridgefund.com',
  phone: '+1-000-000-0000',
  businessHours: 'Monday to Friday, 9:00am - 6:00pm',
  areaServed: 'United States',

  defaultDescription:
    'Kayra Bridge Fund connects growing businesses with seed funding, angel investment, ' +
    'business loans, and bridge financing through a guided, broker-led funding process.',
  defaultShareImage: '/images/og-default.png',
  logoPath: '/images/logo.svg',

  // Third-party form service endpoint. Replace with the live form ID.
  formEndpoint: 'https://formspree.io/f/REPLACE_ME',
  formRedirectField: '_next',
} as const;

export type SiteConfig = typeof SITE;
```

`astro.config.ts` consumes the same constant:

```ts
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { SITE } from './src/config/site';

const NOINDEX_ROUTES = new Set(['/thank-you/']);

export default defineConfig({
  site: SITE.baseUrl,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  vite: { plugins: [tailwindcss()] },
  integrations: [
    sitemap({
      filter: (page) => !NOINDEX_ROUTES.has(new URL(page).pathname),
    }),
  ],
});
```

Draft posts never reach the sitemap because no route is generated for them (Requirement 4.4), so the filter only handles the confirmation page.

### URL layer — `src/lib/urls.ts`

All absolute URL construction funnels through here. This is the module that makes Requirements 2.3, 4.2, 4.3, and 11.3 a single implementation instead of a convention.

```ts
export function normalizePath(path: string): string;
// '' | '/' -> '/'; 'services' -> '/services/'; '/blog//a' -> '/blog/a/'
// Paths with a file extension keep their exact form: '/robots.txt' -> '/robots.txt'

export function absoluteUrl(path: string, baseUrl?: string): string;
// normalizePath, then resolve against baseUrl (default SITE.baseUrl)

export function isCurrentPath(navHref: string, currentPath: string): boolean;
// exact match on normalized paths — never prefix matching, so '/' does not
// mark itself current on '/services/'
```

`normalizePath` is idempotent and collapses duplicate slashes; `absoluteUrl` always returns a URL whose origin is the configured base.

### SEO_Component — `src/components/Seo.astro`

```ts
interface SeoProps {
  title: string;            // <= 60 characters
  description?: string;     // 120-160 characters; falls back to SITE.defaultDescription
  path: string;             // canonical path, e.g. '/services/'
  image?: string;           // falls back to SITE.defaultShareImage
  type?: 'website' | 'article';
  noindex?: boolean;        // used only by /thank-you/
  article?: {               // present for Blog_Post pages
    publishedTime: string;
    modifiedTime?: string;
    author: string;
  };
}
```

Resolution is delegated to a pure function so it can be tested without rendering:

```ts
// src/lib/seo.ts
export interface ResolvedMeta {
  title: string;
  description: string;
  canonical: string;
  image: string;     // absolute
  type: 'website' | 'article';
  siteName: string;
}

export function resolveMeta(props: SeoProps, config = SITE): ResolvedMeta;

export interface MetaIssue {
  field: 'title' | 'description';
  reason: 'too-long' | 'too-short';
  actual: number;
  limit: number;
}

export function validateMeta(meta: Pick<ResolvedMeta, 'title' | 'description'>): MetaIssue[];
// title.length <= 60; 120 <= description.length <= 160
```

The component renders, in order: `<meta charset>`, `<meta name="viewport">`, `<title>`, description, canonical link, the six `og:*` tags, the four `twitter:*` tags, and `<meta name="robots" content="noindex">` only when `noindex` is set. `lang="en"` is set on `<html>` by BaseLayout.

`validateMeta` runs inside the component. During `astro dev` a violation is a console warning; during `astro build` it throws, failing the build with the page path and the offending field. That keeps Requirement 2.8 enforced rather than aspirational, and it is consistent with Requirement 9.3 (a build either satisfies the spec or does not complete).

### Structured data — `src/lib/schema.ts` and `src/components/JsonLd.astro`

Builders return plain objects; the component serializes them. Serialization escapes `<` and `>` as `\u003c` and `\u003e`, so a `</script>` sequence inside content cannot break out of the block (Requirement 3.5). `&` is left as-is: it is not an escape-hatch character inside a `<script>` element, and JSON string escapes keep the output parseable by `JSON.parse`.

```ts
export function financialServiceSchema(config?: SiteConfig): object;
// @type FinancialService; name, description, url, telephone, email, areaServed

export function organizationSchema(config?: SiteConfig): object;
// @type Organization; name, url, logo (absolute)

export function blogPostingSchema(post: BlogPostView, config?: SiteConfig): object;
// @type BlogPosting; headline, description, datePublished, dateModified?,
// author { @type Person, name }, url (canonical), image?

export function breadcrumbSchema(post: BlogPostView, config?: SiteConfig): object;
// @type BreadcrumbList; 3 ListItems: Home (1) -> Insights (2) -> post (3)
```

```astro
---
// JsonLd.astro
interface Props { schema: object }
const { schema } = Astro.props;
const json = JSON.stringify(schema).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
---
<script type="application/ld+json" set:html={json} is:inline />
```

Placement: BaseLayout emits `financialServiceSchema` on every Marketing_Page (Requirement 3.1). The Home page adds `organizationSchema` (3.2). BlogPostLayout emits `blogPostingSchema` and `breadcrumbSchema` (3.3, 3.4).

### Layout_Component — `src/layouts/BaseLayout.astro`

```ts
interface BaseLayoutProps {
  title: string;
  description?: string;
  path: string;
  image?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
  schemas?: object[];        // page-specific JSON-LD in addition to FinancialService
  showCta?: boolean;         // default true; false on /contact/ and /thank-you/
}
```

Document shape, fixed for every page:

```html
<html lang="en">
  <head><!-- Seo, JsonLd blocks, global.css --></head>
  <body>
    <a class="skip-link" href="#main">Skip to main content</a>  <!-- first focusable -->
    <header>                                                     <!-- inline-SVG logo link -->
      <nav aria-label="Primary">...</nav>
    </header>
    <main id="main"><slot /></main>                              <!-- exactly one -->
    <footer>...</footer>
  </body>
</html>
```

The skip link is the first element in `<body>` and the only focusable element before the header, satisfying Requirement 10.5. It is visually hidden until focused, not `display: none`, so it stays reachable.

`SiteHeader.astro` renders the brand mark as **inline SVG, never an `<img>`**. The file is read once at build time, so `public/images/logo.svg` stays the single source of truth shared with `SITE.logoPath` (which the Organization JSON-LD needs as a fetchable absolute URL):

```astro
---
// SiteHeader.astro
import { readFileSync } from 'node:fs';
import { SITE } from '../config/site';
import SiteNav from './SiteNav.astro';

// Build-time read; no client JS, no extra request, no <img> in the output.
const logoSvg = readFileSync(new URL('../../public/images/logo.svg', import.meta.url), 'utf-8');
---
<header>
  <a href="/" aria-label={`${SITE.name} — home`}>
    <span class="logo" aria-hidden="true" set:html={logoSvg} />
  </a>
  <SiteNav />
</header>
```

The accessible name comes from the link's `aria-label`, and the SVG itself is `aria-hidden`, so the mark is not announced twice (Requirement 10.4, 10.6). The consequence at build-output level is that every remaining `<img>` in `dist/` was emitted by `astro:assets`, which always writes `width`, `height`, and `loading` — that is what lets Property 22 quantify over *every* `<img>` rather than over an "optimized images only" subset.

Navigation is data-driven:

```ts
// src/data/navigation.ts
export interface NavItem { href: string; label: string }
export const PRIMARY_NAV: readonly NavItem[] = [
  { href: '/',         label: 'Home' },
  { href: '/services/', label: 'Services' },
  { href: '/process/',  label: 'Process' },
  { href: '/about/',    label: 'About' },
  { href: '/blog/',     label: 'Insights' },
  { href: '/contact/',  label: 'Contact' },
];
```

`SiteNav.astro` marks the item where `isCurrentPath(item.href, Astro.url.pathname)` is true with `aria-current="page"`. Exact matching means at most one item is ever marked (Requirement 1.5).

`SiteFooter.astro` renders `SITE.name`, a `mailto:` link for `SITE.email`, a `tel:` link for `SITE.phone`, and a link to `/contact/` (Requirement 1.4).

Headings: pages own the `<h1>`. Section components that render a heading accept `headingLevel?: 2 | 3` (default 2) and render the corresponding element, so a section reused at a deeper nesting level cannot skip a level (Requirement 10.2).

### Blog_Collection — `src/content.config.ts`

```ts
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.md' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1).max(60),
      description: z.string().min(120).max(160),
      pubDate: z.coerce.date(),
      author: z.string().min(1),
      updatedDate: z.coerce.date().optional(),
      heroImage: image().optional(),
      tags: z.array(z.string()).default([]),
      draft: z.boolean().default(false),
    }),
});

export const collections = { blog };
```

The `max(60)` on `title` and the `120..160` bounds on `description` push Requirement 2.8 into the schema, so a badly sized blog title fails validation with the file path and field name (Requirement 5.3) rather than shipping.

Selection logic is pure:

```ts
// src/lib/blog.ts
export interface BlogPostView {
  slug: string;
  path: string;          // '/blog/<slug>/'
  title: string;
  description: string;
  pubDate: Date;
  updatedDate?: Date;
  author: string;
  tags: string[];
  draft: boolean;
}

export function publishedPosts(entries: BlogPostView[]): BlogPostView[];
// filter(!draft), sort by pubDate descending, ties broken by slug ascending for stability

export function blogRoutes(entries: BlogPostView[]): { slug: string }[];
// publishedPosts(entries).map(p => ({ slug: p.slug }))
```

`src/pages/blog/[...slug].astro` builds its `getStaticPaths` from `blogRoutes`, which is what guarantees drafts have no route and therefore no sitemap entry.

Post pages render `pubDate` in a `<time datetime>` element, and `updatedDate` in a second `<time datetime>` labelled as an update, only when present (Requirement 5.7). Markdown headings flow through the default remark pipeline, so `##` becomes `<h2>` under the page's single `<h1>`.

### Inquiry_Form — `src/components/InquiryForm.astro`

The field set is a table, and the markup iterates it. That is what keeps the collected fields, the required flags, and the labels from drifting apart.

The table lives in `src/data/form-fields.ts`, not in the component's frontmatter. An `.astro` module cannot be imported from a test file, so a table defined inside `InquiryForm.astro` would force Property 18 to re-declare the expected fields — and a property that restates its own fixture proves nothing. As a `.ts` module, the component and the test read the same array.

```ts
// src/data/form-fields.ts
export const FUNDING_TYPES = [
  { value: 'seed-funding',     label: 'Seed funding' },
  { value: 'angel-investment', label: 'Angel investment' },
  { value: 'business-loan',    label: 'Business loan' },
  { value: 'bridge-financing', label: 'Bridge financing' },
  { value: 'other',            label: 'Other' },
] as const;

export interface FormField {
  name: string;
  id: string;
  label: string;
  control: 'input' | 'select' | 'textarea';
  type?: 'text' | 'email' | 'tel' | 'number';
  required: boolean;
  autocomplete?: string;
}

export const FORM_FIELDS: readonly FormField[] = [
  { name: 'fullName',      id: 'full-name',      label: 'Full name',                control: 'input',    type: 'text',  required: true,  autocomplete: 'name' },
  { name: 'businessName',  id: 'business-name',  label: 'Business name',            control: 'input',    type: 'text',  required: false, autocomplete: 'organization' },
  { name: 'email',         id: 'email',          label: 'Email address',            control: 'input',    type: 'email', required: true,  autocomplete: 'email' },
  { name: 'fundingType',   id: 'funding-type',   label: 'Funding type',             control: 'select',                  required: true },
  { name: 'fundingAmount', id: 'funding-amount', label: 'Requested funding amount', control: 'input',    type: 'text',  required: false },
  { name: 'message',       id: 'message',        label: 'How can we help?',         control: 'textarea',                required: true },
];
```

Rendered form (`InquiryForm.astro` imports the table; it declares no field data of its own):

```astro
---
import { SITE } from '../config/site';
import { FORM_FIELDS, FUNDING_TYPES } from '../data/form-fields';
import { absoluteUrl } from '../lib/urls';
---
<form action={SITE.formEndpoint} method="POST" novalidate={false}>
  <input type="hidden" name={SITE.formRedirectField} value={absoluteUrl('/thank-you/')} />
  {FORM_FIELDS.map((field) => (
    <div class="field">
      <label for={field.id}>{field.label}{field.required && <span aria-hidden="true"> *</span>}</label>
      <!-- control rendered per field.control, with id={field.id} name={field.name}
           and required set from field.required -->
    </div>
  ))}
  <button type="submit">Request a funding consultation</button>
</form>
```

Validation is the browser's native constraint validation: `required` on name, email, funding type, and message, plus `type="email"`. No JavaScript is loaded, so an empty required field blocks submission and the browser surfaces a message naming the control (Requirement 6.7). Each required control also carries `aria-required="true"` and a `<p>` hint associated via `aria-describedby`.

The Contact page renders `ContactDetails.astro` (email, phone, business hours from Site_Config) beside the form, and passes `showCta={false}` to the layout since the page is itself the destination.

### robots.txt — `src/lib/robots.ts` + `src/pages/robots.txt.ts`

```ts
export function renderRobots(baseUrl: string): string {
  return [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${absoluteUrl('/sitemap-index.xml', baseUrl)}`,
    '',
  ].join('\n');
}
```

```ts
// src/pages/robots.txt.ts
import type { APIRoute } from 'astro';
import { SITE } from '../config/site';
import { renderRobots } from '../lib/robots';

export const GET: APIRoute = () =>
  new Response(renderRobots(SITE.baseUrl), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
```

### Theme_System — `src/styles/global.css`

```css
@import 'tailwindcss';

@theme {
  --color-brand-50:  #eff6ff;
  --color-brand-100: #dbeafe;
  --color-brand-200: #bfdbfe;
  --color-brand-300: #93c5fd;
  --color-brand-400: #60a5fa;
  --color-brand-500: #3b82f6;
  --color-brand-600: #2563eb;
  --color-brand-700: #1d4ed8;
  --color-brand-800: #1e40af;
  --color-brand-900: #1e3a8a;

  --color-surface:        #ffffff;
  --color-surface-muted:  #f8fafc;
  --color-surface-subtle: #f1f5f9;

  --color-ink:        #0f172a;
  --color-ink-muted:  #475569;
  --color-ink-invert: #ffffff;

  --font-sans: 'Inter', ui-sans-serif, system-ui, sans-serif;
  --text-base: 1rem;
}

:root { color-scheme: light; }

body {
  font-family: var(--font-sans);
  font-size: 1rem;          /* >= 16px, Requirement 8.4 */
  line-height: 1.6;
  color: var(--color-ink);
  background-color: var(--color-surface-muted);
}

:focus-visible {
  outline: 3px solid var(--color-brand-700);
  outline-offset: 2px;      /* Requirement 8.5 */
}

.skip-link {
  position: absolute;
  left: -9999px;
}
.skip-link:focus {
  left: 1rem;
  top: 1rem;
  z-index: 50;
  /* visible, on-surface, focus-ringed */
}
```

Body text pairs are `--color-ink` on `--color-surface` (about 17:1), `--color-ink` on `--color-surface-muted` (about 16:1), `--color-ink-muted` on `--color-surface` (about 7.5:1), and `--color-ink-invert` on `--color-brand-700` (about 6.7:1). All clear 4.5:1 (Requirement 8.6). `src/lib/contrast.ts` implements the WCAG relative-luminance ratio, and `src/lib/theme-tokens.ts` parses the `@theme` block, so the pairing table is verified against the actual tokens rather than by eye.

Layout responsiveness uses a mobile-first single column with `sm:`/`lg:` grid utilities, so 375px is one column and 1280px is multi-column without any width-specific overrides (Requirement 8.3).

## Data Models

```ts
// src/data/services.ts
export interface Service {
  slug: string;
  title: string;
  description: string;
  criteria: string[];     // qualifying criteria, rendered as a list
}

// src/data/funding-types.ts
export interface FundingType {
  slug: string;
  name: string;
  summary: string;
  range?: string;         // e.g. '$50k - $500k'
}

// src/data/process.ts
export interface ProcessStage {
  step: number;           // 1-based, unique
  name: string;
  description: string;
}

// src/data/stats.ts
export interface Stat {
  value: string;          // e.g. '$40M+'
  label: string;
  caption?: string;
}

// src/data/testimonials.ts
export interface Testimonial {
  quote: string;
  author: string;
  role?: string;
  company?: string;
}

// src/data/team.ts
export interface TeamMember {
  name: string;
  role: string;
  bio?: string;
  image?: ImageMetadata;
}
```

Every section component takes its array as a prop with the module export as the default, which is what makes the data-driven rendering property testable with generated arrays.

## Image Handling

Content images use `astro:assets`:

```astro
import { Image } from 'astro:assets';
<Image src={member.image} alt={`${member.name}, ${member.role}`} width={320} height={320} loading="lazy" />
```

`<Image>` emits `width`, `height`, and `loading` (Requirement 9.4). The single above-the-fold hero image, if any, is the only one allowed `loading="eager"`; everything else is `lazy` (9.5).

No raw `<img>` tag is authored anywhere in the site. Every raster image goes through `astro:assets` `<Image>`; decorative and brand marks — including the header logo — are inline SVG with `aria-hidden="true"` (10.4). A decorative raster, if one is ever needed, is still `<Image alt="">` rather than a hand-written tag. This is the invariant Property 22 depends on: because the `astro:assets` path is the only source of `<img>` in `dist/`, "every `<img>` carries width, height, and loading" is true of the whole build output and not just of the optimized subset that Requirement 9.4 names.

## Error Handling

| Failure | Where it surfaces | Behavior |
| --- | --- | --- |
| Blog front matter fails the Zod schema | `astro build` | Build fails; Astro reports the file path, field, and expected type (5.3). |
| Title over 60 chars or description outside 120-160 on a page | `astro build` via `validateMeta` | Build throws with the page path and field. In `astro dev`, a warning so authoring is not blocked. |
| Missing description or share image on a page | Render time | Falls back to `SITE.defaultDescription` / `SITE.defaultShareImage` (2.6, 2.9). |
| Unknown route requested | Host serving `404.html` | 404 page renders BaseLayout, an `<h1>`, and a link to `/` (1.7). |
| Empty required form field | Browser, pre-submit | Native constraint validation blocks the POST and names the field (6.7). |
| Form service unreachable or rejects | Third-party service page | Outside the static site's control. The form's `action` and redirect field are the only contract; deploy-time smoke submission verifies it. |
| Missing referenced image asset | `astro build` | Astro fails the build on unresolved `astro:assets` imports. |
| Empty blog collection | Build succeeds | Blog_Index renders an explicit empty state; no post routes emitted. |

Absent from this table on purpose: runtime error handling for data fetching, auth, and persistence. The site has none of those.

## Testing Strategy

**Runner configuration.** `vitest.config.ts` is built with `getViteConfig` from `astro/config`, not with a bare `defineConfig`:

```ts
// vitest.config.ts
import { getViteConfig } from 'astro/config';

export default getViteConfig({
  test: {
    environment: 'node',            // DOM parsing is explicit, via linkedom
    include: ['tests/**/*.test.ts'],
  },
});
```

This matters, not a formality: a plain Vitest config has no `.astro` transform and cannot resolve the `astro:*` virtual modules, so `experimental_AstroContainer.renderToString()` and any import of `astro:content` or `astro:assets` fail at module load. `getViteConfig` hands Vitest the project's own Astro-aware Vite pipeline. The component-rendering tests and the front matter schema test cannot run without it; the pure `src/lib` tests would run either way, but share the one config.

Three layers, each matched to what it can actually verify:

**Pure logic (Vitest + fast-check).** Everything in `src/lib` — URL normalization, meta resolution and validation, JSON-LD builders, post selection, robots rendering, contrast math. This is where most properties below run. Fast, no build required, minimum 100 iterations per property.

**Component rendering (Vitest + Astro Container API + `linkedom`).** `experimental_AstroContainer` renders `.astro` components to strings with generated props; the result is parsed and asserted against. Covers the SEO head, nav current state, footer, form contract, and data-driven sections.

**Build output invariants (Vitest over `dist/`).** After `astro build`, parse every emitted HTML file and assert the document-structure invariants (single `<h1>`, single `<main>`, landmarks, skip link first, heading order, image attributes, link text, CTA presence), plus the sitemap and robots contents. These quantify over the whole build output rather than over generated inputs, and they are the checks most likely to catch a regression introduced by a new page.

**Browser checks (Playwright, run manually or in CI).** Responsive column behavior at 375px and 1280px, focus indicator visibility, and a JavaScript-disabled pass. Deterministic per viewport, so a handful of examples rather than randomized runs.

**Not property-tested, deliberately:** the sitemap integration's own correctness, the third-party form service's delivery, the JS payload budget measurement, and the build's exit code. Those are single-execution smoke or integration checks; running them 100 times adds cost and no information.

Property test tagging format:

```
Feature: kayra-bridge-fund-website, Property {number}: {property text}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Every absolute URL derives from the configured base URL

For any base URL value and any page path, every absolute URL the system produces — the canonical link, `og:url`, the `url` field of every Structured_Data_Block, every `<loc>` in the Sitemap, and the `Sitemap:` line in the Robots_File — parses as a valid URL whose origin equals that base URL, and changing the base URL changes all of them together.

**Validates: Requirements 2.3, 4.2, 4.3, 11.3, 11.5**

### Property 2: Path normalization is idempotent and canonical

For any path string, `normalizePath` returns a value that begins with `/`, contains no repeated slashes, ends with `/` unless it names a file with an extension, and is unchanged when normalized again.

**Validates: Requirements 2.3, 11.3**

### Property 3: The SEO head is complete for every page

For any SEO_Component props, the rendered head contains a `<title>`, a `<meta name="description">`, a `<link rel="canonical">`, all six of `og:title`, `og:description`, `og:type`, `og:url`, `og:image`, `og:site_name`, all four of `twitter:card`, `twitter:title`, `twitter:description`, `twitter:image`, a `<meta charset>`, and a viewport meta, each with non-empty content.

**Validates: Requirements 2.2, 2.4, 2.5, 2.7**

### Property 4: Omitted metadata resolves to the configured defaults

For any SEO_Component props, the resolved description equals the supplied description when present and `SITE.defaultDescription` otherwise, and the resolved image equals the absolute form of the supplied image when present and of `SITE.defaultShareImage` otherwise.

**Validates: Requirements 2.6, 2.9**

### Property 5: Metadata length validation is exact

For any title and description pair, `validateMeta` reports a violation if and only if the title exceeds 60 characters or the description length falls outside the inclusive range 120 to 160, and each reported issue names the offending field.

**Validates: Requirements 2.8**

### Property 6: Every structured data block is valid JSON carrying its configured fields

For any Site_Config values and any page content, every `application/ld+json` block in the rendered output parses successfully with `JSON.parse` and declares a Schema.org `@context` and a `@type`. For the two business blocks, the fields are those the block's own type defines: the `FinancialService` block carries the business name, description, URL, telephone, email, and `areaServed` from that configuration; the `Organization` block carries the business name, URL, and an absolute logo URL derived from that configuration's logo path. Neither block is asserted to carry the other's fields.

**Validates: Requirements 3.1, 3.2, 3.5**

### Property 7: BlogPosting structured data mirrors the post front matter

For any Blog_Post entry, the emitted BlogPosting block's headline, description, `datePublished`, author name, and `url` equal the post's title, description, `pubDate`, author, and canonical URL respectively, and `dateModified` is present exactly when `updatedDate` is present.

**Validates: Requirements 3.3**

### Property 8: Blog post breadcrumbs describe the full path in order

For any Blog_Post entry, the emitted BreadcrumbList contains exactly three items with strictly ascending `position` values 1, 2, 3 whose URLs are the Home page URL, the Blog_Index URL, and the post's canonical URL in that order.

**Validates: Requirements 3.4**

### Property 9: Published post selection excludes drafts and orders by recency

For any collection of Blog_Post entries, `publishedPosts` returns exactly those entries whose `draft` field is false, ordered so that each entry's `pubDate` is greater than or equal to the next entry's, and reapplying it to its own output returns the same sequence.

**Validates: Requirements 4.4, 5.4, 5.5**

### Property 10: A route is generated for exactly the non-draft posts

For any collection of Blog_Post entries, the set of slugs produced by `blogRoutes` equals the set of slugs of non-draft entries, and no draft slug appears in the generated route set or in the Sitemap URL set.

**Validates: Requirements 1.2, 4.1, 4.4, 5.4**

### Property 11: The blog front matter schema accepts valid entries, rejects invalid ones, and applies defaults

For any front matter object, the Blog_Collection schema accepts it if and only if all four of these hold: `title` is a string of 1 to 60 characters inclusive, `description` is a string of 120 to 160 characters inclusive, `pubDate` coerces to a valid date, and `author` is a non-empty string. For any accepted object the parsed result has `draft` false when `draft` was omitted and `tags` an empty array when `tags` was omitted, with supplied values passed through unchanged.

The bounds are part of the acceptance condition, not an afterthought: they are the same limits `validateMeta` enforces for pages (Property 5), pushed into the collection schema so Requirement 2.8 is checked for Blog_Post entries too.

**Validates: Requirements 5.1, 5.2, 5.3, 2.8**

### Property 12: The update date renders as a machine-readable time element exactly when present

For any Blog_Post entry, the rendered post page contains an update `<time>` element with a valid ISO date in its `datetime` attribute if and only if the entry defines `updatedDate`.

**Validates: Requirements 5.7**

### Property 13: The navigation marks exactly the current route

For any current path drawn from the primary navigation set, exactly one navigation link in the rendered header carries `aria-current="page"`, and its `href` equals that path; for any path outside the navigation set, no link carries it.

**Validates: Requirements 1.5**

### Property 14: Every page satisfies the document structure invariants

For any page in the build output, the document contains exactly one `<h1>`, exactly one `<main>`, exactly one each of `<header>` and `<footer>`, at least one `<nav>`, an `<html>` element with `lang="en"`, and a first focusable element that is a skip link whose fragment target equals the `<main>` element's id.

**Validates: Requirements 1.3, 1.6, 1.7, 10.1, 10.3, 10.5**

### Property 15: Heading levels never skip a level

For any page in the build output, reading heading elements in document order, each heading's level is at most one greater than the level of the heading preceding it.

**Validates: Requirements 10.2**

### Property 16: Site_Config contact details reach the rendered page

For any Site_Config values, the rendered footer contains the business name, the email address, and the telephone number, and the rendered Contact page additionally contains the business hours.

**Validates: Requirements 1.4, 6.8**

### Property 17: Every marketing page offers a route to the Contact page

For any Marketing_Page in the build output, the document contains at least one anchor whose resolved destination is the Contact page and whose link text is non-empty and not a generic phrase such as "click here" or "read more".

**Validates: Requirements 7.6, 10.6**

### Property 18: The Inquiry_Form honours its field contract

For any Form_Endpoint value and for every entry in the form field definition table (`FORM_FIELDS` in `src/data/form-fields.ts`, imported by both the component and the test), the rendered form has `method="POST"` and an `action` equal to that endpoint, a control with that entry's `name` and `id`, a non-empty `<label>` whose `for` matches that `id`, the `required` attribute present exactly when the entry is marked required, `type="email"` on the email control, a select whose option values equal the values in `FUNDING_TYPES`, and a hidden redirect field whose value is the absolute URL of the confirmation page.

**Validates: Requirements 6.1, 6.2, 6.3, 6.4, 6.5**

### Property 19: An empty required field blocks submission and identifies itself

For any required field in the Inquiry_Form, clearing that field while all other required fields are populated makes the form invalid, and the reported invalid control is that field with a non-empty validation message.

**Validates: Requirements 6.7**

### Property 20: Page content is rendered from its data source

For any array of services, funding types, statistics, testimonials, or team members, the corresponding rendered section contains one entry per array item and includes every displayed field of every item: each service's title, description, and all qualifying criteria; each statistic's value and label; each testimonial's quote and author; each team member's name and role.

**Validates: Requirements 7.1, 7.2, 7.4, 7.5**

### Property 21: Process stages render in ascending step order

For any array of process stages in any input order, the rendered process sequence presents them ordered by ascending step number, and each rendered stage includes its step number, name, and description.

**Validates: Requirements 7.3**

### Property 22: Every image carries dimensions, loading behavior, and alt text

For any page in the build output, every `<img>` element has an `alt` attribute present, a `width` attribute, a `height` attribute, and a `loading` attribute, and at most one image per page declares `loading="eager"`.

Requirement 9.4 only mandates these attributes on Astro-optimized images, so this property is deliberately stronger. It holds because the design authors no raw `<img>`: brand and decorative marks are inline SVG (including the header logo), which leaves `astro:assets` as the only producer of `<img>` in `dist/`. Should a future page ever need a hand-written `<img>`, the property is the thing that will fail first — which is the intent.

**Validates: Requirements 9.4, 9.5, 10.4**

### Property 23: Body text and surface token pairs meet the contrast threshold

For any declared body text and surface color token pair in the Theme_System, the WCAG relative-luminance contrast ratio between the two token values is at least 4.5 to 1.

**Validates: Requirements 8.6**
