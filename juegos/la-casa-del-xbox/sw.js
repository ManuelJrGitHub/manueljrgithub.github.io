/* Paciencia Cero — service worker v14
   Abre rapido desde cache, pero SIEMPRE busca la version nueva al abrir:
   - index.html / navegacion: NETWORK-FIRST (red primero; cache solo si no hay red)
   - assets (texturas/sonidos/icono/manifest): cache-first con revalidacion
   - al activarse una version nueva avisa a la pagina para recargar sola.
   Nunca se queda pegado en una version vieja si hay internet. */
const CACHE = "paciencia-cero-v17.4";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg",
              "./assets/texturas.js?v=17.4", "./assets/modelos.js?v=17.4", "./assets/sonidos.js?v=14.2"];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.allSettled(CORE.map(u => c.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
      .then(() => self.clients.matchAll({ type: "window" }))
      .then(clients => clients.forEach(c => c.postMessage({ type: "nueva-version" })))
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; /* voz/IA: directo a red */

  const isPage = req.mode === "navigate" ||
    url.pathname.endsWith("/") || url.pathname.endsWith("index.html");

  if (isPage) {
    /* NETWORK-FIRST: la version nueva manda; cache solo sin internet */
    e.respondWith(
      fetch(req, { cache: "no-store" })
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put("./index.html", copy));
          return res;
        })
        .catch(() => caches.match("./index.html").then(r => r || caches.match("./")))
    );
    return;
  }

  /* assets: cache primero (abre rapido) y revalida en segundo plano */
  e.respondWith(
    caches.match(req, { ignoreSearch: false }).then(hit => {
      const net = fetch(req).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
