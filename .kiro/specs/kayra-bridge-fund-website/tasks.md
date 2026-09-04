# Implementation Plan: Kayra Bridge Fund Website

## Overview

Build the static Astro site bottom-up: scaffold and Site_Config first, then the pure `src/lib` layer where most correctness properties are exercised, then the document shell (Seo, JsonLd, BaseLayout, navigation), then data modules and section components, then pages, then the form and blog, and finally the crawlability artifacts and the build-output invariant suite that quantifies over every emitted HTML file.

Order is chosen so nothing is orphaned: each library module is consumed by the component built on top of it in the next task group, and the last groups verify the assembled `dist/` output rather than adding new surface.

Language and stack are fixed by the design: TypeScript, Astro 5 with `output: 'static'`, Tailwind 4 via `@tailwindcss/vite`, Vitest + fast-check for property tests, Astro Container API + `linkedom` for component tests, Playwright for browser-only checks.

## Tasks

- [x] 1. Project scaffold and single-source configuration
  - [x] 1.1 Initialize the Astro static project and test toolchain
    - Create `package.json` with pinned versions of `astro`, `@astrojs/sitemap`, `tailwindcss`, `@tailwindcss/vite`, `vitest`, `fast-check`, `linkedom`, `@playwright/test`
    - Create `tsconfig.json` extending `astro/tsconfigs/strict`, `.gitignore`, and `playwright.config.ts` pointing at the preview server
    - Create `vitest.config.ts` exporting `getViteConfig({ test: { environment: 'node', include: ['tests/**/*.test.ts'] } })` imported from `astro/config` — a bare `defineConfig` cannot transform `.astro` files or resolve the `astro:*` virtual modules, so the Container API and `astro:content` tests (6.2, 6.4, 7.3, 7.5, 10.2, 10.4, 11.2, 11.6) fail at module load without it
    - Add `dev`, `build`, `preview`, `test`, `test:build`, `test:browser` scripts
    - Create `public/favicon.svg`, `public/images/logo.svg`, `public/images/og-default.png` placeholders
    - _Requirements: 9.1, 9.3_

  - [x] 1.2 Create the Site_Config module
    - Create `src/config/site.ts` exporting the `SITE` constant: `baseUrl`, `name`, `legalName`, `email`, `phone`, `businessHours`, `areaServed`, `defaultDescription`, `defaultShareImage`, `logoPath`, `formEndpoint`, `formRedirectField`, plus the `SiteConfig` type
    - Set `baseUrl` to `https://kayrabridgefund.com` with the placeholder comment identifying it as pending the production domain
    - _Requirements: 11.1, 11.4_

  - [x] 1.3 Wire the Astro config to Site_Config
    - Create `astro.config.ts` importing `SITE` and setting `site: SITE.baseUrl`, `output: 'static'`, `trailingSlash: 'always'`, `build.format: 'directory'`
    - Register the `@tailwindcss/vite` plugin and the `@astrojs/sitemap` integration with the filter excluding `/thank-you/`
    - _Requirements: 4.1, 9.1, 11.2_

  - [x] 1.4 Create the Theme_System stylesheet
    - Create `src/styles/global.css` with `@import 'tailwindcss'` and the `@theme` block defining the `--color-brand-*` scale, surface tokens, ink tokens, `--font-sans`, and `--text-base`
    - Add base rules for `body` (16px minimum, line height, ink on muted surface), `:focus-visible` outline, and the visually-hidden-until-focused `.skip-link`
    - _Requirements: 8.1, 8.2, 8.4, 8.5_

- [x] 2. URL and metadata core
  - [x] 2.1 Implement the URL layer
    - Create `src/lib/urls.ts` with `normalizePath`, `absoluteUrl`, and `isCurrentPath`
    - `normalizePath` collapses duplicate slashes, leading-slashes, appends a trailing slash unless the final segment has a file extension, and is idempotent; `absoluteUrl` resolves against `SITE.baseUrl` by default; `isCurrentPath` compares normalized paths for exact equality
    - _Requirements: 2.3, 4.2, 11.3_

  - [x]* 2.2 Write property test for path normalization
    - **Property 2: Path normalization is idempotent and canonical**
    - **Validates: Requirements 2.3, 11.3**

  - [x] 2.3 Implement meta resolution and validation
    - Create `src/lib/seo.ts` with the `SeoProps` and `ResolvedMeta` types, `resolveMeta` (description and image fallbacks, absolute canonical and image URLs, site name, type), and `validateMeta` returning `MetaIssue[]`
    - `validateMeta` flags titles over 60 characters and descriptions outside the inclusive 120-160 range, naming the offending field
    - _Requirements: 2.1, 2.6, 2.8, 2.9_

  - [x]* 2.4 Write property test for metadata defaults
    - **Property 4: Omitted metadata resolves to the configured defaults**
    - **Validates: Requirements 2.6, 2.9**

  - [x]* 2.5 Write property test for metadata length validation
    - **Property 5: Metadata length validation is exact**
    - **Validates: Requirements 2.8**

