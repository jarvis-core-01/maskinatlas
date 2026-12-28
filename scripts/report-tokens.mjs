#!/usr/bin/env node
// Indberetter denne maskines Claude Code-tokens til https://maskinatlas.dk/api/tokens.
//
// Tallene kommer fra Claude Codes lokale transcripts (~/.claude/projects/**/*.jsonl). De slettes efter
// ca. 30 dage, så hver besked gemmes i en lokal ledger (%USERPROFILE%\.maskinjournalen\ledger.json),
// og totalen regnes ud fra den. Hver API-besked tælles én gang (message.id).
//
// Hemmeligheden ligger i %USERPROFILE%\.maskinjournalen\secret.txt (lav den med setup-token-secret.ps1).
//
//   node scripts/report-tokens.mjs           indberet
//   node scripts/report-tokens.mjs --dry-run vis tallene uden at sende dem
import { createReadStream, readdirSync, readFileSync, writeFileSync, renameSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { homedir, hostname } from 'node:os';
import { createInterface } from 'node:readline';

const URL_API = process.env.MASKINJOURNALEN_API ?? 'https://maskinatlas.dk/api/tokens';
const mappe = join(homedir(), '.maskinjournalen');
const ledgerSti = join(mappe, 'ledger.json');
const hemmelighedSti = join(mappe, 'secret.txt');
const dryRun = process.argv.includes('--dry-run');

if (!dryRun) mkdirSync(mappe, { recursive: true });
const ledger = existsSync(ledgerSti)
  ? JSON.parse(readFileSync(ledgerSti, 'utf8'))
  : { since: null, messages: {} };

// Find alle transcripts og læg nye beskeder i ledgeren.
const rod = join(homedir(), '.claude', 'projects');
const filer = [];
const gaa = (d) => {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) gaa(p);
    else if (n.endsWith('.jsonl')) filer.push(p);
  }
};
if (existsSync(rod)) gaa(rod);

// Linje for linje: et transcript kan fylde over 512 MB, og så stor en fil kan Node
// ikke læse som én tekst. Så stoppede hele indberetningen med ERR_STRING_TOO_LONG.
let nye = 0;
for (const f of filer) {
  for await (const linje of createInterface({ input: createReadStream(f, 'utf8'), crlfDelay: Infinity })) {
    if (!linje.includes('"usage"')) continue;
    let o;
    try { o = JSON.parse(linje); } catch { continue; }
    const m = o.message;
    if (!m?.usage || typeof m.id !== 'string' || ledger.messages[m.id]) continue;
    const u = m.usage;
    ledger.messages[m.id] = [
      u.input_tokens ?? 0,
      u.output_tokens ?? 0,
      u.cache_creation_input_tokens ?? 0,
      u.cache_read_input_tokens ?? 0,
    ];
    nye++;
    if (o.timestamp && (!ledger.since || o.timestamp < ledger.since)) ledger.since = o.timestamp;
  }
}

// Gem ledgeren atomisk, så et afbrudt kørsel ikke efterlader en halv fil.
if (nye > 0 && !dryRun) {
  writeFileSync(ledgerSti + '.tmp', JSON.stringify(ledger));
  renameSync(ledgerSti + '.tmp', ledgerSti);
}

const t = { input: 0, output: 0, cacheWrite: 0, cacheRead: 0, messages: 0 };
for (const [i, o, cw, cr] of Object.values(ledger.messages)) {
  t.input += i; t.output += o; t.cacheWrite += cw; t.cacheRead += cr; t.messages++;
}
const data = { machine: hostname(), ...t, since: ledger.since };

if (dryRun) {
  console.log(JSON.stringify({ ...data, nye, total: t.input + t.output + t.cacheWrite + t.cacheRead }, null, 2));
  process.exit(0);
}

if (!existsSync(hemmelighedSti)) {
  console.error(`Mangler ${hemmelighedSti}. Kør scripts/setup-token-secret.ps1 først (med -Ekstra, hvis en anden maskine allerede tæller med).`);
  process.exit(1);
}
const hemmelighed = readFileSync(hemmelighedSti, 'utf8').trim();

const svar = await fetch(URL_API, {
  method: 'POST',
  headers: { 'content-type': 'application/json', authorization: `Bearer ${hemmelighed}` },
  body: JSON.stringify(data),
  // Opgaven starter node løsrevet fra wscript, så Windows' tidsgrænse virker ikke; stop selv efter 20 s.
  signal: AbortSignal.timeout(20_000),
});
const tekst = await svar.text();
if (!svar.ok) {
  console.error(`Indberetning fejlede: ${svar.status} ${tekst}`);
  process.exit(1);
}
console.log(`Indberettet ${data.machine}: ${nye} nye beskeder. Svar: ${tekst}`);
