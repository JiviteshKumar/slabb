# Deploying

## Live: slabb.in on Netlify

**https://slabb.in** (also https://slabb-y4zp.netlify.app)

Every push to `main` builds and publishes on Netlify. Everything the build
needs is in `netlify.toml`, so the dashboard holds no settings of its own:

- `SITE_URL=https://slabb.in`, `BASE_PATH=/`, `PUBLIC_FORMS=netlify`
- security headers (CSP, HSTS, frame and referrer policy) and cache rules
- Node 22

Pages are emitted as `about.html` rather than `about/index.html`, so Netlify
serves `/about` directly, matching the canonical tags and sitemap. With the
other format every internal link took a 301 to `/about/`.

### DNS (at GoDaddy, in the domain owner's account)

| Type  | Name | Value                     |
|-------|------|---------------------------|
| A     | @    | 75.2.60.5                 |
| CNAME | www  | slabb-y4zp.netlify.app    |
| TXT   | @    | google-site-verification=3kpWNT92… |

GoDaddy can't do ALIAS at the apex, hence the A record. `www` redirects to the
apex. The MX, `email` and `_domainkey` records belong to the domain's GoDaddy
Professional Email (connect@slabb.in): leave them alone. The
`google-site-verification` TXT record keeps Google Search Console verified;
deleting it drops access to the property.

HTTPS is a free Let's Encrypt certificate that Netlify renews itself.

### The brief form

Netlify Forms, with form detection turned on under **Forms**. Submissions are
spam-filtered (honeypot field `company-website`) and emailed to
connect@slabb.in, set under **Forms → Form notifications**. Successful sends
land on `/thanks`.

### Search

Google Search Console has `slabb.in` as a Domain property (verified
2026-12-12), with `https://slabb.in/sitemap-index.xml` submitted and indexing
requested for `/`, `/work`, `/what-we-do`, `/about` and `/contact`. The
IndexNow key file at the site root tells Bing and Yandex about new pages.

### GitHub Pages

Unpublished on 2026-12-12, so the old copy at jiviteshkumar.github.io/slabb no
longer competes with slabb.in in search. `.github/workflows/deploy.yml` is
kept but runs only by hand; to bring Pages back, set Settings → Pages →
Source to "GitHub Actions" first, then run it.

### Security

- The policy in `netlify.toml` refuses everything it does not name. Scripts are the site's own files plus
  one inline script, allowed by its hash. `astro.config.mjs` stops the build if they stop matching and
  prints the hash to use. Never add `'unsafe-inline'` to `script-src`.
- No other website may frame the site, and forms can only be sent to the site itself (and Netlify, for
  the badge).
- **"Powered by Netlify" badge.** Part of the free plan, so the policy lets it through: the second hash in
  `script-src`, `https://app.netlify.com` in `form-action`, and the `default` trusted-types policy in
  `Base.astro`, which allows frame contents only. If Netlify changes the badge its hash changes too: the
  badge still shows, but clicking it does nothing until the hash is updated (the browser console prints it).
- The Pages workflow uses actions fixed to exact versions. Run `npm audit` before a release.
- To switch Plausible on, also add `https://plausible.io` to `script-src` and `connect-src`.

### Analytics

Off. To turn on Plausible, add `PUBLIC_PLAUSIBLE_DOMAIN = "slabb.in"` to the
`[build.environment]` block in `netlify.toml`. Without it no tracking script
is emitted, which is why the site needs no cookie banner.

## Before you tell anyone about it

- [ ] Open the site in **Firefox and Safari**, including on a real phone. I've only
      been able to check Chromium. Three CSS features are load-bearing —
      `color-mix()`, multi-column galleries and `text-wrap: balance` — all Baseline,
      but worth ten minutes of your own eyes.
- [ ] Run Lighthouse against the **live Netlify URL**, not a local server. My local
      numbers are unreliable for Total Blocking Time (see the note in README.md) and
      the local server sends no compression, so the real figures should be better.
- [ ] Submit the form once from a phone.
- [ ] Share a project page link into WhatsApp and Instagram DM and check the
      preview card renders.
- [x] Google Search Console → add `slabb.in` → submit `https://slabb.in/sitemap-index.xml`.
- [ ] Read the five full case studies once more. I drafted them from the brand deck;
      they're accurate but they're my words, not yours.
- [ ] Confirm the four beliefs on the About page. They're assembled from lines in
      the deck rather than invented, but nobody has signed them off.

## Still outstanding

- No vector logo. The wordmark was extracted from a raster image inside the sitemap
  PDF and goes soft above about 300px.
- Three projects are held back (`draft: true`): MotoGP/graphics, Mercedes · Audi and
  Pets × Commune. Their only assets are third-party Instagram screenshots.
- Photography is all 800px from the Canva deck. Originals would lift the whole site.
- No real numbers anywhere — footfall, reach, covers. One figure per project would
  put the work ahead of every competitor's portfolio page.
