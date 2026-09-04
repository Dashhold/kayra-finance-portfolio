# Requirements Document

## Introduction

Kayra Bridge Fund is a broker business that connects businesses with loans and funding, including seed funding, angel investment, and other financing arrangements. This feature delivers a professional, credibility-focused marketing website for that business, built with Astro as a fully static site.

The site presents services, funding types, the engagement process, credibility signals (stats, testimonials, team), a Markdown-driven insights blog, and a funding inquiry form that posts to a third-party form service. Search engine optimization is the highest-priority quality attribute: every page carries complete metadata, structured data, canonical URLs, semantic landmarks, and a machine-readable sitemap.

The site is a marketing and credibility presence only. It does not process applications, host client data, authenticate users, or expose server-side logic.

## Glossary

- **Kayra_Site**: The complete static website for Kayra Bridge Fund, produced by the Astro build and served as pre-rendered HTML, CSS, and assets.
- **Build_System**: The Astro static build pipeline, configured with `output: 'static'`, that transforms source files into the deployable `dist/` output.
- **Layout_Component**: The shared Astro layout that wraps every page and renders the document shell, header, navigation, main landmark, and footer.
- **SEO_Component**: The shared Astro component rendered inside the document head that emits title, meta description, canonical link, Open Graph tags, and Twitter card tags for a page.
- **Structured_Data_Block**: A `<script type="application/ld+json">` element emitting Schema.org JSON-LD for a page.
- **Site_Config**: A single TypeScript constants module exporting the site's canonical base URL, business name, contact details, default social share image path, and default meta description.
- **Marketing_Page**: Any of the five primary content pages: Home, Services, About, Process, Contact.
- **Blog_Collection**: The Astro Content Collection holding Markdown insight articles, governed by a Zod schema.
- **Blog_Post**: A single Markdown entry in the Blog_Collection, rendered at its own URL.
- **Blog_Index**: The page listing published Blog_Post entries.
- **Inquiry_Form**: The funding inquiry form on the Contact page that submits via HTTP POST to a third-party form service endpoint.
- **Form_Endpoint**: The external third-party form service URL that receives Inquiry_Form submissions, defined in Site_Config.
- **Theme_System**: The Tailwind CSS configuration and global stylesheet defining the blue and white/off-white color palette, typography scale, and spacing used across Kayra_Site.
- **Sitemap**: The XML sitemap file generated at build time listing the indexable URLs of Kayra_Site.
- **Robots_File**: The `robots.txt` file served from the site root.
- **Placeholder_Domain**: The value `https://kayrabridgefund.com`, used as the canonical base URL until the production domain is confirmed.

## Requirements

### Requirement 1: Site Structure and Navigation

**User Story:** As a business owner seeking funding, I want to reach every section of the site from any page, so that I can evaluate Kayra Bridge Fund without losing my place.

#### Acceptance Criteria

1. THE Kayra_Site SHALL publish five Marketing_Page routes at `/`, `/services/`, `/about/`, `/process/`, and `/contact/`.
2. THE Kayra_Site SHALL publish a Blog_Index route at `/blog/` and one route per Blog_Post at `/blog/<slug>/`.
3. THE Layout_Component SHALL render a header containing a link to every Marketing_Page and a link to the Blog_Index.
4. THE Layout_Component SHALL render a footer containing the business name, the contact email address and phone number from Site_Config, and a link to the Contact page.
5. WHEN a visitor is on a route, THE Layout_Component SHALL mark the navigation link matching that route with `aria-current="page"`.
6. THE Layout_Component SHALL render a single `<main>` element per page containing the page-specific content.
7. IF a visitor requests a route that does not exist, THEN THE Kayra_Site SHALL return a 404 page that renders the Layout_Component and a link to `/`.

### Requirement 2: Page-Level SEO Metadata

**User Story:** As the site owner, I want every page to carry complete and accurate metadata, so that search engines index the site correctly and shared links render rich previews.

#### Acceptance Criteria

1. THE SEO_Component SHALL accept a page title, a meta description, a canonical path, and an optional social share image path as inputs.
2. THE SEO_Component SHALL render a `<title>` element and a `<meta name="description">` element for every page.
3. THE SEO_Component SHALL render a `<link rel="canonical">` element whose value is the Site_Config base URL joined with the page's canonical path.
4. THE SEO_Component SHALL render `og:title`, `og:description`, `og:type`, `og:url`, `og:image`, and `og:site_name` meta tags for every page.
5. THE SEO_Component SHALL render `twitter:card`, `twitter:title`, `twitter:description`, and `twitter:image` meta tags for every page.
6. WHERE a page supplies no social share image path, THE SEO_Component SHALL use the default social share image path from Site_Config.
7. THE SEO_Component SHALL render `<meta charset="utf-8">`, `<meta name="viewport" content="width=device-width, initial-scale=1">`, and a `lang` attribute of `en` on the `<html>` element.
8. THE Kayra_Site SHALL assign each Marketing_Page, the Blog_Index, and each Blog_Post a title of 60 characters or fewer and a meta description between 120 and 160 characters.
9. IF a page renders without a supplied meta description, THEN THE SEO_Component SHALL render the default meta description from Site_Config.

