// Service worker for webappen på maskinatlas.dk/webapp/ (kopieres dertil af scripts/byg-webapp.mjs).
// Én cache, "maskinatlas-webapp", som også siderne fylder (src/components/WebappOffline.astro).
//  - Sider: nettet først (højst 4 sekunder), så den gemte udgave. Hver side, man åbner, gemmes.
//  - Scripts og skrift fra Astro og CoolProp: den gemte udgave først, ellers nettet (navnene ændres ved nye udgaver).
//  - Andre filer (søgeindeks, ikoner, billeder): nettet først, så den gemte udgave (uden ?…).
//  - En forespørgsel med cache: 'no-cache' (hentningen i baggrunden og filer.json) går altid til nettet.
const CACHE = 'maskinatlas-webapp';
const BASE = new URL('./', self.location).pathname; // "/webapp/"

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll([BASE, `${BASE}en/`]).catch(() => {})));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  if (req.cache === 'no-cache' || req.cache === 'reload' || req.cache === 'no-store') return;
  e.respondWith(req.mode === 'navigate' ? side(req, url) : fil(req));
});

const uden = (url) => url.origin + url.pathname; // ?formel=… og #… er samme side
const TOM = { ignoreSearch: true, ignoreVary: true };

async function side(req, url) {
  const cache = await caches.open(CACHE);
  const net = fetch(req).then((svar) => {
    // En side, der er blevet omdirigeret, gemmes ikke, og browseren får selv lov at følge omdirigeringen
    if (svar.redirected) return Response.redirect(svar.url, 302);
    if (svar.ok && url.pathname.startsWith(BASE)) cache.put(uden(url), svar.clone());
    return svar;
  });
  net.catch(() => {}); // bruges nettet ikke, må dets fejl ikke stå som uhåndteret
  let svar = null;
  try {
    svar = await Promise.race([net, new Promise((ok) => setTimeout(() => ok(null), 4000))]);
  } catch {
    svar = null;
  }
  if (svar) return svar;
  const gemt = await cache.match(uden(url), TOM);
  if (gemt) return gemt;
  try {
    return await net;
  } catch {
    return (await cache.match(`${BASE}404.html`, TOM)) ??
      new Response('<p>Siden er ikke hentet endnu, og der er ingen forbindelse.</p>', { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }
}

// Filer, der aldrig ændres under samme navn: Astros scripts og skrift (kontrolsum i navnet) og CoolProp (version i mappen)
const fast = (url) => url.pathname.includes('/_astro/') || url.pathname.startsWith('/coolprop/');

async function fil(req) {
  const cache = await caches.open(CACHE);
  const url = new URL(req.url);
  // ignoreSearch: Pagefind henter pagefind-entry.json?ts=<tid>, og den gemte udgave har ingen ?ts
  const gemt = await cache.match(req, TOM);
  if (gemt && fast(url)) return gemt;
  // Andre filer (søgeindeks, ikoner, billeder) kan ændres ved en ny udgave: nettet først, så den gemte udgave
  try {
    const svar = await fetch(req);
    if (svar.ok && svar.type === 'basic') cache.put(uden(url), svar.clone());
    return svar;
  } catch (fejl) {
    if (gemt) return gemt;
    throw fejl;
  }
}
