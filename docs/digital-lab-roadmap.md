# 4DON v2.0 — Personal Digital Lab

Status: proposed direction and development foundation. Not a production release.

## Product direction
4DON is a personal engineering and technology lab: Build. Explore. Understand.
- Projects: documented builds and their lessons.
- Lab: ideas, experiments, and evolving prototypes.
- Tools: interactive browser applications with a separate documentation entry.
- Journal: concise technical notes and lessons learned.

## Implementation sequence
1. Recover v1.9.x: preserve the existing public project pages, restore DE/EN coverage, verify the old release PR and synchronize divergent history on a review branch. Do not merge main without owner approval.
2. Extend the existing card model with an optional kind (project, experiment, tool, article). Reuse the current detail renderer and generator. Default old content to project.
3. Introduce Lab, Tools and Journal views only when real content exists. Keep the existing design, language toggle and navigation behavior.
4. Redesign the home page around featured content and current work, without replacing Massively.
5. Build the first browser-only tool with synthetic inputs; propose the first experiment and journal article for owner review.
6. Verify locale parity, navigation, keyboard/mobile layout, legacy URLs, generated cards and deployment preview. Request explicit production approval.

## Publishing boundaries
No new private or employer-related content, real operational datasets, credentials, or unpublished artifacts may be committed without approval. Public repository branches and previews are public. Keep direct access to private implementations out of the documentation.

## Current release blockers
- Old PR #13 targets main and reports non-mergeable; resolve divergent history before any release.
- Review the new English 4DON story against the German original before release.
- How-To and Deep Dive need actual content or explicitly defer publication of those sections.
- Check browser behavior for navigation, sticky TOC and language switching.
- Confirm Cloudflare preview and production release workflow.

## Hosting
Continue with GitHub and Cloudflare Pages. No database or backend is required for the initial release.

## Foundation quality pass
- Shared desktop/mobile language control geometry; keyboard focus and 44px mobile target.
- Locale changes commit only the latest successful dictionary response; page renderers ignore stale responses.
- Localized menu, icon-only close controls and document language.
- Stable mobile TOC mount, unique IDs and active chapter state; reduced-motion scrolling.
- Editorial polish on the main public page text and shared interface labels. Legal content remains unchanged.

### Repeatable checks
From the repository root:
- `node tools/generate-project-cards.mjs`
- `node tools/check-content.mjs`
- `node tools/check-i18n.mjs`
- Open `tools/responsive-smoke.html` on a same-origin local or branch preview and run the checks. The page is not linked in public navigation and is marked noindex. The test approximates CSS viewport sizes, not physical hardware or assistive technology.

Before production, review real iOS/Android and desktop Safari/Firefox, scroll and touch interactions, and check contact form delivery with owner approval. Do not send test messages without agreement.

## Digital Lab landing page — design iteration 1
- Replace the splash-screen layout on the home page with a compact brand header, bilingual editorial hero, selected public projects, and a personal introduction.
- Reuse the existing 4DON mark, purple artwork, portrait and Massively navigation. All new styling lives in `assets/css/home-lab.css` and is scoped to the home page.
- Selected project titles, descriptions, tags and detail links come from the generated public catalog; `home.json` only specifies the selection and bilingual editorial labels.
- Do not display project screenshots containing identifiable home locations or real infrastructure details on the home page. Existing public project imagery should be reviewed separately before the next release.
- Lab, Tools and Journal navigation will be introduced only when real content exists. No empty routes or simulated features.
- The smoke-test page now includes a focused home-page matrix, including DE/EN headline and project-link checks.

## Digital Lab catalog — design iteration 2
- Record the owner-approved A+B+C visual direction in `docs/design-system.md`.
- Introduce the opt-in shared design tokens and compact brand shell for home and catalog; leave other page layouts unchanged.
- Create a light, editorial catalog with a dark featured project, responsive images, clear search and tag filters, localized dates, explicit locale links and empty-state feedback.
- Use new privacy-safe AI-generated concept covers for RMV and Pi-hole, with visible captions on the cards and detail pages. Preserve the active legacy image URLs with safe replacement imagery.
- Verify filter state, shareable URLs, language changes and responsive behavior before further development.

## Future operations — mailbox and contact workflow
- Evaluate secure AI-assisted management of dedicated 4DON mailboxes, preserving existing domain addresses. Compare compatible mailbox connectors, forwarding (receive-only unless verified sending is configured), and managed mail hosting before any migration.
- Review contact-form delivery, reply-to, bilingual success/error states, spam protection, accessibility, privacy requirements and data retention. Keep the existing form service until a replacement is justified and tested end to end.
- Start with read-only mailbox review and draft replies; require owner approval for outgoing messages, deletion, forwarding, DNS/mail routing changes and any migration. Never commit mailbox credentials, personal mail, or secret configuration. No live changes or test messages until explicitly agreed.

## Project documentation — design iteration 3
- Use the existing shared project template and renderer, opt into the compact v2 brand shell, and preserve the desktop sticky TOC and mobile panel behavior.
- Present a dark technical metadata surface beside the cover, followed by restrained light article sections, chapter hierarchy and readable technical copy.
- Begin with 4DON Portfolio: preserve the eight existing Story chapters and their anchor IDs; recover the earlier How-To material and Deep Dive discussions for an owner-reviewed bilingual content pass rather than inventing project history. The current How-To and Deep Dive placeholder chapters remain until reviewed content is available.
- Verify both locales, sticky anchor offsets, the active chapter, mobile panels and all three existing project routes before further design work.
