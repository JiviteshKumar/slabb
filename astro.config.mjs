import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Local builds and Netlify serve slabb.in at the root. The Pages workflow
// sets its own values:
//   GitHub Pages  SITE_URL=https://jiviteshkumar.github.io  BASE_PATH=/slabb
//   slabb.in      SITE_URL=https://slabb.in                 BASE_PATH=/
const SITE = process.env.SITE_URL || 'https://slabb.in';
const BASE = process.env.BASE_PATH || '/';

/**
 * The Content-Security-Policy lets a browser run the site's own script files and
 * one inline script, named by its hash. Anything else written into a page is
 * refused. This stops a build whose inline scripts are not the ones the policy
 * names, so a change can never go live with its scripts blocked, and nobody is
 * tempted to put 'unsafe-inline' back.
 */
const inlineScripts = {
  name: 'inline-scripts-match-policy',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const out = fileURLToPath(dir);
      const policy = readFileSync(new URL('./netlify.toml', import.meta.url), 'utf8');
      for (const file of readdirSync(out, { recursive: true }).filter((f) => f.endsWith('.html'))) {
        const html = readFileSync(join(out, file), 'utf8');
        if (/<[^>]+\son[a-z]+\s*=\s*["']/i.test(html.replace(/<script[\s\S]*?<\/script>/g, ''))) throw new Error(`${file}: inline event handler. The Content-Security-Policy blocks these.`);
        for (const [, attrs, code] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
          if (/\ssrc=|application\/ld\+json/.test(attrs)) continue;
          const hash = `'sha256-${createHash('sha256').update(code).digest('base64')}'`;
          if (!policy.includes(hash)) throw new Error(`${file}: an inline script is not in the Content-Security-Policy. If it is yours, put ${hash} in script-src in netlify.toml.\n${code.slice(0, 120)}`);
        }
      }
    },
  },
};

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'ignore',
  // /thanks is noindex, so it stays out of the sitemap too.
  integrations: [sitemap({ filter: (page) => !/\/thanks\/?$/.test(page) }), inlineScripts],
  // Scripts are always files, never written into the page: see above.
  vite: { build: { assetsInlineLimit: (file) => (/\.(m?[jt]s|astro)(\?|$)|astro_type_script|script_index/.test(file) ? false : undefined) } },
  // 'file' emits about.html, which Netlify serves at /about with no redirect,
  // matching the canonical tags (no trailing slash). 'directory' made Netlify
  // bounce every link /about -> /about/.
  // assets: 'assets' avoids the default _astro — some hosts reserve a leading underscore.
  // The whole stylesheet is ~12 KB, so inlining it removes a render-blocking
  // request and is a clear win on a site this size.
  build: { format: 'file', assets: 'assets', inlineStylesheets: 'always' },
  image: { responsiveStyles: true },
  devToolbar: { enabled: false },
});
