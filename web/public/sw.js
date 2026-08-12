// Minimal, deliberately conservative service worker.
// Its only job is to make Stelzen Lab OS installable as a PWA — it does
// NOT cache or intercept application data, so there's no risk of ever
// serving stale CRM/Brain/Automation content. A real offline strategy
// (precaching the app shell) can be layered in later once the app is
// stable in production.
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  event.respondWith(fetch(event.request));
});
