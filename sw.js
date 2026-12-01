// Bump this version whenever you change ASSETS or any file in the list.
// Old caches are automatically deleted on activate.
const CACHE_NAME = "mahanth-site-v4";
const OFFLINE_URL = "./offline.html";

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
      // Fetch fresh copies (cache: "reload") and tolerate individual failures
      await Promise.allSettled(
        ASSETS.map((asset) =>
          fetch(asset, { cache: "reload" })
            .then((response) => {
              if (response.ok && response.type === "basic") {
                return cache.put(asset, response);
              }
              // Skip non-200 / opaque responses instead of throwing
            })
            .catch(() => {
              /* skip asset that failed */
            })
        )
      );
      // Activate this SW immediately (inside waitUntil so it's deterministic)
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
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

// ---------- Helpers ----------
const TIMEOUT_MS = 3500;

function fetchWithTimeout(request, timeout = TIMEOUT_MS) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("network timeout")), timeout);
    fetch(request)
      .then((res) => {
        clearTimeout(timer);
        resolve(res);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

// Return a guaranteed Response, never undefined
async function cacheFallback(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  // Navigation fallback: serve the offline page (or index.html if missing)
  if (request.mode === "navigate") {
    const offline = await caches.match(OFFLINE_URL);
    if (offline) return offline;
    const index = await caches.match("./index.html");
    if (index) return index;
  }

  // Last resort: a tiny synthetic 503 so respondWith never gets undefined
  return new Response("Offline", {
    status: 503,
    statusText: "Offline",
    headers: { "Content-Type": "text/plain" }
  });
}

// ---------- Fetch ----------
self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Only handle GET; let the browser handle everything else
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // don't touch cross-origin

  // Network-first for HTML and CSS (so updates appear immediately)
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
          // Only cache successful, non-redirected basic responses
          if (response && response.ok && response.type === "basic" && !response.redirected) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        } catch {
          // Network failed or timed out → fall back to cache / offline page
          return cacheFallback(request);
        }
      })()
    );
    return;
  }

  // Cache-first for icons, manifest, and other static assets
  event.respondWith(
    (async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response && response.ok && response.type === "basic" && !response.redirected) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
        }
        return response;
      } catch {
        return cacheFallback(request);
      }
    })()
  );
});
