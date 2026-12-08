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

## Custom Domains

Both brand domains are attached as Worker Custom Domains in [`wrangler.jsonc`](wrangler.jsonc):

- `gohiltechempire.com` + `www.gohiltechempire.com`
- `gte.studio` + `www.gte.studio`

Custom Domains require an exact hostname match, so each `www` host is listed
separately. After `npm run build`, deploy with:

```bash
npx wrangler deploy
```

Cloudflare creates the proxied DNS records and certificates on deploy. Do not
add conflicting A/CNAME records by hand, and do not attach the same hostname to
both a Pages project and this Worker.

## Update Content

Edit the landing page at `public/index.html`, with styles in `public/index.css` and behavior in `public/index.js`.
Tracked follow-ups (including case studies) live in `docs/tasks.md`.
Pricing, privacy, and terms are plain HTML in `public/` and are edited directly.

Contact email: `gohil@gte.studio`
