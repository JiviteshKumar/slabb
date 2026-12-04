import type { APIRoute } from 'astro';

/**
 * Generated, not static. A manifest's icon paths resolve against the origin,
 * so a hardcoded "/apple-touch-icon.png" 404s whenever the site is served under
 * a base path. These follow BASE_URL instead.
 */
export const GET: APIRoute = () => {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const at = (p: string) => `${base}${p}`;

  const manifest = {
    name: 'Slabb',
    short_name: 'Slabb',
    description:
      'A creative house in Mumbai working across brand, content, experiences, décor, gifting and production.',
    start_url: `${base}/`,
    scope: `${base}/`,
    display: 'standalone',
    background_color: '#F8F7F2',
    theme_color: '#102A56',
    icons: [
      { src: at('/favicon-32.png'), sizes: '32x32', type: 'image/png' },
      { src: at('/apple-touch-icon.png'), sizes: '180x180', type: 'image/png' },
      { src: at('/apple-touch-icon.png'), sizes: '180x180', type: 'image/png', purpose: 'maskable' },
    ],
  };

  return new Response(JSON.stringify(manifest, null, 2), {
    headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' },
  });
};
