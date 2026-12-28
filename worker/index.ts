// Worker foran de statiske filer. Den håndterer kun /api/tokens og /api/kontakt; alt andet går til dist/ (ASSETS).
//
// GET  /api/tokens   → samlede tal for alle maskiner (offentligt, caches et minut)
// POST /api/tokens   → en maskine indberetter sine totaler (kræver Authorization: Bearer <maskinens kode>)
// POST /api/kontakt  → en besked fra kontaktformularen (/kontakt/) sendes som mail til Claus
//
// KV-nøgler: "machine:<navn>" pr. maskine og "total" med summen, som GET læser.

interface KV {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
  list(opts: { prefix: string }): Promise<{ keys: { name: string }[] }>;
}

interface Mail {
  to: string;
  from: { email: string; name: string };
  subject: string;
  text: string;
  replyTo?: string;
}

interface Env {
  ASSETS: { fetch(req: Request): Promise<Response> };
  TOKENS: KV;
  TOKENS_SECRET?: string;
  /** send_email-bindingen i wrangler.jsonc. */
  KONTAKT_MAIL?: { send(mail: Mail): Promise<{ messageId: string }> };
  /** ratelimits-bindingen i wrangler.jsonc: højst et par beskeder i minuttet fra samme IP-adresse. */
  KONTAKT_GRAENSE?: { limit(opts: { key: string }): Promise<{ success: boolean }> };
  /** Claus' egen mail, godkendt som modtager i Email Routing. Sættes som hemmelighed, fordi repoet er offentligt. */
  KONTAKT_TIL?: string;
}

const FELTER = ['input', 'output', 'cacheWrite', 'cacheRead', 'messages'] as const;
type Tal = Record<(typeof FELTER)[number], number>;
interface Maskine extends Tal { since: string | null; updated: string }

const json = (data: unknown, status = 200, cache = 'no-store') =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache },
  });

// Ekstra maskiner har hver sin kode (setup-token-secret.ps1 -Ekstra). Her står kun kodens SHA-256-aftryk. Koden er 32
// tilfældige bytes, så aftrykket kan ikke regnes tilbage og må gerne ligge i et offentligt repo. Slet en linje for at
// lukke maskinen ude.
const EKSTRA_KODER = [
  'e278e4cd8def49febd7b58f58d3941a6ba30834175b28d18a0b498ee3b08c0a0',
];

const aftryk = async (s: string) =>
  Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))), (b) => b.toString(16).padStart(2, '0')).join('');

// Sammenligner to aftryk uden at afsløre via tiden, hvor de først er forskellige.
function ens(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// Gemmes altid som ISO-tid, så datoer kan sammenlignes som tekst, når den tidligste findes.
const isoDato = (v: unknown): string | null =>
  typeof v === 'string' && v.length <= 40 && !Number.isNaN(Date.parse(v)) ? new Date(v).toISOString() : null;

async function indberet(req: Request, env: Env): Promise<Response> {
  if (!env.TOKENS_SECRET) return json({ error: 'TOKENS_SECRET er ikke sat' }, 503);
  const auth = req.headers.get('authorization') ?? '';
  const givet = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  const [mit, hovedkode] = await Promise.all([aftryk(givet), aftryk(env.TOKENS_SECRET)]);
  // Alle koder sammenlignes hver gang, så svartiden ikke røber, hvilken der passede.
  const passer = [hovedkode, ...EKSTRA_KODER].map((k) => ens(mit, k));
  if (!givet || !passer.includes(true)) return json({ error: 'ikke tilladt' }, 401);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'ugyldig JSON' }, 400);
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return json({ error: 'forventede et JSON-objekt' }, 400);
  const navn = body.machine;
  if (typeof navn !== 'string' || !/^[\w.-]{1,40}$/.test(navn)) return json({ error: 'ugyldigt maskinnavn' }, 400);

  const maskine = { since: isoDato(body.since), updated: new Date().toISOString() } as Maskine;
  for (const f of FELTER) {
    const v = body[f];
    if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < 0) return json({ error: `ugyldigt tal: ${f}` }, 400);
    maskine[f] = v;
  }
  await env.TOKENS.put(`machine:${navn}`, JSON.stringify(maskine));

  // Læg alle maskiner sammen. Der er kun en håndfuld, så det er billigt at gøre ved hver indberetning.
  const { keys } = await env.TOKENS.list({ prefix: 'machine:' });
  const alle = await Promise.all(keys.map(async (k) => JSON.parse((await env.TOKENS.get(k.name)) ?? 'null') as Maskine | null));
  const total: Tal & { total: number; since: string | null; updated: string; machines: number } = {
    input: 0, output: 0, cacheWrite: 0, cacheRead: 0, messages: 0, total: 0,
    since: null, updated: maskine.updated, machines: 0,
  };
  for (const m of alle) {
    if (!m) continue;
    total.machines++;
    for (const f of FELTER) total[f] += m[f] ?? 0;
    if (m.since && (!total.since || m.since < total.since)) total.since = m.since;
  }
  total.total = total.input + total.output + total.cacheWrite + total.cacheRead;
  await env.TOKENS.put('total', JSON.stringify(total));
  return json({ ok: true, total: total.total });
}