- [x] 3. Structured data builders
  - [x] 3.1 Implement the JSON-LD builders
    - Create `src/lib/schema.ts` with `financialServiceSchema`, `organizationSchema`, `blogPostingSchema`, and `breadcrumbSchema`, all taking `SiteConfig` as an injectable argument defaulting to `SITE`
    - Derive every `url`, `logo`, and `item` value through `absoluteUrl`; emit `dateModified` only when `updatedDate` is present; build breadcrumbs as Home, Insights, post with positions 1-3
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 11.3_

  - [x]* 3.2 Write property test for business structured data
    - **Property 6: Every structured data block is valid JSON carrying its configured fields**
    - **Validates: Requirements 3.1, 3.2, 3.5**

  - [x]* 3.3 Write property test for BlogPosting structured data
    - **Property 7: BlogPosting structured data mirrors the post front matter**
    - **Validates: Requirements 3.3**

  - [x]* 3.4 Write property test for blog breadcrumbs
    - **Property 8: Blog post breadcrumbs describe the full path in order**
    - **Validates: Requirements 3.4**

- [x] 4. Blog selection, robots rendering, and theme math
  - [x] 4.1 Implement blog post selection
    - Create `src/lib/blog.ts` with the `BlogPostView` type, `publishedPosts` (filter non-draft, sort `pubDate` descending with slug-ascending tiebreak), and `blogRoutes`
    - _Requirements: 4.4, 5.4, 5.5_

  - [x]* 4.2 Write property test for published post selection
    - **Property 9: Published post selection excludes drafts and orders by recency**
    - **Validates: Requirements 4.4, 5.4, 5.5**

  - [x]* 4.3 Write property test for generated blog routes
    - **Property 10: A route is generated for exactly the non-draft posts**
    - **Validates: Requirements 1.2, 4.1, 4.4, 5.4**

  - [x] 4.4 Implement robots.txt rendering
    - Create `src/lib/robots.ts` with `renderRobots(baseUrl)` emitting `User-agent: *`, `Allow: /`, and an absolute `Sitemap:` line built through `absoluteUrl`
    - _Requirements: 4.3, 11.3_

  - [x] 4.5 Implement contrast math and theme token parsing
    - Create `src/lib/contrast.ts` with WCAG relative luminance and contrast ratio functions over hex color values
    - Create `src/lib/theme-tokens.ts` parsing the `@theme` block of `src/styles/global.css` into a token map, plus the declared text/surface pairing table
    - _Requirements: 8.1, 8.6_

  - [x]* 4.6 Write property test for theme contrast
    - **Property 23: Body text and surface token pairs meet the contrast threshold**
    - **Validates: Requirements 8.6**

  - [x]* 4.7 Write property test for absolute URL derivation across producers
    - **Property 1: Every absolute URL derives from the configured base URL**
    - Quantify over generated base URLs and paths across `absoluteUrl`, `resolveMeta` canonical and image, every `schema.ts` builder, and `renderRobots`
    - **Validates: Requirements 2.3, 4.2, 4.3, 11.3, 11.5**

