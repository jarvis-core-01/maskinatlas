// @ts-check
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

export default defineConfig({
  site: 'https://maskinatlas.dk',
  // Android-appens udgave af sitet (npm run app) bygges for sig, så den aldrig ender i dist/, som Cloudflare serverer.
  outDir: process.env.MASKINATLAS_APP === '1' ? './dist-app' : './dist',
  markdown: {
    // KaTeX: $…$ og $$…$$ i markdown bliver til formler ved build, uden JavaScript i browseren.
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex],
    }),
  },
});
