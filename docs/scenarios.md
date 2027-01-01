# Scenarios

These explain why the [requirements](requirements.md) exist. Positive and negative cases both matter. IDs remain stable when wording changes.

| ID | Situation and desired outcome | Requirements |
| --- | --- | --- |
| S01 | A visitor reads a long post on a phone, desktop, or keyboard alone. The page is calm and comfortable; a subtle top line indicates reading progress. Branding can evolve without disrupting reading. | @design.001, @design.002, @design.003, @design.004 |
| S02 | A reader opens an article over a slow connection. Text arrives immediately; a video player, newsletter outage, or interactive demo does not delay or prevent reading. | @performance.001, @performance.002, @performance.003, @content.003, @hosting.002 |
| S03 | The author writes in Git using Markdown, shares code and photos, and later adds a coral-reef diagram, SVG, YouTube video, or interactive explanation without changing publishing platforms. | @content.001, @content.002, @content.003 |
| S04 | The author sends `noz.to/corals` in a message. It opens the intended article, even after a later title change. Visiting `noz.to` opens the main site; old shared links remain useful. | @links.001, @links.002, @links.003 |
| S05 | A Wildflow reader wants reef-mapping updates but no gym or angel-investing newsletters. Another reader wants personal writing. A founder-struggles article targets both groups, yet each person receives one email. Preferences can change, unsubscribing wins, and the subscriber list never becomes public. These preferences do not hide published posts from colleagues or search engines. | @email.001, @email.003, @email.004, @privacy.001, @privacy.002, @privacy.003, @content.004 |
| S06 | A stranger discovers an existing article through search and emails the author, as already happens with Ghost. Moving hosting should preserve the URL and discovery signals rather than breaking the search result or old RSS subscription. Rankings cannot be guaranteed. | @links.001, @links.003, @seo.001, @seo.002 |
| S07 | A search crawler or AI assistant fetches a post without running JavaScript. It gets readable content rather than a CAPTCHA. Optional Markdown helps extraction, but does not guarantee indexing, training inclusion, citations, or recommendations. | @performance.001, @seo.002, @discovery.001, @discovery.002 |
| S08 | Ghost renewal approaches. The owner reviews the replacement before approving cutover. A failed migration can be rolled back; images, drafts, members, and suppression data survive. Neither urgency nor an agent's assumption authorizes account deletion. | @migration.001, @migration.002, @migration.003, @content.002, @content.004, @privacy.001 |
| S09 | A visitor subscribes, receives the intended newsletter, and later unsubscribes. The move must not reactivate suppressed contacts. A typo fix or deployment retry must not email everyone again. | @email.001, @email.002, @email.005 |
| S10 | The owner wants to reduce recurring hosting costs, avoid slow pages, and reuse familiar Cloudflare infrastructure where sensible. Free hosting must not conceal expensive email or ongoing custom-system maintenance. | @hosting.001, @hosting.002, @migration.003, @design.004 |
| S11 | A future agent proposes removing an inconvenient requirement. It can trace the reason, see considered alternatives, and record actual friction rather than silently eroding the project intent. | @docs.001 |

## Example interest routing (future acceptance cases)

Proposed rule: an active, consented subscriber receives a campaign if their interests intersect its target interests. Deduplicate the union of recipients before sending.

| Subscriber interests | Article target interests | Expected |
| --- | --- | --- |
| Work | Personal | No email |
| Personal | Personal | One email |
| Work | Personal, Work | One email |
| Personal, Work | Personal, Work | One email |
| Any; globally unsubscribed or suppressed | Any | No email |
| None / legacy unknown | Any | Pending explicit policy; never silently enroll in all interests |

Personal/work are audience interests; `corals`, `gym`, and `angel-investing` could be descriptive tags. The final vocabulary and whether to offer an explicit “everything” option remain undecided. Existing Ghost newsletter consent must be reviewed before translating legacy preferences.
