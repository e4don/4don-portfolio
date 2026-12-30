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