- [x] 5. Checkpoint - pure library layer
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Document shell and navigation
  - [x] 6.1 Implement the SEO and JSON-LD components
    - Create `src/components/Seo.astro` rendering charset, viewport, title, description, canonical link, the six `og:*` tags, the four `twitter:*` tags, and a `noindex` robots meta only when requested; call `validateMeta` and throw on violations during build, warn during dev
    - Create `src/components/JsonLd.astro` serializing a schema object with `<` and `>` escaped inside an inline `application/ld+json` script
    - _Requirements: 2.2, 2.4, 2.5, 2.7, 3.5_

  - [x]* 6.2 Write property test for the SEO head
    - **Property 3: The SEO head is complete for every page**
    - Render `Seo.astro` through the Astro Container API with generated props and parse the output with `linkedom`
    - **Validates: Requirements 2.2, 2.4, 2.5, 2.7**

  - [x] 6.3 Implement navigation data and shell components
    - Create `src/data/navigation.ts` exporting `NavItem` and `PRIMARY_NAV` (Home, Services, Process, About, Insights, Contact)
    - Create `src/components/SiteNav.astro` (marks the matching item with `aria-current="page"` via `isCurrentPath`), `SiteHeader.astro`, `SkipLink.astro`, and `SiteFooter.astro` rendering `SITE.name`, a `mailto:` email link, a `tel:` phone link, and a Contact link
    - In `SiteHeader.astro`, render the logo as **inline SVG, not an `<img>`**: read `public/images/logo.svg` at build time (`readFileSync(new URL('../../public/images/logo.svg', import.meta.url), 'utf-8')`) and inject it with `set:html` inside an `aria-hidden="true"` wrapper, with the accessible name on the wrapping home link's `aria-label`. This keeps `astro:assets` the only producer of `<img>` in the build output, which is what Property 22 (task 12.6) relies on
    - _Requirements: 1.3, 1.4, 1.5, 9.4, 10.4, 10.5, 10.6_

  - [x]* 6.4 Write property test for navigation current state
    - **Property 13: The navigation marks exactly the current route**
    - **Validates: Requirements 1.5**

  - [x] 6.5 Implement the Layout_Component
    - Create `src/layouts/BaseLayout.astro` with the `BaseLayoutProps` interface, `<html lang="en">`, the global stylesheet import, `Seo`, the `FinancialService` JSON-LD block plus any page-supplied schemas, the skip link as the first element in `<body>`, `<header>`/`<nav>`/`<main id="main">`/`<footer>` landmarks, and the optional CTA banner slot controlled by `showCta`
    - _Requirements: 1.3, 1.6, 2.7, 3.1, 10.1, 10.3, 10.5_

- [x] 7. Data modules and section components
  - [x] 7.1 Create the content data modules
    - Create `src/data/services.ts`, `funding-types.ts`, `process.ts`, `stats.ts`, `testimonials.ts`, and `team.ts` with the typed interfaces from the design and populated entries
    - _Requirements: 7.5_

  - [x] 7.2 Implement the marketing section components
    - Create `src/components/Hero.astro`, `FundingTypeGrid.astro`, `StatsBand.astro`, `Testimonials.astro`, `ServiceList.astro`, `TeamGrid.astro`, and `CtaBanner.astro`
    - Each accepts its data array as a prop defaulting to the module export, accepts `headingLevel?: 2 | 3`, and uses mobile-first single-column layout with `sm:`/`lg:` grid utilities
    - Render team images through `astro:assets` `<Image>` with descriptive alt text and `loading="lazy"`; mark decorative marks `aria-hidden="true"`
    - _Requirements: 7.1, 7.2, 7.4, 7.5, 7.6, 8.3, 9.4, 9.5, 10.4_

  - [x]* 7.3 Write property test for data-driven sections
    - **Property 20: Page content is rendered from its data source**
    - **Validates: Requirements 7.1, 7.2, 7.4, 7.5**

  - [x] 7.4 Implement the process timeline component
    - Create `src/components/ProcessTimeline.astro` rendering stages as an ordered sequence sorted by ascending `step`, each showing step number, name, and description
    - _Requirements: 7.3_

  - [x]* 7.5 Write property test for process stage ordering
    - **Property 21: Process stages render in ascending step order**
    - **Validates: Requirements 7.3**

- [x] 8. Marketing and utility pages
  - [x] 8.1 Implement the Home page
    - Create `src/pages/index.astro` composing Hero (with the primary Contact CTA), FundingTypeGrid, StatsBand, and Testimonials under a single `<h1>`
    - Pass the `Organization` schema to BaseLayout alongside the default `FinancialService` block; supply a title of 60 characters or fewer and a description of 120-160 characters
    - _Requirements: 1.1, 2.8, 3.2, 7.1, 7.6, 10.1, 10.2_

  - [x] 8.2 Implement the Services and Process pages
    - Create `src/pages/services.astro` using ServiceList so each service renders as a titled section with description and qualifying criteria
    - Create `src/pages/process.astro` using ProcessTimeline
    - Supply compliant titles and descriptions for both
    - _Requirements: 1.1, 2.8, 7.2, 7.3, 7.6_

  - [x] 8.3 Implement the About page
    - Create `src/pages/about.astro` with business background, mission statement, and TeamGrid
    - _Requirements: 1.1, 2.8, 7.4, 7.6_

  - [x] 8.4 Implement the 404 and confirmation pages
    - Create `src/pages/404.astro` rendering BaseLayout, a single `<h1>`, and a descriptive link to `/`
    - Create `src/pages/thank-you.astro` confirming the inquiry was received, passing `noindex` and `showCta={false}`
    - _Requirements: 1.7, 6.6, 10.1, 10.6_

