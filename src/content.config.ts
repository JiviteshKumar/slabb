import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const CATEGORIES = [
  'Experiences',
  'Brand & Creative',
  'Social & Content',
  'Décor & Spaces',
  'Gifting & Curation',
  'Photography & Film',
] as const;

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      /** The poetic line. Shown as the card and page title. */
      title: z.string(),
      /** Plain descriptor: "Décor and content for One8 Commune". */
      summary: z.string(),
      client: z.string(),

      /* The five-block case study from the sitemap. Blocks are numbered in the
         template from the ones actually present, so a short page reads 01–03
         rather than skipping numbers. */

      /** Block 01. The project, the idea, what it involved. Every project has one. */
      intro: z.string(),
      /** Block 02. The thought or creative direction behind it. Full pages only. */
      concept: z.string().optional(),
      /** Block 03. Services and deliverables. Full pages only. */
      whatWeDid: z.string().optional(),
      categories: z.array(z.enum(CATEGORIES)).min(1),
      /** Which of the seven Home entry points this answers. */
      entries: z.array(z.string()).default([]),
      services: z.array(z.string()).default([]),
      cover: image().optional(),
      coverAlt: z.string().default(''),
      gallery: z.array(z.object({ src: image(), alt: z.string() })).default([]),
      /** A silent reel in public/videos, by name, shown above the gallery. */
      reel: z.object({ name: z.string(), poster: image(), label: z.string() }).optional(),
      /** 'full' gets the five-block case study, 'short' an image-led page. */
      depth: z.enum(['full', 'short']).default('short'),
      featured: z.boolean().default(false),
      /** Lower sorts first. */
      order: z.number().default(99),
      /** Held back until assets exist — excluded from the site. */
      draft: z.boolean().default(false),
    }),
});

export const collections = { projects };
