const name = "casto-1";
self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(name),
        page = await fetch("./"),
        html = await page.clone().text();
      await cache.put("./", page);
      await cache.addAll([
        "icon.png",
        "small.png",
        "game.webmanifest",
        ...Array.from(
          html.matchAll(/(?:src|href)="([^"]+assets[^"]+)"/g),
          (m) => m[1],
        ),
      ]);
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(self.clients.claim()),
);
self.addEventListener("fetch", (e) => {
  if (
    e.request.method !== "GET" ||
    !e.request.url.startsWith(self.registration.scope)
  )
    return;
  e.respondWith(
    (async () => {
      const cache = await caches.open(name);
      try {
        const r = await fetch(e.request);
        if (r.ok) await cache.put(e.request, r.clone());
        return r;
      } catch {
        return (await cache.match(e.request)) || Response.error();
      }
    })(),
  );
});
