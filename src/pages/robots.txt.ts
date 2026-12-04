import type { APIRoute } from 'astro';

/**
 * Generated rather than static, so the sitemap line points at whichever origin
 * and base this build targets instead of a hardcoded slabb.in.
 */
export const GET: APIRoute = ({ site }) => {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const sitemap = site ? new URL(`${base}/sitemap-index.xml`, site).href : '/sitemap-index.xml';

  return new Response(
    ['User-agent: *', 'Allow: /', '', `Sitemap: ${sitemap}`, ''].join('\n'),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
};
