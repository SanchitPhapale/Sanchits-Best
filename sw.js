const CACHE_VERSION = "sanchits-best-v1";

const STATIC_CACHE = `${CACHE_VERSION}-static`;
const MUSIC_CACHE = `${CACHE_VERSION}-music`;

const STATIC_FILES = ["./", "./index.html", "./style.css", "./script.js"];

// ============================================
// INSTALL
// ============================================

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      return cache.addAll(STATIC_FILES);
    }),
  );

  self.skipWaiting();
});

// ============================================
// ACTIVATE
// ============================================

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => {
            return name !== STATIC_CACHE && name !== MUSIC_CACHE;
          })
          .map((name) => caches.delete(name)),
      );
    }),
  );

  self.clients.claim();
});

// ============================================
// FETCH
// ============================================

self.addEventListener("fetch", (event) => {
  const request = event.request;

  // Only handle GET requests
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Music files
  if (url.pathname.toLowerCase().endsWith(".mp3")) {
    event.respondWith(
      caches.open(MUSIC_CACHE).then(async (cache) => {
        const cached = await cache.match(request);

        if (cached) {
          return cached;
        }

        try {
          const response = await fetch(request);

          if (response.ok) {
            await cache.put(request, response.clone());
          }

          return response;
        } catch (error) {
          return new Response("Music file is not available offline.", {
            status: 503,
            headers: {
              "Content-Type": "text/plain",
            },
          });
        }
      }),
    );

    return;
  }

  // Website files
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) {
        return cached;
      }

      return fetch(request)
        .then((response) => {
          return response;
        })
        .catch(() => {
          return caches.match("./index.html");
        });
    }),
  );
});

// ============================================
// CACHE ALL SONGS
// ============================================

self.addEventListener("message", async (event) => {
  if (!event.data) return;

  if (event.data.type !== "CACHE_SONGS") return;

  const songs = event.data.songs || [];

  const cache = await caches.open(MUSIC_CACHE);

  let completed = 0;

  for (const song of songs) {
    try {
      const request = new Request(song.file);

      const existing = await cache.match(request);

      if (!existing) {
        const response = await fetch(request);

        if (response.ok) {
          await cache.put(request, response.clone());
        }
      }
    } catch (error) {
      console.warn("Could not cache:", song.file);
    }

    completed++;

    // Send progress back to website
    const clients = await self.clients.matchAll();

    clients.forEach((client) => {
      client.postMessage({
        type: "CACHE_PROGRESS",
        completed,
        total: songs.length,
      });
    });
  }

  // Finished
  const clients = await self.clients.matchAll();

  clients.forEach((client) => {
    client.postMessage({
      type: "CACHE_COMPLETE",
      total: songs.length,
    });
  });
});
