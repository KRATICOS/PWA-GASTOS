const CACHE_NAME = "pwa-gastos-v2";
// Solo recursos reales que existen. Incluir carpetas inexistentes hacía
// fallar cache.addAll y el Service Worker nunca se activaba.
const ASSETS = [
  "/",
  "/manifest.json",
  "/icon.svg",
  "/icon-192.svg",
  "/icon-512.svg",
  "/screenshot-wide.svg",
  "/screenshot-narrow.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      // Cachear cada recurso de forma independiente: si uno falla, el
      // resto se guarda y la instalación del SW no se rompe.
      await Promise.allSettled(
        ASSETS.map((url) => cache.add(url).catch(() => undefined))
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Solo manejar peticiones GET del mismo origen
  if (request.method !== "GET" || url.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request)
        .then((response) => {
          if (!response || response.status !== 200 || response.type !== "basic") {
            return response;
          }
          const respuestaClonada = response.clone();
          caches
            .open(CACHE_NAME)
            .then((cache) => cache.put(request, respuestaClonada));
          return response;
        })
        .catch(() => {
          // Fallback para navegación cuando está offline
          if (request.mode === "navigate") {
            return caches.match("/");
          }
        });
    })
  );
});
