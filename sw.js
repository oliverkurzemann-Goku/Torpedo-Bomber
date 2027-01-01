const scope = new URL(self.registration.scope);
const cachePrefix = `squadron-offline:${scope.pathname}:`;
const stateCache = cachePrefix + 'state';
const stateURL = new URL('pwa/installed', scope).href;
const sourceURL = new URL('pwa/offline-assets.json', scope).href;
const landingURL = new URL('index.html', scope).href;
const workerURL = new URL('sw.js', scope).href;

let installed;
let download;
let removal;

function installedPack() {
  installed ??= caches.match(stateURL, {cacheName: stateCache})
    .then(async response => {
      if (!response) return null;
      const pack = await response.json();
      return await caches.has(cachePrefix + pack.release) ? pack : null;
    })
    .catch(() => null);
  return installed;
}

async function releaseCache(release) {
  return caches.open(cachePrefix + release);
}

async function removeOldPacks(keep = []) {
  const names = await caches.keys();
  await Promise.all(names.filter(name =>
    name.startsWith(cachePrefix) && name !== stateCache &&
    !keep.some(release => name === cachePrefix + release)
  ).map(name => caches.delete(name)));
}

async function getRelease() {
  const response = await fetch(sourceURL, {cache: 'no-cache'});
  if (!response.ok) throw new Error('Could not load the offline asset list.');
  const pack = await response.json();
  if (!/^[a-f0-9]{20}$/.test(pack.release) || !Array.isArray(pack.files) || !pack.files.length) {
    throw new Error('Invalid offline asset list.');
  }
  return pack;
}

async function saveRelease(pack, notify) {
  const previous = await installedPack();
  if (previous?.release === pack.release) return previous;

  await removeOldPacks([previous?.release, pack.release]);
  const cache = await releaseCache(pack.release);
  const controller = new AbortController();
  const total = pack.files.length;
  let next = 0;
  let completed = 0;

  async function saveFiles() {
    try {
      while (next < total && !controller.signal.aborted) {
        const [file, hash] = pack.files[next++];
        const key = new URL(file, scope);
        if (!key.href.startsWith(scope.href) || key.search || key.hash) {
          throw new Error('Invalid offline asset path.');
        }
        if (!await cache.match(key.href)) {
          const url = new URL(key);
          // Keep the download consistent even while GitHub Pages/CDN is updating.
          url.searchParams.set('offline', hash);
          const response = await fetch(url.href, {
            cache: 'no-store', integrity: 'sha256-' + hash, signal: controller.signal
          });
          if (!response.ok) throw new Error('Could not download ' + file);
          await cache.put(key.href, response);
        }
        notify({progress: ++completed, total});
      }
    } catch (error) {
      controller.abort();
      throw error;
    }
  }

  const results = await Promise.allSettled(Array.from({length: 4}, saveFiles));
  const failed = results.find(result => result.status === 'rejected');
  if (failed) throw failed.reason;

  const ready = {release: pack.release, bytes: pack.bytes};
  // Keep the previous complete download until the new one is fully stored.
  await (await caches.open(stateCache)).put(stateURL, new Response(JSON.stringify(ready)));
  installed = Promise.resolve(ready);
  await removeOldPacks([pack.release]).catch(() => {});
  return ready;
}

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('message', event => {
  const port = event.ports[0];
  if (!port) return;
  event.waitUntil((async () => {
    try {
      switch (event.data?.type) {
        case 'status': {
          const local = await installedPack();
          const remote = await getRelease().catch(() => null);
          port.postMessage({local, remote: remote && {release: remote.release, bytes: remote.bytes}});
          break;
        }
        case 'download': {
          if (removal) await removal;
          if (!download) {
            download = getRelease().then(pack => saveRelease(pack, message => port.postMessage(message)))
              .finally(() => { download = null; });
          }
          port.postMessage({local: await download});
          break;
        }
        case 'remove':
          if (download) throw new Error('A download is in progress.');
          removal ??= (async () => {
            await caches.delete(stateCache);
            installed = Promise.resolve(null);
            await removeOldPacks();
          })().finally(() => { removal = null; });
          await removal;
          port.postMessage({local: null});
          break;
      }
    } catch (error) {
      console.warn('Offline storage:', error);
      port.postMessage({error: true});
    }
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(scope.href) ||
      request.headers.has('range')) return;
  const url = new URL(request.url);
  // Game pages use query parameters for campaign selection and cache busting.
  // Leave them on the navigation URL and match the stored file by path.
  url.search = '';
  if (url.href === sourceURL || url.href === stateURL || url.href === workerURL) return;

  event.respondWith((async () => {
    const local = await installedPack();
    if (local) {
      const key = url.href === scope.href ? landingURL : url.href;
      const response = await caches.match(key, {cacheName: cachePrefix + local.release}).catch(() => null);
      if (response) return response;
    }
    return fetch(request);
  })());
});
