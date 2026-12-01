/*
 * Service worker do Projeto Zero.
 *
 * Estratégia de cache deliberadamente conservadora (Documento Mestre §7.1):
 * - Guarda SOMENTE arquivos públicos e versionados: /_next/static/*, ícones,
 *   a página /offline e o manifest. Nenhum desses contém dados do usuário.
 * - Páginas (HTML), Server Actions, rotas /auth e qualquer requisição ao
 *   Supabase passam direto pela rede e NUNCA são gravadas em cache. Assim,
 *   dados privados não podem aparecer para outra pessoa no mesmo aparelho.
 * - Sem rede, a navegação mostra /offline. Não há modo offline de dados no
 *   MVP (Documento Mestre: "FORA DO MVP").
 */
const VERSION = "pz-v1";
const STATIC_CACHE = `${VERSION}-static`;
const PRECACHE = ["/offline", "/icons/icon-192.png", "/icons/icon-512.png", "/icons/icon.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

function isCacheableStatic(url) {
  if (url.origin !== self.location.origin) return false;
  return (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname === "/offline"
  );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  if (request.mode === "navigate") {
    // Rede primeiro, sem gravar nada; offline → página estática pública.
    event.respondWith(
      fetch(request).catch(async () => (await caches.match("/offline")) || Response.error()),
    );
    return;
  }

  if (!isCacheableStatic(url)) return; // Deixa o navegador tratar (sem cache do SW).

  event.respondWith(
    caches.open(STATIC_CACHE).then(async (cache) => {
      const hit = await cache.match(request);
      if (hit) return hit;
      const response = await fetch(request);
      if (response.ok && response.type === "basic") cache.put(request, response.clone());
      return response;
    }),
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});
