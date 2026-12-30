// Good Boy Bobo B6: claims the gbb6/ folder so the old game's offline cache never serves files here. Stores nothing.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