### Requirement 3: Structured Data

**User Story:** As the site owner, I want machine-readable business and article data on the site, so that search engines can display enhanced results for Kayra Bridge Fund.

#### Acceptance Criteria

1. THE Layout_Component SHALL render a Structured_Data_Block of Schema.org type `FinancialService` on every Marketing_Page, containing the business name, description, URL, telephone, email, and `areaServed` values from Site_Config.
2. THE Kayra_Site SHALL render a Structured_Data_Block of Schema.org type `Organization` on the Home page, containing the business name, URL, and logo URL.
3. WHEN a Blog_Post page renders, THE Kayra_Site SHALL emit a Structured_Data_Block of Schema.org type `BlogPosting` containing the post headline, description, publication date, author name, and canonical URL.
4. THE Kayra_Site SHALL render a Structured_Data_Block of Schema.org type `BreadcrumbList` on each Blog_Post page describing the path from the Home page through the Blog_Index to the post.
5. THE Kayra_Site SHALL emit every Structured_Data_Block as valid JSON parseable by `JSON.parse`.

### Requirement 4: Crawlability Artifacts

**User Story:** As a search engine crawler, I want a sitemap and crawl directives, so that I can discover and index all public pages efficiently.

#### Acceptance Criteria

1. WHEN the Build_System completes a production build, THE Build_System SHALL generate a Sitemap in the build output listing every Marketing_Page URL, the Blog_Index URL, and every Blog_Post URL.
2. THE Build_System SHALL generate absolute URLs in the Sitemap using the Site_Config base URL.
3. THE Kayra_Site SHALL serve a Robots_File at `/robots.txt` that permits crawling of all published routes and declares the Sitemap location as an absolute URL.
4. THE Kayra_Site SHALL exclude draft Blog_Post entries from the Sitemap.

### Requirement 5: Blog Content Collection

**User Story:** As a content editor, I want to publish insight articles as Markdown files with validated front matter, so that new content appears on the site without touching component code.

#### Acceptance Criteria

1. THE Blog_Collection SHALL define a schema requiring a `title` string, a `description` string, a `pubDate` date, and an `author` string for every Blog_Post.
2. THE Blog_Collection SHALL define optional `updatedDate` date, `heroImage` image reference, `tags` string array, and `draft` boolean fields, with `draft` defaulting to `false`.
3. IF a Blog_Post front matter value fails schema validation, THEN THE Build_System SHALL fail the build and report the offending file path and field name.
4. WHEN the Build_System runs a production build, THE Build_System SHALL generate a route for each Blog_Post whose `draft` field is `false`.
5. THE Blog_Index SHALL list non-draft Blog_Post entries in descending `pubDate` order, showing each post's title, description, and publication date.
6. THE Kayra_Site SHALL render each Blog_Post body as HTML using semantic heading elements derived from the Markdown heading levels.
7. WHERE a Blog_Post defines an `updatedDate`, THE Kayra_Site SHALL render that date in a `<time>` element on the post page.

### Requirement 6: Funding Inquiry Form

**User Story:** As a business owner seeking funding, I want to submit an inquiry from the Contact page, so that Kayra Bridge Fund can respond to my financing needs.

#### Acceptance Criteria

1. THE Inquiry_Form SHALL collect a full name, a business name, an email address, a funding type selection, a requested funding amount, and a message.
2. THE Inquiry_Form SHALL offer funding type options for seed funding, angel investment, business loan, bridge financing, and other.
3. THE Inquiry_Form SHALL mark the full name, email address, funding type, and message fields as `required` and set the email field `type` to `email`.
4. THE Inquiry_Form SHALL submit by HTTP POST to the Form_Endpoint defined in Site_Config.
5. THE Inquiry_Form SHALL associate every input with a visible `<label>` element through matching `for` and `id` attributes.
6. WHEN a visitor submits the Inquiry_Form with all required fields populated, THE Inquiry_Form SHALL send the submission to the Form_Endpoint and direct the visitor to a confirmation view.
7. IF a required Inquiry_Form field is empty at submission time, THEN THE Inquiry_Form SHALL block submission and display a validation message identifying the incomplete field.
8. THE Contact page SHALL display the business email address, telephone number, and business hours from Site_Config alongside the Inquiry_Form.