- [x] 9. Checkpoint - pages render and build
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 10. Inquiry form and Contact page
  - [ ] 10.1 Create the form field table and the Inquiry_Form component
    - Create `src/data/form-fields.ts` exporting `FUNDING_TYPES` (the five funding type value/label pairs), the `FormField` interface, and `FORM_FIELDS` (the six field rows with `name`, `id`, `label`, `control`, `type`, `required`, `autocomplete`). It lives in `src/data/`, not in the component, because an `.astro` module cannot be imported by a test file
    - Create `src/components/InquiryForm.astro` importing both constants and rendering the form by iterating `FORM_FIELDS` — the component declares no field data of its own
    - Set `action={SITE.formEndpoint}`, `method="POST"`, the hidden redirect field carrying `absoluteUrl('/thank-you/')`, matching `for`/`id` label pairs, `required` and `aria-required` from the table, `type="email"` on the email control, and `aria-describedby` hints
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

  - [ ]* 10.2 Write property test for the form field contract
    - **Property 18: The Inquiry_Form honours its field contract**
    - Import `FORM_FIELDS` and `FUNDING_TYPES` from `src/data/form-fields.ts` as the source of expectations and render `InquiryForm.astro` through the Astro Container API; do not restate the field list in the test
    - **Validates: Requirements 6.1, 6.2, 6.3, 6.4, 6.5**

  - [ ] 10.3 Implement contact details and the Contact page
    - Create `src/components/ContactDetails.astro` rendering `SITE.email`, `SITE.phone`, and `SITE.businessHours`
    - Create `src/pages/contact.astro` composing ContactDetails beside InquiryForm, passing `showCta={false}`
    - _Requirements: 1.1, 2.8, 6.8_

  - [ ]* 10.4 Write property test for Site_Config surfacing
    - **Property 16: Site_Config contact details reach the rendered page**
    - **Validates: Requirements 1.4, 6.8**

  - [ ]* 10.5 Write browser test for required-field validation
    - **Property 19: An empty required field blocks submission and identifies itself**
    - Playwright spec against the preview build, clearing one required control at a time and asserting the invalid control and its non-empty validation message
    - **Validates: Requirements 6.7**

- [ ] 11. Blog collection and routes
  - [ ] 11.1 Define the Blog_Collection schema
    - Create `src/content.config.ts` with the `glob()` loader over `src/content/blog` and the Zod schema: required `title` (max 60), `description` (120-160), `pubDate`, `author`; optional `updatedDate`, `heroImage` image reference, `tags` defaulting to `[]`, `draft` defaulting to `false`
    - _Requirements: 5.1, 5.2, 5.3, 2.8_

  - [ ]* 11.2 Write property test for the front matter schema
    - **Property 11: The blog front matter schema accepts valid entries, rejects invalid ones, and applies defaults**
    - Generate titles and descriptions on both sides of the bounds (title 1-60, description 120-160 inclusive) so the acceptance condition covers the Zod length limits, not just field presence and type
    - **Validates: Requirements 5.1, 5.2, 5.3, 2.8**

  - [ ] 11.3 Add seed blog posts
    - Create Markdown entries in `src/content/blog/` covering: a post with only required front matter, a post with `updatedDate` and `tags`, and one post with `draft: true`
    - Use multi-level Markdown headings starting at `##` so the rendered post keeps a single page `<h1>`
    - _Requirements: 5.4, 5.6_

  - [ ] 11.4 Implement the Blog_Index page
    - Create `src/components/PostCard.astro` and `src/pages/blog/index.astro` listing `publishedPosts` with title, description, and `pubDate` in a `<time datetime>` element, plus an explicit empty state
    - _Requirements: 1.2, 5.5_

  - [ ] 11.5 Implement the blog post layout and route
    - Create `src/layouts/BlogPostLayout.astro` emitting the `BlogPosting` and `BreadcrumbList` schemas, the single `<h1>`, the `pubDate` `<time datetime>`, and an update `<time datetime>` only when `updatedDate` is set
    - Create `src/pages/blog/[...slug].astro` building `getStaticPaths` from `blogRoutes` and rendering the Markdown body
    - _Requirements: 1.2, 3.3, 3.4, 5.4, 5.6, 5.7_

  - [ ]* 11.6 Write property test for the update time element
    - **Property 12: The update date renders as a machine-readable time element exactly when present**
    - **Validates: Requirements 5.7**

