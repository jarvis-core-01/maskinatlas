import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blogFelter = {
  title: z.string(),
  description: z.string(),
  date: z.coerce.date(),
  draft: z.boolean().default(false),
};
const formelFelter = {
  title: z.string(),
  description: z.string(),
  /** Fagets navn, som det står i src/data/fag.ts (det danske navn, også i de engelske noter). */
  fag: z.string(),
  order: z.number().default(100),
};

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object(blogFelter),
});

const formler = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/formler' }),
  schema: z.object(formelFelter),
});

// Den engelske udgave (/en/). Filnavnet er den engelske slug; da er id'et (filnavnet) på den danske udgave, så
// sprogknappen kan skifte mellem dem. Et dansk indlæg uden engelsk udgave stopper bygget (src/i18n/indhold.ts).
const blogEn = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/en/blog' }),
  schema: z.object({ ...blogFelter, da: z.string() }),
});

const formlerEn = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/en/formler' }),
  schema: z.object({ ...formelFelter, da: z.string() }),
});

export const collections = { blog, formler, blogEn, formlerEn };