### Requirement 7: Credibility Content

**User Story:** As a business owner evaluating a funding broker, I want to see services, funding types, process, results, and the people involved, so that I can judge whether Kayra Bridge Fund is credible.

#### Acceptance Criteria

1. THE Home page SHALL present a hero section with the value proposition, a primary call-to-action link to the Contact page, a summary of funding types, a statistics band, and a testimonials section.
2. THE Services page SHALL describe each funding service offered, with each service presented as a titled section containing a description and a list of qualifying criteria.
3. THE Process page SHALL present the engagement stages as an ordered sequence, with each stage showing a step number, a stage name, and a description of the activity in that stage.
4. THE About page SHALL present the business background, a mission statement, and a team section listing each team member's name and role.
5. THE Kayra_Site SHALL render statistics, testimonials, services, process stages, and team members from structured data files rather than from markup duplicated across pages.
6. THE Kayra_Site SHALL render a call-to-action link to the Contact page on every Marketing_Page.

### Requirement 8: Visual Theme

**User Story:** As a visitor, I want a clean, consistent, professional appearance across devices, so that the site reinforces the credibility of the business.

#### Acceptance Criteria

1. THE Theme_System SHALL define a named blue color scale and a white/off-white surface palette in the Tailwind configuration.
2. THE Kayra_Site SHALL apply colors from the Theme_System palette to text, backgrounds, borders, and interactive elements across all pages.
3. THE Kayra_Site SHALL render a readable single-column layout at a viewport width of 375 pixels and a multi-column layout at a viewport width of 1280 pixels.
4. THE Theme_System SHALL provide body text at a minimum computed font size of 16 pixels.
5. THE Kayra_Site SHALL render a visible focus indicator on every link, button, and form control when that element receives keyboard focus.
6. THE Kayra_Site SHALL meet a contrast ratio of at least 4.5 to 1 between body text color and its background color.

### Requirement 9: Static Output and Performance

**User Story:** As the site owner, I want the site to build to plain static files with minimal JavaScript, so that hosting stays simple and pages load fast.

#### Acceptance Criteria

1. THE Build_System SHALL run with `output: 'static'` and produce a deployable directory of HTML, CSS, and asset files.
2. THE Kayra_Site SHALL render all page content from pre-rendered HTML, so that content is readable with client-side JavaScript disabled.
3. THE Build_System SHALL complete a production build with zero build errors.
4. THE Kayra_Site SHALL serve raster images through Astro's image optimization, emitting `width`, `height`, and `loading` attributes on each optimized image element.
5. THE Kayra_Site SHALL declare `loading="lazy"` on images positioned below the initial viewport.
6. THE Build_System SHALL produce a total client-side JavaScript payload of 30 kilobytes or less per Marketing_Page after compression.

### Requirement 10: Semantic Markup and Accessibility

**User Story:** As a visitor using assistive technology, I want a well-structured document, so that I can navigate the site by landmarks and headings.

#### Acceptance Criteria

1. THE Kayra_Site SHALL render exactly one `<h1>` element per page.
2. THE Kayra_Site SHALL order heading levels on each page so that each heading is at most one level deeper than the preceding heading.
3. THE Layout_Component SHALL render `<header>`, `<nav>`, `<main>`, and `<footer>` landmark elements on every page.
4. THE Kayra_Site SHALL provide a descriptive `alt` attribute on every content image and an empty `alt` attribute on every decorative image.
5. THE Layout_Component SHALL render a skip link as the first focusable element that moves focus to the `<main>` element.
6. THE Kayra_Site SHALL provide descriptive link text that identifies each link's destination without relying on surrounding sentence context.

### Requirement 11: Single-Source Site Configuration

**User Story:** As the site owner, I want the domain and business details defined in one place, so that I can swap the placeholder domain for the production domain with a single edit.

#### Acceptance Criteria

1. THE Site_Config SHALL export the canonical base URL, business name, contact email address, telephone number, business hours, default meta description, default social share image path, logo path, and Form_Endpoint as named constants.
2. THE Build_System SHALL read the canonical base URL from the same value exported by Site_Config for its `site` option.
3. THE Kayra_Site SHALL derive every absolute URL in canonical links, Open Graph tags, Structured_Data_Block content, the Sitemap, and the Robots_File from the Site_Config canonical base URL.
4. THE Site_Config SHALL set the canonical base URL to the Placeholder_Domain and mark that value with a comment identifying it as a placeholder pending the production domain.
5. WHEN the Site_Config canonical base URL value changes, THE Build_System SHALL emit the updated absolute URLs across all generated pages, the Sitemap, and the Robots_File on the next build.
