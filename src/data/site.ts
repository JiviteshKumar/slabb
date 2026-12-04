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
  // Deck tagline, kept as the descriptor now that "Ideas take shape here."
  // has the hero (decision 2 in the build plan).
  descriptor: 'Designing experiences. Building communities. Growing brands.',
  blurb:
    'A creative house in Mumbai working across brand, content, experiences, décor, gifting and production.',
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
  { href: '/about',       label: 'About us' },
  { href: '/what-we-do',  label: 'What we do' },
  { href: '/work',        label: 'Our work' },
  { href: '/contact',     label: 'Contact' },
] as const;

/** The six services. Single source of truth for What We Do and the work filters. */
export const services = [
  {
    slug: 'brand-and-creative',
    n: '01',
    category: 'Brand & Creative',
    title: 'Brand & Creative',
    line: 'Every brand starts somewhere. Let’s give it direction.',
    entry: 'You have a brand?',
    includes: ['Brand Strategy', 'Brand Identity', 'Positioning', 'Creative Direction', 'Campaigns', 'Graphic Design'],
  },
  {
    slug: 'social-and-content',
    category: 'Social & Content',
    n: '02',
    title: 'Social & Content',
    line: 'An account is not a plan. Let’s give it a reason to exist.',
    entry: 'You have an Instagram account?',
    includes: ['Social Strategy', 'Content Planning', 'Shoots', 'Reels', 'Community', 'Creators', 'Campaigns'],
  },
  {
    slug: 'experiences-and-events',
    category: 'Experiences',
    n: '03',
    title: 'Experiences & Events',
    line: 'More than a date on the calendar. A reason to show up.',
    entry: 'You have an event?',
    includes: ['Conceptualisation', 'Event Curation', 'Activations', 'Wellness', 'Entertainment', 'Production', 'Execution'],
  },
  {
    slug: 'decor-and-spaces',
    category: 'Décor & Spaces',
    n: '04',
    title: 'Décor & Spaces',
    line: 'A room people walk into, and remember walking into.',
    entry: 'You have a space?',
    includes: ['Spatial Concepts', 'Styling', 'Tablescapes', 'Installations', 'Floral Décor', 'Festive Décor'],
  },
  {
    slug: 'gifting-and-curation',
    category: 'Gifting & Curation',
    n: '05',
    title: 'Gifting & Curation',
    line: 'Something worth keeping, not something worth opening.',
    entry: 'You want to give people something?',
    includes: ['Corporate Gifting', 'Hampers', 'Product Sourcing', 'Customisation', 'Packaging', 'Merchandise'],
  },
  {
    slug: 'photography-and-film',
    category: 'Photography & Film',
    n: '06',
    title: 'Photography & Film',
    line: 'We’ll figure out what to shoot, and why it’s worth shooting.',
    entry: 'You have a camera?',
    includes: ['Photography', 'Videography', 'Art Direction', 'Shoot Production', 'Styling', 'Post-production'],
  },
] as const;

/** Portfolio filters. "All work" is prepended in the UI. */
export const categories = [
  'Experiences',
  'Brand & Creative',
  'Social & Content',
  'Décor & Spaces',
  'Gifting & Curation',
  'Photography & Film',
] as const;

export const process = [
  { n: '01', title: 'Brief',             body: 'You bring it. A full document or a single sentence — both work.' },
  { n: '02', title: 'Think',             body: 'We figure out what it actually needs. The idea, the people, the details.' },
  { n: '03', title: 'Build',             body: 'We bring the right crew into the room and make the thing.' },
  { n: '04', title: 'Bring it to life',  body: 'Produced, styled, shot, shipped. On the day, in the room.' },
] as const;

export const industries = [
  'Hospitality', 'Food & beverage', 'Lifestyle', 'Wellness & fitness', 'Travel',
  'Fashion', 'Beauty', 'Luxury', 'Real estate & spaces', 'Corporates & workspaces',
  'Startups & new-age brands', 'Weddings & celebrations', 'Community-led brands',
  'Gifting & curation', 'Décor & experiences',
] as const;

export const network = [
  'Designers', 'Photographers', 'Videographers', 'Stylists',
  'Event Experts', 'Creators', 'Artists', 'Production Teams',
] as const;
