# Requirements

Baseline: 2026-12-18. These describe intended behavior, not completed features.

**Stage:** Launch = migration baseline; Later = desired future capability; Proposal = suggested acceptance target requiring review. User intents are captured below; numerical budgets and implementation safeguards are recommendations. `@system.NNN` IDs are permanent within each system. Scenario IDs resolve in [scenarios.md](scenarios.md). Decisions live in [decisions.md](decisions.md).

## Reading and design

| ID | Stage | Requirement and acceptance criterion | Why |
| --- | --- | --- | --- |
| @design.001 | Launch | Provide an extremely minimalist personal homepage, article index, and article pages: readable typography, clear navigation, generous spacing, restrained decoration. Review representative mobile and desktop layouts. | S01 |
| @design.002 | Launch | Reading works on mobile and desktop, with keyboard navigation, visible focus, semantic headings, descriptive links, image alternatives, and no page-level horizontal overflow at 320 CSS px. Accessibility target: WCAG 2.2 AA. | S01 |
| @design.003 | Launch | Show a thin reading-progress line at the top of article pages. It follows the article body, reaches completion at its end, handles short articles, and respects reduced motion without obscuring content. | S01 |
| @design.004 | Launch | Centralize typography, colors, spacing, content widths, and focus styles in a small design system. Use the brain mark and self-hosted Mulish. Allow the identity to evolve without rewriting articles. | S01, S10 |
| @performance.001 | Launch | Deliver complete article text and navigation in static HTML, usable without JavaScript; interactive features progressively enhance it. | S02, S07 |
| @performance.002 | Proposal | Target LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1 at the mobile 75th percentile when field data exists. Initially use repeatable mobile lab checks on representative posts; distinguish lab proxies from field measurements. | S02 |
| @performance.003 | Proposal | Keep baseline first-party article JS ≤30 KB gzip, excluding explicitly activated interactive examples. Size images responsively, reserve media dimensions, and defer third-party embeds until requested where practical. Record benchmark conditions. | S02 |

## Content and URLs

| ID | Stage | Requirement and acceptance criterion | Why |
| --- | --- | --- | --- |
| @content.001 | Launch | Store articles as versioned Markdown or MDX with explicit stable slugs, title, description, publication date, tags, and publication state. Public source browsing is desirable; repository visibility remains undecided. | S03 |
| @content.002 | Launch | Render images, links, and attractive syntax-highlighted code blocks; wide code scrolls within its container. Verify converted Ghost content against originals. | S03, S08 |
| @content.003 | Later | Support reviewed HTML/SVG and interactive components plus YouTube embeds and Instagram links/optional embeds. Provide meaningful fallback links/text and load extra code only on relevant pages. Preserve existing embeds at migration if present. | S03, S02 |
| @content.004 | Launch | Keep drafts and private/member-only content out of public builds, feeds, sitemaps, search indexes, and machine-readable exports. A public Git repository must also exclude private drafts. | S05, S08 |
| @links.001 | Launch | Each article has a readable root-level URL, e.g. `/unknown-unknowns/`. Existing published paths take priority over cosmetic simplification; changed paths receive permanent redirects. | S04, S06 |
| @links.002 | Launch | `noz.to/` redirects to the main homepage; authored aliases such as `noz.to/corals` redirect directly to the canonical article. Validate uniqueness, target existence, no cycles, and a useful 404 for unknown aliases. | S04 |
| @links.003 | Launch | Choose one canonical hostname and consistent trailing-slash policy based on the existing inventory. Aliases use permanent HTTP redirects and never serve duplicate article pages. | S04, S06 |

## Newsletter and privacy

| ID | Stage | Requirement and acceptance criterion | Why |
| --- | --- | --- | --- |
| @email.001 | Launch | Visitors can subscribe through an accessible form with explicit success/error feedback and clear consent language. Confirm new addresses before activating them; preserve existing valid consent during migration. | S05, S09 |
| @email.002 | Launch | Deliver newsletters through a provider with authenticated sending, unsubscribe, bounce/complaint suppression, and exportable subscriber data. Verify these with controlled test addresses before live sending. | S09 |
| @email.003 | Later | Subscribers select and update multiple interests. Articles may target multiple interests; send when any chosen interest matches, at most once per article/campaign per subscriber. Exclude unsubscribed/suppressed addresses regardless of interests. | S05 |
| @email.004 | Later | Distinguish delivery interests from descriptive article tags. Initial candidate interests are personal and work/Wildflow; final taxonomy remains open. Define empty preferences, new interests, and legacy subscriber defaults before enabling routing. | S05 |
| @email.005 | Launch | Publishing, rebuilding, or editing a page must not automatically send mail. Use a deliberate campaign action; any future automation must prevent duplicate sends on retries. | S09 |
| @privacy.001 | Launch | Subscriber addresses, exports, consent data, tokens, and provider credentials must never enter public Git, generated assets, client bundles, logs, or machine-readable content. Keep exports in restricted storage outside the repository. | S05, S08 |
| @privacy.002 | Launch | Preference and unsubscribe operations apply only to the intended subscriber using provider-supported secure links or an established authenticated flow; never allow arbitrary changes using an email address alone. | S05 |
| @privacy.003 | Launch | Treat topic selection as email filtering, not access control: published personal posts remain public and discoverable. Restricted readership requires a separate explicit product decision before publishing that content. | S05 |

## Discovery and operations

| ID | Stage | Requirement and acceptance criterion | Why |
| --- | --- | --- | --- |
| @seo.001 | Launch | Preserve existing article URLs, publication dates, important metadata, image references/alternatives, internal links, and useful content. Map every inventoried old URL to a retained page, relevant permanent redirect, or reviewed removal. | S06 |
| @seo.002 | Launch | Generate per-page titles/descriptions, absolute canonicals, social metadata, appropriate Article/Person structured data, XML sitemap, robots.txt, and RSS. Validate against rendered public content; preserve existing RSS subscribers. | S06, S07 |
| @discovery.001 | Launch | Public pages and feeds can be fetched without login, JavaScript execution, or routine CAPTCHA. Review Cloudflare crawler policies, WAF challenges, and robots rules against this intent. | S07 |
| @discovery.002 | Launch | Generate clean public Markdown equivalents and an `llms.txt` index from the same article source; include title/date/canonical URL and text equivalents for interactive content. Exclude drafts, secrets, and subscriber data. | S07 |
| @hosting.001 | Launch | Prefer free static hosting with low maintenance. Record domain, email, build, storage, and runtime costs separately; confirm quotas and likely costs using actual list size and traffic before selecting paid services. | S10 |
| @hosting.002 | Launch | Keep content and static output portable; document local build, preview, publishing, and rollback. Public reading must not depend on a live newsletter API or database. | S02, S10 |
| @migration.001 | Launch | Export and verify Ghost content, media, settings, routes/redirects, and members/subscription status before cutover. Reconcile counts and inspect representative complex articles; retain restricted recoverable backups. | S08 |
| @migration.002 | Launch | Prepare a reviewable replacement and validation report before requesting production approval. Change production only after owner approval; delete Ghost only after successful verification and explicit deletion authorization. | S08 |
| @migration.003 | Launch | Verify service renewal and cancellation dates before migration. Plan with a buffer; a missed date must trigger an owner decision, not a rushed unverified migration. | S08, S10 |
| @docs.001 | Launch | Maintain requirement IDs, linked scenarios, decisions with `fork:` alternatives, and a friction log. Superseding a requirement preserves its rationale and history. | S11 |
