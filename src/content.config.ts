import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    draft: z.boolean().default(false),
  }),
});

const formler = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/formler' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    fag: z.string(),
    order: z.number().default(100),
  }),
});

// Hver visualisering er en interaktiv figur under /modeller/<id>/ og en Claude-widget: HTML-fragmentet ligger i src/widgets/<widget>.html,
// og markdown-teksten her er forklaringen, der står over den.
const visualiseringer = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/visualiseringer' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    widget: z.string(),
    fag: z.string(),
  }),
});

export const collections = { blog, formler, visualiseringer };
