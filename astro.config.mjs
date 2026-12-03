import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://slabb.in',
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
