# Gohil Tech Empire — Official Website

Website for gohiltechempire.com. Primary landing is the gte.studio static page; Astro still builds supporting routes (e.g. styleguide) into `dist/`.

```bash
npm install
npm run dev      # local dev server
npm run build    # static output into dist/
npm run preview  # serve the built output
```

## Layout

- `public/index.html` — **primary landing page** (gte.studio)
- `public/index.css`, `public/index.js` — landing styles and behavior
- `public/` — also pricing, privacy, terms, images
- `docs/tasks.md` — open site tasks (case studies, etc.)
- `src/pages` — optional Astro routes (styleguide); legacy homepage archived under `reference/`
- `reference` — previous hand-written site + old Astro homepage, kept for content reference. Not built, not served.

## Deploy to Cloudflare Pages

The site is hosted on Cloudflare Pages with the Git integration. Every push to `main`
publishes a new deployment; pushes to other branches get a preview URL.

To create or recreate the project:

1. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git
2. Select the `gohiltechempire` repository
3. Build settings:
   - Framework preset: **Astro**
   - Build command: **npm run build**
   - Build output directory: **dist**
   - Production branch: **main**
4. Save and Deploy

## Custom Domain (gohiltechempire.com)

The domain is on Cloudflare DNS, so Pages manages the records itself.

1. Pages project → Custom domains → Set up a domain
2. Add `gohiltechempire.com`, then add `www.gohiltechempire.com`
3. Cloudflare creates the proxied DNS records and provisions the certificate

Do not add A records by hand. Pages owns these records.

## Update Content

Edit the landing page at `public/index.html`, with styles in `public/index.css` and behavior in `public/index.js`.
Tracked follow-ups (including case studies) live in `docs/tasks.md`.
Pricing, privacy, and terms are plain HTML in `public/` and are edited directly.

Contact email: `gohil@gohiltechempire.com`
