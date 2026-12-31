import type { APIRoute } from 'astro';
import { icon } from '../data/icons';

/**
 * Generated, not static. A manifest's icon paths resolve against the origin,
 * so a hardcoded "/apple-touch-icon.png" 404s whenever the site is served under
 * a base path. These follow BASE_URL instead.
 */
export const GET: APIRoute = () => {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');

  const manifest = {
    name: 'Slabb',
    short_name: 'Slabb',
    description:
      'A creative house for brands, people and everything in between.',
    start_url: `${base}/`,
    scope: `${base}/`,
    display: 'standalone',
    background_color: '#F5EEE1',
    theme_color: '#102A56',
    icons: [
      { src: icon('/favicon-32.png'), sizes: '32x32', type: 'image/png' },
      { src: icon('/favicon-192.png'), sizes: '192x192', type: 'image/png' },
      { src: icon('/apple-touch-icon.png'), sizes: '180x180', type: 'image/png' },
      { src: icon('/apple-touch-icon.png'), sizes: '180x180', type: 'image/png', purpose: 'maskable' },
    ],
  };

  return new Response(JSON.stringify(manifest, null, 2), {
    headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' },
  });
};
