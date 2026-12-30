# 4DON — Development and Publishing Guidelines

## Production protection
- Erik is the project owner. Only release the exact reviewed version to `main` after his explicit approval.
- Never push directly to `main`. Use a pull request from `dev` and respect GitHub rulesets.
- Do not force-push, delete branches, rewrite history, or change repository/deployment settings without separate approval.
- Start new work from a verified development commit in a feature or fix branch. Review changes and tests before integrating into `dev`.
- Treat Cloudflare previews and all branches in this public repository as publicly accessible. A preview is not a production release.

## Content and privacy
- Agree with Erik on new content and tools before production publication.
- Do not commit credentials, private data, employer information, non-public code, internal specifications or personal infrastructure details.
- `visibility: "private"` and underscore-prefixed files only affect listing generation, not access control.
- Preserve existing public URLs where feasible. Keep DE and EN content aligned, including section/chapter IDs.
- Distinguish public documentation from private implementations; omit repository/demo URLs unless explicitly public.

## Engineering
- Preserve the existing Massively layout, 4DON branding, static HTML/CSS/JavaScript, and Cloudflare Pages workflow.
- Use the existing JSON content model and shared detail renderer. Avoid unnecessary rewrites or framework migrations.
- Keep source comments, commit messages, and technical documentation in English.
- Keep interactive applications independent of content-rendering code under `apps/`; use browser-only implementations where possible.
- Keep generated listings in sync: run `node tools/generate-project-cards.mjs` from the repository root; then run `node tools/check-content.mjs`.
- Test both languages, mobile and desktop, deep links, search, tags, back navigation and affected routes. Report untested behavior explicitly.
- Review the diff, update the version documentation, and report the commit/PR plus remaining risks before requesting release approval.
