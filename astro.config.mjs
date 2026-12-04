import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Two deployment targets, so both are env-driven:
//   GitHub Pages  SITE_URL=https://jiviteshkumar.github.io  BASE_PATH=/slabb
//   slabb.in      SITE_URL=https://slabb.in                 BASE_PATH=/
// Defaults are the Pages build, because that is what ships today.
const SITE = process.env.SITE_URL || 'https://jiviteshkumar.github.io';
const BASE = process.env.BASE_PATH || '/slabb';

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'ignore',
  integrations: [sitemap()],
  // 'directory' emits work/index.html, which every static host resolves.
  // assets: 'assets' avoids the default _astro — some hosts reserve a leading underscore.
  // The whole stylesheet is ~12 KB, so inlining it removes a render-blocking
  // request and is a clear win on a site this size.
  build: { format: 'directory', assets: 'assets', inlineStylesheets: 'always' },
  image: { responsiveStyles: true },
  devToolbar: { enabled: false },
});
