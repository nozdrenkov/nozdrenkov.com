# noz.to redirect site

Deployment preparation only; DNS and hosting have not been changed.

For Cloudflare Pages, use a separate project with this directory as its output and no build command. Attach noz.to only after approval. Do not attach the main www domain to this project and do not deploy this wildcard redirect with the main site: that would create a redirect loop.

The rule sends noz.to/unknown-unknowns to https://www.nozdrenkov.com/unknown-unknowns and the root to https://www.nozdrenkov.com/. The main host handles its canonical trailing slash. Existing article slugs are preserved. Future custom aliases such as /corals can be listed before the wildcard rule.

A Cloudflare zone-level redirect rule is an equivalent alternative; configure that instead of a second Pages project if preferred. Cloudflare Pages _redirects does not support matching source domains, which is why this rule is kept separate.

Before launch test the root, every published slug, an unknown path, query strings and fragments; verify 301 status, final canonical URL, and no loops. Share buttons intentionally construct the clean short URL independently of the current address bar, so theme parameters and section fragments are never copied.
