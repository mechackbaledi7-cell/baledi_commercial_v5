/* BALEDI — Service Worker commun (Super Admin + Gestion scolaire)
   - Met en cache uniquement les ressources statiques (pages, icônes, manifests, bibliothèques CDN).
   - N'intercepte JAMAIS Firebase (base de données, authentification) ni aucune requête autre que GET.
   - Les données des établissements ne sont jamais stockées dans ce cache.
   Pour forcer une mise à jour du cache chez tous les utilisateurs : changer VERSION. */
const VERSION = 'v2';
const CACHE = 'baledi-static-' + VERSION;

const PRECACHE = [
  './icons/baledi-admin-192.png', './icons/baledi-admin-512.png',
  './icons/baledi-ecole-192.png', './icons/baledi-ecole-512.png',
  './index.html', './BALEDI_GESTION_SCOLAIRE-7.html'
];

/* Hôtes externes statiques autorisés dans le cache */
const CDN_OK = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdnjs.cloudflare.com', 'cdn.jsdelivr.net'];

/* Hôtes/chemins qui ne passent JAMAIS par le Service Worker */
function isNeverCached(url) {
  const h = url.hostname;
  return h.endsWith('firebaseio.com') || h.endsWith('firebasedatabase.app') ||
         h.endsWith('firebaseapp.com') || h.endsWith('firestore.googleapis.com') ||
         h === 'identitytoolkit.googleapis.com' || h === 'securetoken.googleapis.com' ||
         h === 'www.googleapis.com' || h === 'firebaseinstallations.googleapis.com' ||
         h.endsWith('wa.me') || h.endsWith('whatsapp.com');
}
function isCdnStatic(url) {
  if (CDN_OK.includes(url.hostname)) return true;
  return url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/'); // scripts du SDK uniquement
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Chaque fichier séparément : un fichier absent n'empêche pas l'installation.
    await Promise.all(PRECACHE.map(async (u) => {
      try { const r = await fetch(u, { cache: 'reload' }); if (r.ok) await cache.put(u, r); } catch (e) {}
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('baledi-') && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

async function networkFirst(request, timeoutMs) {
  const cache = await caches.open(CACHE);
  try {
    const net = await Promise.race([
      fetch(request),
      new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), timeoutMs))
    ]);
    if (net && net.ok) {
      // clé sans "?school=..." : une seule copie de la page, valable pour tous les établissements
      const key = new URL(request.url); key.search = '';
      cache.put(key.toString(), net.clone()).catch(() => {});
    }
    return net;
  } catch (e) {
    const key = new URL(request.url); key.search = '';
    const hit = await cache.match(key.toString());
    if (hit) return hit;
    return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hors ligne</title><body style="font-family:sans-serif;padding:24px"><h2>Hors ligne</h2><p>Cette page n\'a pas encore été chargée avec Internet. Reconnectez-vous puis rouvrez l\'application.</p>', { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(request);
  const refresh = fetch(request).then((net) => {
    if (net && (net.ok || net.type === 'opaque')) cache.put(request, net.clone()).catch(() => {});
    return net;
  }).catch(() => null);
  if (hit) { refresh.catch(() => {}); return hit; }
  const net = await refresh;
  return net || new Response('', { status: 504, statusText: 'Hors ligne' });
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;                       // écritures : jamais interceptées
  let url; try { url = new URL(req.url); } catch (e) { return; }
  if (url.protocol !== 'https:' && url.hostname !== 'localhost' && url.hostname !== '127.0.0.1') return;
  if (isNeverCached(url)) return;                         // Firebase / auth : directement le réseau

  if (url.origin === self.location.origin) {
    if (url.pathname.endsWith('/sw.js')) return;
    if (url.pathname.endsWith('.json')) return;              // manifests : toujours la version en ligne, jamais une copie ancienne
    if (req.mode === 'navigate' || req.destination === 'document') {
      event.respondWith(networkFirst(req, 4000));
    } else {
      event.respondWith(staleWhileRevalidate(req));
    }
    return;
  }
  if (isCdnStatic(url)) { event.respondWith(staleWhileRevalidate(req)); }
  // tout le reste : comportement normal du navigateur
});
