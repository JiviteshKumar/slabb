/**
 * Prefix an app path with the deployment's base.
 *
 * On a custom domain the base is "/" and this is a no-op. On GitHub Pages the
 * site is served under /slabb/, so every absolute link has to carry it or the
 * whole nav 404s. Use this for every internal link; it leaves mailto:, tel:,
 * http(s): and bare #anchors alone.
 */
export function path(p: string): string {
  if (/^(https?:|mailto:|tel:|#)/.test(p)) return p;
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  if (!base) return p;
  return p === '/' ? `${base}/` : `${base}${p.startsWith('/') ? p : `/${p}`}`;
}

export const site = {
  name: 'Slabb',
  domain: 'slabb.in',
  url: 'https://slabb.in',
  blurb:
    'SLABB is a creative house in Mumbai working across branding, marketing, content, production and experiences.',
  email: 'connect@slabb.in',
  phone: '+91 93213 08905',
  phoneHref: '+919321308905',
  whatsapp: '919321308905',
  instagram: 'slabb.in',
  instagramUrl: 'https://instagram.com/slabb.in',
  city: 'Mumbai, India',
} as const;

export const nav = [
  { href: '/',            label: 'Home' },
  { href: '/about',       label: 'About Us' },
  { href: '/what-we-do',  label: 'What We Do' },
  { href: '/work',        label: 'Our Work' },
  { href: '/contact',     label: 'Get in Touch' },
] as const;

/**
 * Brand Associations, above the footer: the client's logos, nothing set in type.
 * Each one is src/assets/clients/<slug>.svg (or .png); a client without a file
 * is left out. `size` evens out logos of different shapes: 1 is 48px high on
 * desktop, and stacked logos need more than wide ones.
 */
export const clients: { slug: string; name: string; size: number }[] = [
  { slug: 'one8-commune',          name: 'One8 Commune', size: 1.25 },
  { slug: 'mercedes-benz',         name: 'Mercedes-Benz', size: 1.45 },
  { slug: 'kumari',                name: 'Kumari Fine Jewellery', size: 1.12 },
  { slug: 'peninsula-hospitality', name: 'Peninsula Hospitality Group', size: 1.6 },
  { slug: 'motogp-bharat',         name: 'MotoGP Bharat', size: 0.92 },
  { slug: 'neuma',                 name: 'Neuma', size: 1.7 },
  { slug: 'prime-video',           name: 'Prime Video', size: 1 },
  { slug: 'audi',                  name: 'Audi', size: 1 },
  { slug: 'mizuki',                name: 'Mizuki', size: 1.85 },
  { slug: 'commune',               name: 'Commune', size: 0.58 },
  { slug: 'the-nines',             name: 'The Nines, Juhu', size: 2.05 },
  { slug: 'linking-house',         name: 'Linking House', size: 1.12 },
  { slug: 'peninsula-grand',       name: 'Peninsula Grand', size: 1.85 },
  { slug: 'unreal-engine',         name: 'Unreal Engine', size: 1.4 },
];
