const CACHE = "animesoul-v20261226tier1";
const IMG_CACHE = "animesoul-img-v1";
const IMG_MAX = 220;
const BASE = new URL("./", self.location.href).pathname; // works at the site root and under a sub-folder (GitHub Pages)
const PRECACHE = [
  "./",
  "index.html",
  "manifest.json",
  "favicon.ico",
  "favicon-16.png",
  "favicon-32.png",
  "apple-touch-icon.png",
  "icon-192.png",
  "icon-512.png",
  "icon-512-maskable.png",
  "up100.js",
  "up800-core.js",
  "up800-s1.js",
  "up800-s2.js",
  "up800-s3.js",
  "up800-s4.js",
  "up800-s5.js",
  "up800-s6.js",
  "up800-s7.js",
  "up800-s8.js",
  "up800-s9.js",
  "up800-s10.js",
  "up127.js",
  "watch-streak.js?v=20261225streak1",
  "guess-anime.js?v=20261226guess1",
  "tier-list.js?v=20261226tier1",
];

// One missing file no longer breaks the whole offline install: each file is cached on its own.
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.all(PRECACHE.map((u) => cache.add(new Request(BASE + (u === "./" ? "" : u), { cache: "reload" })).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

// Old app caches are removed; the picture cache is kept across versions (pictures never change).
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE && k !== IMG_CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

async function trimImages() {
  try {
    const c = await caches.open(IMG_CACHE);
    const keys = await c.keys();
    if (keys.length > IMG_MAX) await Promise.all(keys.slice(0, keys.length - IMG_MAX).map((k) => c.delete(k)));
  } catch (_) {}
}

function isImage(url, req) {
  return url.pathname.startsWith(BASE + "img/") || req.destination === "image" || /\.(png|jpe?g|webp|gif|avif|svg|ico)$/i.test(url.pathname);
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname === BASE + "version.json" || url.pathname === BASE + "sw.js" || url.pathname === BASE + "keypad" || url.pathname.startsWith(BASE + "keypad/") || url.pathname === BASE + "lite" || url.pathname.startsWith(BASE + "lite/")) return; // always straight from the network

  // Pages: network first, but fall back to the saved copy after 4s on a slow connection; only good pages are saved.
  if (req.mode === "navigate" || (req.headers.get("accept") || "").includes("text/html")) {
    event.respondWith((async () => {
      const net = fetch(req).then((res) => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(BASE + "index.html", copy)); }
        return res;
      });
      const slow = new Promise((r) => setTimeout(r, 4000)).then(() => caches.match(BASE + "index.html"));
      try {
        const first = await Promise.race([net.catch(() => null), slow]);
        if (first) return first;
        return await net;
      } catch (_) {
        return (await caches.match(BASE + "index.html")) || Response.error();
      }
    })());
    return;
  }

  // Pictures: cache first (they never change), kept in their own size-capped cache.
  if (isImage(url, req)) {
    event.respondWith(
      caches.open(IMG_CACHE).then((c) => c.match(req).then((hit) => hit || caches.match(req).then((old) => old || fetch(req).then((res) => {
        if (res && res.ok) { c.put(req, res.clone()).then(trimImages); }
        return res;
      }))))
    );
    return;
  }

  // Everything else: serve the saved copy instantly and refresh it in the background; never save error responses.
  event.respondWith(
    caches.match(req).then((hit) => {
      const fresh = fetch(req)
        .then((res) => {
          if (res && res.ok && res.type === "basic") {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => hit || Response.error());
      if (hit) { event.waitUntil(fresh.then(() => {}, () => {})); return hit; }
      return fresh;
    })
  );
});
