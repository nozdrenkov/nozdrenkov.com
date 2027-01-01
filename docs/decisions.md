# Decisions

Keep IDs stable. Record the reason for each choice and use `fork:` for alternatives.

| ID | Choice and rationale | Alternatives |
| --- | --- | --- |
| D001 | Build static pages with Astro so reading works independently of email delivery. | fork: hosted CMS |
| D002 | Use Cloudflare Pages for previews. The build includes cache headers and legacy redirects. | fork: GitHub Pages, Vercel |
| D003 | Use a custom layout with the original brain mark and a chronological index. | fork: third-party theme |
| D004 | Defer the newsletter provider decision until topic preferences, unsubscribe handling and portability are verified. | fork: managed campaigns, custom delivery |
| D005 | Review the preview before production cutover. Keep a rollback path and require separate approval for Ghost deletion. | fork: immediate cutover |
| D006 | Keep www as the canonical host and preserve Ghost slugs to protect existing links. | fork: apex canonical |
| D007 | Link stable requirement IDs to scenarios so future changes retain their rationale. | fork: unstructured notes |
| D008 | Self-host Mulish and use a text-first layout with optional media. Social images stay out of the article header. | fork: system fonts, large cover images |
| D009 | Publish static HTML, structured data, feeds, sitemap and machine-readable text. Defer external embeds until activation. | fork: eager embeds |
| D010 | Use a collapsible contents list, instant navigation and locally saved theme and contents preferences. | fork: fixed sidebar |
| D011 | Share short links through noz.to while search results use the canonical article URL. | fork: share canonical links directly |
| D012 | Serve Markdown at the article slug with a .md extension. | fork: separate Markdown directory |
| D013 | Link to Privacy and the public source repository in the footer. Load Cloudflare Web Analytics manually after page load on www only, respecting the local opt-out before any request. Set PUBLIC_CF_BEACON in the production build environment. | fork: automatic injection, which bypasses the local preference |
