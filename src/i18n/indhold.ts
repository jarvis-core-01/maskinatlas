// Blogindlæg og formelnoter (content collections) på hvert sprog. Hvert dansk indlæg og hver dansk note skal have
// en engelsk udgave i src/content/en/ med da: <dansk id> i frontmatter; ellers stopper bygget.
import { getCollection, type CollectionEntry } from 'astro:content';
import { data } from './data';
import { sti, type Sprog } from './sprog';

export type Indlaeg = { id: string; data: CollectionEntry<'blog'>['data']; post: CollectionEntry<'blog'> | CollectionEntry<'blogEn'>; andet: string };
export type Note = { id: string; data: CollectionEntry<'formler'>['data']; side: CollectionEntry<'formler'> | CollectionEntry<'formlerEn'>; andet: string };

async function par() {
  // Kladder (draft) vises ikke på nogen af sprogene, men en engelsk udgave af en dansk kladde er ikke en fejl.
  const alleDaBlog = await getCollection('blog');
  const daBlog = alleDaBlog.filter(({ data }) => !data.draft);
  const enBlog = await getCollection('blogEn', ({ data }) => !data.draft);
  const daNoter = await getCollection('formler');
  const enNoter = await getCollection('formlerEn');
  const mangler = [
    ...daBlog.filter((p) => !enBlog.some((e) => e.data.da === p.id)).map((p) => `blogindlægget "${p.id}" (src/content/en/blog/)`),
    ...daNoter.filter((n) => !enNoter.some((e) => e.data.da === n.id)).map((n) => `formelnoten "${n.id}" (src/content/en/formler/)`),
    ...enBlog.filter((e) => !alleDaBlog.some((p) => p.id === e.data.da)).map((e) => `src/content/en/blog/${e.id}: ukendt dansk indlæg "${e.data.da}"`),
    ...enNoter.filter((e) => !daNoter.some((n) => n.id === e.data.da)).map((e) => `src/content/en/formler/${e.id}: ukendt dansk note "${e.data.da}"`),
  ];
  if (mangler.length) throw new Error(`Den engelske udgave mangler:\n  - ${mangler.join('\n  - ')}`);
  return { daBlog, enBlog, daNoter, enNoter };
}

/** Blogindlæggene på sproget, nyeste først, hver med adressen på det andet sprog. */
export async function blogIndlaeg(s: Sprog): Promise<Indlaeg[]> {
  const { daBlog, enBlog } = await par();
  const liste: Indlaeg[] = s === 'en'
    ? enBlog.map((p) => ({ id: p.id, data: p.data, post: p, andet: sti('da', 'blog', p.data.da) }))
    : daBlog.map((p) => ({ id: p.id, data: p.data, post: p, andet: sti('en', 'blog', enBlog.find((e) => e.data.da === p.id)!.id) }));
  return liste.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** Noterne under formlerne på sproget, i deres rækkefølge, hver med adressen på det andet sprog. */
export async function formelNoter(s: Sprog): Promise<Note[]> {
  const { daNoter, enNoter } = await par();
  // Noterne og formelområderne har adresse under samme afsnit, så de må ikke hedde det samme.
  const omr = new Set(data(s).omraader.map((o) => o.slug));
  const samme = (s === 'en' ? enNoter : daNoter).filter((n) => omr.has(n.id)).map((n) => n.id);
  if (samme.length) throw new Error(`Formelnoter med samme adresse som et formelområde: ${samme.join(', ')}`);
  const liste: Note[] = s === 'en'
    ? enNoter.map((n) => ({ id: n.id, data: n.data, side: n, andet: sti('da', 'formler', n.data.da) }))
    : daNoter.map((n) => ({ id: n.id, data: n.data, side: n, andet: sti('en', 'formler', enNoter.find((e) => e.data.da === n.id)!.id) }));
  return liste.sort((a, b) => a.data.order - b.data.order);
}
