# Site tasks

Tracked work for gohiltechempire.com / gte.studio.

## Done

- [x] Promote `public/index2.html` (gte.studio landing) to the primary homepage at `/`
  - Source of truth: `public/index.html` (synced from the index2 design)
  - Legacy Astro homepage moved to `reference/astro-index.astro.bak` so it no longer overwrites `/` on build
  - `/index2.html` redirects to `/`

## In progress / next

### Case studies page

Build a proper business case-study page and surface all four owned products on the primary landing page.

- [ ] Confirm page URL (`/case-studies.html` vs `/work.html` vs other)
- [ ] Confirm tone: product portfolio (“software we own and run”) vs client-style case studies
- [ ] Confirm landing wiring: new **Work / Case Studies** nav item + preview section on homepage, or footer link only
- [ ] Create case-study page shell matching gte.studio design system (`public/v2/`)
- [ ] Add all four projects as case studies:
  - [ ] AI Productivity ROI Dashboard — B2B SaaS · AI
  - [ ] Event Ticketing SaaS — white-label ticketing, QR check-in
  - [ ] dailydopamine — consumer wellness micro-content app
  - [ ] coWORX — PropTech workspace ops for Mumbai coworking
- [ ] Wire case studies into primary landing (`public/index.html`): nav + section/preview + footer
- [ ] Sync any shared copy back to `public/index2.html` only if we keep it as a mirror (prefer single source: `public/index.html`)

### Info still needed (per product)

Ask Nikhil / fill before drafting final case-study copy. Short bullets OK; “skip” if unknown or off-limits.

For each of: **AI Productivity ROI Dashboard**, **Event Ticketing SaaS**, **dailydopamine**, **coWORX**:

1. Role — owned product, client project, or white-label for a partner?
2. One-line problem — what pain did it solve?
3. Who it’s for — buyer / user
4. What you built — 3–6 concrete features or modules
5. Stack (optional) — mobile/web, key AI/infra
6. Results — publishable metrics, or “qualitative only”
7. Timeline — launch window / build length
8. Live URL — or “no public link”
9. Screenshot / logo — path under `public/images/` or “none yet”
10. Off-limits — names, revenue, tech not to publish

### Also for the case-study page overall

- Preferred URL
- Tone (portfolio vs client case study)
- Homepage placement (nav + preview vs footer only)

## Notes

- Old company site content lives in `reference/index.html` (not served).
- Design assets for the gte.studio landing: `public/v2/index2.css`, `public/v2/index2.js`.
- Contact: `gohil@gohiltechempire.com`
