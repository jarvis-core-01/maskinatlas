#!/usr/bin/env node
// Tæller Claus' brug af ChatGPT ud fra OpenAI's dataeksport og skriver de samlede tal i src/data/chatgpt.json.
// Token-tælleren på forsiden viser dem som en linje for sig under Claude-tallet.
//
// Eksporten har ingen tokental, kun teksten. Tokens anslås derfor som tegn / 4 for den synlige tekst i
// Claus' beskeder og ChatGPT's svar. Tallet kan ikke lægges sammen med Claude-tallet, som er målt og
// tæller alt det, Claude læser igen fra sin cache.
//
// Pak zip-filen ud et sted uden for repoet, og giv mappen (eller conversations.json) som argument:
//   node scripts/chatgpt-tal.mjs <mappen>
//
// Kun de samlede tal skrives. Samtalernes indhold kommer ikke i repoet.
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const sti = process.argv[2];
if (!sti) {
  console.error('Brug: node scripts/chatgpt-tal.mjs <mappe med eksporten eller conversations.json>');
  process.exit(1);
}

// Store eksporter kan være delt i flere filer (conversations-000.json, conversations-001.json …).
const filer = statSync(sti).isDirectory()
  ? readdirSync(sti).filter((n) => /^conversations(-\d+)?\.json$/.test(n)).map((n) => join(sti, n))
  : [sti];
if (filer.length === 0) {
  console.error(`Ingen conversations*.json i ${sti}`);
  process.exit(1);
}

// Tekst er strenge i content.parts; en talebesked er et objekt med text. Billeder og værktøjskald har ingen.
const tekst = (m) =>
  (m.content?.parts ?? []).map((p) => (typeof p === 'string' ? p : typeof p?.text === 'string' ? p.text : '')).join('');

let samtaler = 0, mineBeskeder = 0, svar = 0, tegn = 0, fra = Infinity, til = 0;
for (const fil of filer) {
  for (const s of JSON.parse(readFileSync(fil, 'utf8'))) {
    samtaler++;
    if (s.create_time) fra = Math.min(fra, s.create_time);
    til = Math.max(til, s.update_time ?? s.create_time ?? 0);
    // Alle grene tælles, også redigerede beskeder og genererede svar, der blev erstattet: de blev sendt og skrevet.
    for (const { message: m } of Object.values(s.mapping ?? {})) {
      if (!m || m.metadata?.is_visually_hidden_from_conversation) continue;
      const t = tekst(m);
      if (!t.trim()) continue;
      if (m.author?.role === 'user') mineBeskeder++;
      // Svar til brugeren har recipient "all", kald til fx python eller web værktøjets navn. Nyere eksporter
      // (2026) har ingen værktøjskald og intet recipient-felt.
      else if (m.author?.role === 'assistant' && (m.recipient ?? 'all') === 'all') svar++;
      else continue;
      tegn += t.length;
    }
  }
}
if (samtaler === 0 || fra === Infinity) {
  console.error('Fandt ingen samtaler med dato.');
  process.exit(1);
}

const dag = (sekunder) => new Date(sekunder * 1000).toISOString().slice(0, 10);
const data = { samtaler, mineBeskeder, svar, tokensCa: Math.round(tegn / 4), fra: dag(fra), til: dag(til) };
writeFileSync(new URL('../src/data/chatgpt.json', import.meta.url), JSON.stringify(data, null, 2) + '\n');
console.log(data);
