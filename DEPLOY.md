# Deploying

## Live now: GitHub Pages

**https://jiviteshkumar.github.io/slabb/**

Pushed to `main` deploys itself. `.github/workflows/deploy.yml` builds the site
with `SITE_URL=https://jiviteshkumar.github.io` and `BASE_PATH=/slabb`, then
publishes it. Pages is set to the **GitHub Actions** source, so there is no
`gh-pages` branch to maintain.

Two things behave differently on Pages than they will on slabb.in:

- **The enquiry form has no backend.** Netlify Forms does not exist here, so
  Send opens the visitor's email client with the brief already written, and the
  page says so. "Copy it instead" works everywhere.
- **Everything lives under `/slabb`.** `path()` in `src/data/site.ts` prefixes
  internal links; `robots.txt` and `site.webmanifest` are generated so their
  URLs follow the base too.

To move to slabb.in later, build with `SITE_URL=https://slabb.in` and
`BASE_PATH=/` — no code changes.

---

## Later: slabb.in on Netlify

These steps need accounts and DNS access I don't have.

## 1. Create the Netlify site

1. Netlify → **Add new site** → **Import an existing project** → GitHub → pick the repo.
2. Build command and publish directory are read from `netlify.toml`, so the
   defaults should already say `npm run build` and `dist`. Don't override them.
3. Deploy. The first build takes about a minute and lands on a
   `random-name.netlify.app` address.

**Check that address before touching DNS.** Click through all five pages, open a
project, use a filter, submit the form once.

## 2. Turn on the form

The enquiry form is wired for Netlify Forms. Nothing to configure in the code — but
after the first deploy:

1. Netlify → **Forms**. A form called **brief** should be listed. If it isn't, the
   build didn't pick it up; redeploy and check again before debugging anything else.
2. **Forms → Settings → Form notifications → Add notification → Email notification.**
   Send to `connect@slabb.in`.
3. Submit a test enquiry from the live site and confirm it arrives.

A honeypot field named `company-website` is already in place, so you shouldn't need
Netlify's captcha. Successful submissions land on `/thanks`.

## 3. Point the domain

1. Netlify → **Domain management** → **Add a domain** → `slabb.in`.
2. Netlify will show you either nameservers or an A/CNAME record. Apply it wherever
   `slabb.in` is registered.
3. Wait for propagation, then let Netlify issue the certificate (automatic).
4. Set `www.slabb.in` to redirect to the apex, or the reverse — either is fine, just
   pick one. The canonical tags in the pages assume **no `www` and no trailing
   slash**, so match that.

## 4. Optional: analytics

Off until you set it. Netlify → **Site configuration → Environment variables**:

```
PUBLIC_PLAUSIBLE_DOMAIN = slabb.in
PUBLIC_FORMS            = netlify
SITE_URL                = https://slabb.in
BASE_PATH               = /
```

`PUBLIC_FORMS=netlify` is what switches the contact form from the email
fallback to a real submission. Without it the form will not post, wherever it
is hosted.

Then redeploy. Without that variable no tracking script is emitted at all, which is
why the site needs no cookie banner today.

## 5. Before you tell anyone about it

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
- [ ] Google Search Console → add `slabb.in` → submit `https://slabb.in/sitemap-index.xml`.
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
