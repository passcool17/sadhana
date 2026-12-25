#!/usr/bin/env python3
"""Écrit sw.js avec la liste exacte des fichiers de l’app (sans archive/, docs/, tests/, tools/)."""
import os, json
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
VERSION = 'sadhana-v1.1.0'
sounds = sorted(n[:-4] for n in os.listdir(os.path.join(root, 'audio')) if n.endswith('.mp3') and os.path.getsize(os.path.join(root, 'audio', n)) > 1000)
open(os.path.join(root, 'js', 'data', 'audio.js'), 'w').write('// Généré par tools/build-sw.py : sons présents dans audio/.\nexport const AUDIO = ' + json.dumps(sounds).replace('"', "'") + ';\n')
head = ['./', 'index.html', 'manifest.webmanifest', 'favicon.svg']
files = []
for d in ['css', 'js', 'exercises', 'audio', 'fonts', 'icons', 'media']:
    for base, _, names in os.walk(os.path.join(root, d)):
        files += [os.path.relpath(os.path.join(base, n), root) for n in names]
files = head + sorted(files)
js = r"""// Généré par tools/build-sw.py. Toute l’app est mise en cache : elle marche hors ligne.
const CACHE = '__VERSION__';
const FILES = __FILES__;
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('sadhana-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
// Les lecteurs audio demandent des morceaux (Range) : on les découpe depuis le cache.
async function ranged(request, res) {
  const m = /bytes=(\d+)-(\d*)/.exec(request.headers.get('range') || '');
  if (!m) return res;
  const buf = await res.arrayBuffer();
  const from = +m[1], to = m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(from, to + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Content-Range': 'bytes ' + from + '-' + to + '/' + buf.byteLength, 'Content-Length': String(to - from + 1) } });
}
self.addEventListener('fetch', (e) => {
  const { request } = e;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin || !url.pathname.startsWith(new URL('./', location).pathname)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(url.pathname);
    if (hit) return ranged(request, hit);
    try { return await fetch(request); }
    catch (error) {
      if (request.mode === 'navigate') { const home = await cache.match('./'); if (home) return home; }
      throw error;
    }
  })());
});
"""
open(os.path.join(root, 'sw.js'), 'w').write(js.replace('__VERSION__', VERSION).replace('__FILES__', json.dumps(files, indent=1)))
print(len(files), 'fichiers')
