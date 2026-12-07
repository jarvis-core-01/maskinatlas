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

export const collections = { blog, formler };