// Kontaktformularen. Afsenderen er en adresse på domænet, så Email Routing kan sende mailen; svar går til den
// besøgendes mail (replyTo), hvis den er skrevet. Intet gemmes: beskeden findes kun i Claus' indbakke bagefter.
const FRA = { email: 'kontakt@maskinatlas.dk', name: 'Maskinatlas' };
const MAKS = { besked: 5000, navn: 100, mail: 254, side: 200 };
const MAIL = /^[^\s@<>()[\]",;:\\]+@[^\s@<>()[\]",;:\\]+\.[^\s@<>()[\]",;:\\]+$/;
// En sti på sitet. Ikke //, som browseren læser som en adresse på et andet site.
const SIDE = /^\/(?!\/)[\w\-./%]*$/;
// Kontroltegn (også linjeskift) bliver til mellemrum i felter, der står på én linje, fx emnet.
const enLinje = (s: string) => s.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim();

// Fejltekster er hele sætninger, fordi kontaktsiden viser dem direkte. Den engelske kontaktside (/en/contact/) sender
// til /api/kontakt?sprog=en og får dem på engelsk.
async function kontakt(req: Request, env: Env): Promise<Response> {
  const en = new URL(req.url).searchParams.get('sprog') === 'en';
  const t = (da: string, engelsk: string) => (en ? engelsk : da);
  if (!env.KONTAKT_MAIL || !env.KONTAKT_TIL) return json({ error: t('Kontaktformularen er ikke sat op endnu.', 'The contact form is not set up yet.') }, 503);
  // Kun formularen på sitet selv. Browsere sætter Origin, så andre sider ikke kan sende beskeder gennem den.
  const origin = req.headers.get('origin');
  if (origin && origin !== new URL(req.url).origin) return json({ error: t('Beskeder kan kun sendes fra maskinatlas.dk.', 'Messages can only be sent from maskinatlas.dk.') }, 403);
  if (Number(req.headers.get('content-length') ?? 0) > 20_000) return json({ error: t('Beskeden er for lang.', 'The message is too long.') }, 413);
  if (env.KONTAKT_GRAENSE) {
    const { success } = await env.KONTAKT_GRAENSE.limit({ key: req.headers.get('cf-connecting-ip') ?? 'ukendt' });
    if (!success) return json({ error: t('Der er sendt for mange beskeder lige nu. Prøv igen om et minut.', 'Too many messages have been sent right now. Try again in a minute.') }, 429);
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return json({ error: t('Formularen kunne ikke læses.', 'The form could not be read.') }, 400);
  }
  const felt = (navn: string) => {
    const v = form.get(navn);
    return typeof v === 'string' ? v : '';
  };
  // Honningkrukken: feltet er skjult for mennesker, så er det udfyldt, er det en robot. Den får samme svar som ved
  // en sendt besked, så den ikke lærer, at den blev fanget.
  // Feltet har et intetsigende navn, så browserens autoudfyldning ikke rammer det.
  if (felt('k_ref')) return json({ ok: true });

  const besked = felt('besked').trim();
  const navn = enLinje(felt('navn'));
  const mail = felt('mail').trim();
  const side = felt('side').trim();
  if (!besked) return json({ error: t('Skriv en besked.', 'Write a message.') }, 400);
  if (besked.length > MAKS.besked) return json({ error: t(`Beskeden må højst være ${MAKS.besked} tegn.`, `The message can be at most ${MAKS.besked} characters.`) }, 400);
  if (navn.length > MAKS.navn) return json({ error: t(`Navnet må højst være ${MAKS.navn} tegn.`, `The name can be at most ${MAKS.navn} characters.`) }, 400);
  if (mail && (mail.length > MAKS.mail || !MAIL.test(mail))) return json({ error: t('Mailadressen ser forkert ud.', 'The email address looks wrong.') }, 400);
  // Siden, man kom fra (sat af linket i sidefoden). Er den ikke en sti på sitet, kommer den ikke med.
  const fraSide = side.length <= MAKS.side && SIDE.test(side) ? `https://maskinatlas.dk${side}` : '';

  const tekst = [
    `Ny besked fra kontaktformularen på maskinatlas.dk${en ? ' (den engelske side, så svar på engelsk)' : ''}.`,
    '',
    `Navn: ${navn || 'ikke skrevet'}`,
    `Mail: ${mail || 'ikke skrevet, så du kan ikke svare på beskeden'}`,
    ...(fraSide ? [`Side: ${fraSide}`] : []),
    '',
    '---',
    '',
    besked,
  ].join('\n');

  try {
    await env.KONTAKT_MAIL.send({
      to: env.KONTAKT_TIL,
      from: FRA,
      subject: `Maskinatlas: besked fra ${navn || 'en besøgende'}`,
      text: tekst,
      ...(mail ? { replyTo: mail } : {}),
    });
  } catch (e) {
    // Kun fejlkoden (fx E_RECIPIENT_NOT_ALLOWED) i workerens log: fejlteksten kan indeholde Claus' mailadresse.
    console.error('kontakt: mailen kunne ikke sendes', (e as { code?: string }).code ?? (e as Error).name);
    return json({ error: t('Beskeden kunne ikke sendes lige nu. Prøv igen senere.', 'The message could not be sent right now. Try again later.') }, 502);
  }
  return json({ ok: true });
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname === '/api/kontakt') {
      if (req.method === 'POST') return kontakt(req, env);
      return new Response(null, { status: 405, headers: { allow: 'POST' } });
    }
    if (url.pathname === '/api/tokens') {
      // En forhåndsvisning af en gren har ikke KV-lageret (previews i wrangler.jsonc); siden skriver så, at tallene mangler.
      if (!env.TOKENS) return json({ error: 'ingen tal i en forhåndsvisning' }, 503);
      if (req.method === 'GET' || req.method === 'HEAD') {
        const total = await env.TOKENS.get('total');
        if (!total) return json({ error: 'ingen tal endnu' }, 404);
        return new Response(req.method === 'HEAD' ? null : total, {
          headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=60' },
        });
      }
      if (req.method === 'POST') return indberet(req, env);
      return new Response(null, { status: 405, headers: { allow: 'GET, HEAD, POST' } });
    }
    if (url.pathname.startsWith('/api/')) return json({ error: 'findes ikke' }, 404);
    return env.ASSETS.fetch(req);
  },
};
