// Bump this version whenever you change ASSETS or any cached file.
// Old caches are automatically deleted on activate.
const CACHE_NAME = "mahanth-site-v5";
const OFFLINE_URL = "./offline.html";
const TIMEOUT_MS = 3500;

const ASSETS = [
  "./",
  "./index.html",
  "./about.html",
  "./signals.html",
  "./calc.html",
  "./todo.html",
  "./game.html",
  "./rps.html",
  "./highway.html",
  "./offline.html",
  "./style.css",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

// ---------- Install ----------
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await Promise.allSettled(
        ASSETS.map(async (asset) => {
          try {
            const response = await fetch(asset, { cache: "reload" });
            if (response.ok && response.type === "basic") {
              await cache.put(asset, response);
            }
          } catch {
            // Skip individual asset failure during install
          }
        })
      );
      await self.skipWaiting();
    })()
  );
});

// ---------- Activate ----------
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && key.startsWith("mahanth-site-"))
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

// ---------- Helpers ----------
function fetchWithTimeout(request, timeout = TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  return fetch(request, { signal: controller.signal }).finally(() => {
    clearTimeout(timer);
  });
}

function shouldCache(response) {
  return Boolean(response && response.ok && response.type === "basic");
}

async function cacheFallback(request) {
  const cached = await caches.match(request, { ignoreSearch: true });
  if (cached) return cached;

  if (request.mode === "navigate") {
    const offline = await caches.match(OFFLINE_URL, { ignoreSearch: true });
    if (offline) return offline;

    const index = await caches.match("./index.html", { ignoreSearch: true });
    if (index) return index;
  }

  return new Response("Offline", {
    status: 503,
    statusText: "Offline",
    headers: { "Content-Type": "text/plain; charset=utf-8" }
  });
}

// ---------- Fetch ----------
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const isHTML =
    request.mode === "navigate" ||
    url.pathname.endsWith(".html") ||
    (request.headers.get("accept") || "").includes("text/html");
  const isCSS = url.pathname.endsWith(".css");

  if (isHTML || isCSS) {
    event.respondWith(
      (async () => {
        try {
          const response = await fetchWithTimeout(request);
          if (shouldCache(response)) {
            const copy = response.clone();
            event.waitUntil(
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {})
            );
          }
          return response;
        } catch {
          return cacheFallback(request);
        }
      })()
    );
    return;
  }

  event.respondWith(
    (async () => {
      const cached = await caches.match(request, { ignoreSearch: true });
      if (cached) return cached;

      try {
        const response = await fetch(request);
        if (shouldCache(response)) {
          const copy = response.clone();
          event.waitUntil(
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {})
          );
        }
        return response;
      } catch {
        return cacheFallback(request);
      }
    })()
  );
});
