// Worker foran de statiske filer. Den håndterer kun /api/tokens; alt andet går til dist/ (ASSETS).
//
// GET  /api/tokens  → samlede tal for alle maskiner (offentligt, caches et minut)
// POST /api/tokens  → en maskine indberetter sine totaler (kræver Authorization: Bearer <TOKENS_SECRET>)
//
// KV-nøgler: "machine:<navn>" pr. maskine og "total" med summen, som GET læser.

interface KV {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
  list(opts: { prefix: string }): Promise<{ keys: { name: string }[] }>;
}

interface Env {
  ASSETS: { fetch(req: Request): Promise<Response> };
  TOKENS: KV;
  TOKENS_SECRET?: string;
}

const FELTER = ['input', 'output', 'cacheWrite', 'cacheRead', 'messages'] as const;
type Tal = Record<(typeof FELTER)[number], number>;
interface Maskine extends Tal { since: string | null; updated: string }

const json = (data: unknown, status = 200, cache = 'no-store') =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache },
  });

// Sammenligner to strenge uden at afsløre via tiden, hvor de først er forskellige.
async function sammeHemmelighed(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder();
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(a)),
    crypto.subtle.digest('SHA-256', enc.encode(b)),
  ]);
  const x = new Uint8Array(ha);
  const y = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

// Gemmes altid som ISO-tid, så datoer kan sammenlignes som tekst, når den tidligste findes.
const isoDato = (v: unknown): string | null =>
  typeof v === 'string' && v.length <= 40 && !Number.isNaN(Date.parse(v)) ? new Date(v).toISOString() : null;

async function indberet(req: Request, env: Env): Promise<Response> {
  if (!env.TOKENS_SECRET) return json({ error: 'TOKENS_SECRET er ikke sat' }, 503);
  const auth = req.headers.get('authorization') ?? '';
  const givet = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!givet || !(await sammeHemmelighed(givet, env.TOKENS_SECRET))) return json({ error: 'ikke tilladt' }, 401);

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

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname === '/api/tokens') {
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
