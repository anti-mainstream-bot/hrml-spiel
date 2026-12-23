/* © 2026 Christian Prager (CP). Alle Rechte vorbehalten. */
/* HRML – Start ohne Internet. Immer zuerst frisch aus dem Netz, damit alle dieselbe Version haben.
   Nur wenn das Netz fehlt oder nach 4 Sekunden nicht geantwortet hat, kommt die gespeicherte Fassung. */
'use strict';
const LAGER = 'hrml-2.5', DATEIEN = ['./', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest'];
const frisch = u => fetch(u, { cache: 'no-cache' });

self.addEventListener('install', e => e.waitUntil((async () => {
  const l = await caches.open(LAGER); await Promise.all(DATEIEN.map(async d => { const a = await frisch(d); if (!a.ok) throw new Error(d + ': ' + a.status); await l.put(d, a); })); await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('hrml-') && k !== LAGER) await caches.delete(k); await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url), basis = new URL('./', self.location.href); if (q.method !== 'GET' || u.origin !== basis.origin || !u.pathname.startsWith(basis.pathname)) return;
  const name = u.pathname.slice(basis.pathname.length), datei = name === '' || name === 'index.html' ? './' : name; if (!DATEIEN.includes(datei)) return;
  const netz = (async () => { const a = await frisch(q.url); if (a.ok && !a.redirected) { const l = await caches.open(LAGER); await l.put(datei, a.clone()); } return a; })();
  e.waitUntil(netz.catch(() => { }));
  e.respondWith((async () => {
    const alt = await (await caches.open(LAGER)).match(datei); if (!alt) return netz;
    let uhr; const spaet = new Promise(r => { uhr = setTimeout(r, 4000, alt); });
    try { const a = await Promise.race([netz, spaet]); return a.ok ? a : alt; } catch (x) { return alt; } finally { clearTimeout(uhr); }
  })());
});
