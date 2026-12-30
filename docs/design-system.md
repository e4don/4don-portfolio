# 4DON Design System — v2.0 foundation

Status: design direction approved by the owner; implementation remains in review on the feature branch.

## Design DNA

Technical precision, minimalistic design, personal curiosity.

The owner chose a combination of the three exploratory directions:
- **A — 4DON Signature:** retain the brand's existing purple gradient, atmosphere, logo and identity.
- **B — 4DON Pure:** use calm light surfaces, meaningful whitespace, precise typography, restrained components and readable documentation.
- **C — 4DON Engineering:** use dark graphite surfaces, controlled violet light and clear information hierarchy for technical interfaces and interactive tools.

Product design references inform principles rather than reproducing proprietary interfaces. The owner's private photographs are inspiration only and must never be copied into the public repository or published.

## Apply the visual directions by context

| Surface | Direction | Purpose |
| --- | --- | --- |
| Home | A + B, with a dark editorial hero | Establish the identity and lead to real projects |
| Project catalog | A + B, with a dark featured card | Explore the documented projects and find relevant content |
| Project documentation | B | Readable technical writing, accessible anchors and TOC |
| Lab | A + C | Experiments and prototypes |
| Tools | C | Functional engineering instruments and dashboards |
| Journal | B | Calm, editorial reading experience |

Do not create empty routes or simulated features for future categories. Introduce navigation when real content exists.

## Initial implemented color tokens

Keep the existing purple (`#7c3aed`) as the brand accent. These supporting tokens are used in `assets/css/design-system.css` on opt-in v2 pages:

| Token | Value | Role |
| --- | --- | --- |
| `--lab-purple` | `#7c3aed` | Primary accent |
| `--lab-purple-ink` | `#6427c4` | Accessible accent for text on light surfaces |
| `--lab-lavender` | `#c5a5ff` | Accent on dark surfaces |
| `--lab-dark` | `#17141f` | Dark editorial surface |
| `--lab-graphite` | `#27203a` | Dark secondary surface |
| `--lab-ink` | `#212931` | Main text |
| `--lab-muted` | `#58606b` | Secondary text |
| `--lab-paper` | `#ffffff` | Main reading surface |
| `--lab-surface` | `#faf9fc` | Quiet secondary surface |
| `--lab-line` | `#e5e0eb` | Subtle borders |
| `--lab-tint` | `#f5f2fa` | Tinted section background |

Keep the original Massively background and gradient. Electric violet/magenta is reserved for occasional future visual accents, not a second primary brand color. Review contrast before introducing new colors.

## Components and layout

- Preserve the existing Massively shell, language switch, nav breakpoint (980px), responsive panels and sticky behavior.
- Opt in to shared design tokens and compact brand header with `body.design-v2`; avoid applying unreviewed overrides to legacy pages.
- Use grid layouts with `minmax(0, 1fr)`, responsive spacing, readable line lengths, concise headings and semantic landmarks.
- Use Source Sans Pro for headings, controls and labels; retain the existing reading typography for editorial content.
- Prefer subtle borders, small consistent radii and restrained motion. Avoid ornamental status badges unless they communicate real state.
- Maintain at least 44px touch targets for principal controls, visible keyboard focus, reduced-motion support and mirrored German/English functionality.
- Reuse the JSON project catalog. Never duplicate project content in a second database.

## Photography and privacy

- Use realistic, premium technology photography with black/graphite hardware, off-white materials, controlled violet light and natural texture.
- Use the existing public 4DON identity and artwork, and clearly identify generated artwork as illustrations where it represents a project concept rather than the actual device.
- Never expose private addresses, actual travel data, internal IPs, operational metrics or employer material in screenshots or image prompts.
- The RMV and Pi-hole display assets in the development branch use new illustrative covers and optimized WebP; the original active PNG paths are also replaced with safe illustrations. This does not remove any earlier public Git revisions or change production. Review the historical exposure separately with the owner.
- No private inspiration photographs have been added to the repository.

## Verification

Run the catalog generator and content/i18n checks, then use the responsive browser smoke page for the affected templates. Test both languages, filters, URL restoration, project links and keyboard navigation. Review real mobile devices and non-Chrome browsers before release.
