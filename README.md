# Gohil Tech Empire — Official Website

Static website for gohiltechempire.com — built with plain HTML, CSS, and JavaScript.
No build step required. Open index.html in any browser.

## Deploy to Cloudflare Pages

The site is hosted on Cloudflare Pages with the Git integration. Every push to `main`
publishes a new deployment; pushes to other branches get a preview URL.

To create or recreate the project:

1. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git
2. Select the `gohiltechempire` repository
3. Build settings:
   - Framework preset: **None**
   - Build command: **leave empty**
   - Build output directory: **/**
   - Production branch: **main**
4. Save and Deploy

There is no build step. Pages serves the repository root as static files.

## Custom Domain (gohiltechempire.com)

The domain is on Cloudflare DNS, so Pages manages the records itself.

1. Pages project → Custom domains → Set up a domain
2. Add `gohiltechempire.com`, then add `www.gohiltechempire.com`
3. Cloudflare creates the proxied DNS records and provisions the certificate

Do not add A records by hand. Pages owns these records.

## Local Preview

```bash
# No server needed — just open the file:
open index.html
# Or on Windows:
start index.html
```

## Update Content

All content is in `index.html`. Edit the text directly.
Contact email: `gohil@gohiltechempire.com`