- [ ] 12. Crawlability artifacts and build-output invariants
  - [ ] 12.1 Implement the robots.txt endpoint
    - Create `src/pages/robots.txt.ts` as a prerendered `GET` API route returning `renderRobots(SITE.baseUrl)` with a `text/plain; charset=utf-8` content type
    - _Requirements: 4.3, 11.3_

  - [ ] 12.2 Build the output verification harness and crawlability assertions
    - Create `tests/build/helpers.ts` that runs the production build if `dist/` is absent, enumerates every emitted HTML file, and parses each with `linkedom`
    - Create `tests/build/crawlability.test.ts` asserting the sitemap lists every marketing page, the blog index, and every non-draft post as absolute URLs on the configured origin, excludes draft posts and `/thank-you/`, and that `dist/robots.txt` allows crawling and declares the absolute sitemap URL
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 9.1, 9.3, 11.5_

  - [ ]* 12.3 Write property test for document structure invariants
    - **Property 14: Every page satisfies the document structure invariants**
    - Quantify over every HTML file in the build output
    - **Validates: Requirements 1.3, 1.6, 1.7, 10.1, 10.3, 10.5**

  - [ ]* 12.4 Write property test for heading order
    - **Property 15: Heading levels never skip a level**
    - **Validates: Requirements 10.2**

  - [ ]* 12.5 Write property test for Contact page links
    - **Property 17: Every marketing page offers a route to the Contact page**
    - **Validates: Requirements 7.6, 10.6**

  - [ ]* 12.6 Write property test for image attributes
    - **Property 22: Every image carries dimensions, loading behavior, and alt text**
    - Assert over every `<img>` in the build output with no exemption list; this is sound because the header logo and all decorative marks are inline SVG (task 6.3), leaving `astro:assets` as the only source of `<img>`
    - **Validates: Requirements 9.4, 9.5, 10.4**

- [ ] 13. Browser and payload checks
  - [ ]* 13.1 Write browser tests for responsiveness, focus, and no-JS rendering
    - Playwright specs asserting a single-column layout at 375px and a multi-column layout at 1280px, a visible focus indicator on links, buttons, and form controls, and full content readability with JavaScript disabled
    - _Requirements: 8.3, 8.5, 9.2_

  - [ ]* 13.2 Write the client JavaScript payload budget check
    - Test over `dist/` asserting the compressed client JavaScript referenced by each marketing page totals 30 kilobytes or less
    - _Requirements: 9.6_

- [ ] 14. Final checkpoint - full build and suite
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP; core implementation tasks are never optional
- Every property test task names the design property it implements and the requirement clauses it validates
- Property tests over `src/lib` run without a build; component tests use the Astro Container API; build-output tests quantify over every emitted HTML file in `dist/`
- Tasks 6.2, 6.4, 7.3, 7.5, 10.2, 10.4, 11.2, and 11.6 all load `.astro` files or `astro:*` virtual modules, so they depend on the `getViteConfig`-based `vitest.config.ts` from task 1.1. The `src/lib` and `dist/` tests do not, but share the same config
- Playwright specs (10.5, 13.1) require the preview server and are the only tests that need a real browser; run them manually or in CI rather than in the default watch loop
- Checkpoints at tasks 5, 9, and 14 give three natural validation points: pure logic, rendered pages, and the full build

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2"] },
    { "id": 1, "tasks": ["1.3", "1.4", "2.1"] },
    { "id": 2, "tasks": ["2.2", "2.3", "4.1", "4.5", "7.1", "11.1"] },
    { "id": 3, "tasks": ["2.4", "2.5", "3.1", "4.2", "4.3", "4.4", "4.6", "6.1", "6.3", "11.2", "11.3"] },
    { "id": 4, "tasks": ["3.2", "3.3", "3.4", "4.7", "6.2", "6.4", "6.5", "7.2", "10.1", "12.1"] },
    { "id": 5, "tasks": ["7.3", "7.4", "8.1", "8.3", "8.4", "10.2", "10.3", "11.4", "11.5"] },
    { "id": 6, "tasks": ["7.5", "8.2", "10.4", "11.6"] },
    { "id": 7, "tasks": ["12.2"] },
    { "id": 8, "tasks": ["10.5", "12.3", "12.4", "12.5", "12.6", "13.1", "13.2"] }
  ]
}
```
