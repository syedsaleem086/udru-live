/* Aasaan Urdu - Offline-First Service Worker (Atomic Install + SWR Shell + Safe Quota/LRU + Safari Range) */
const CACHE_NAME = 'aasaan-urdu-v9';
const MEDIA_CACHE = 'aasaan-urdu-media-v5';
const NAV_TIMEOUT_MS = 2200;
const INSTALL_TIMEOUT_MS = 10000;
const MAX_MEDIA_ENTRIES = 160;
const inFlightAudio = new Map();

const CORE_ASSETS = [
  './',
  './manifest.json',
  './privacy.html',
  './css/app.css',
  './js/boot.js',
  './js/data_core.js',
  './js/data_practice.js',
  './js/audio_manifest.js',
  './js/audio.js',
  './js/keyboard.js',
  './js/trace.js',
  './js/app.js',
  './icons/favicon-32.png',
  './icons/apple-touch-icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-192.png',
  './icons/icon-maskable-512.png'
];

function isSameOriginResponse(res) {
  if (!res || !res.url) return true;
  try {
    return new URL(res.url, self.location.origin).origin === self.location.origin;
  } catch {
    return false;
  }
}

function isCacheableResponse(res, pathname, isNav) {
  if (!res || !res.ok || res.status !== 200 || res.type !== 'basic') return false;
  if (!isSameOriginResponse(res)) return false;
  if (res.redirected && !isNav) return false;
  const cc = (res.headers.get('cache-control') || '').toLowerCase();
  if (/\bno-store\b/.test(cc)) return false;
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  const p = String(pathname || '').split('?')[0].toLowerCase();
  const expectHtml = Boolean(
    isNav || p === '.' || p === './' || p.endsWith('/') || p.endsWith('.html') || p.endsWith('.htm')
  );
  if (expectHtml) {
    return ct === '' || ct.includes('text/html');
  }
  if (ct.includes('text/html') || ct.includes('application/xhtml')) return false;
  if (/\.json$/i.test(p)) return ct.includes('json');
  if (/\.(mp3|ogg|wav|m4a|aac)$/i.test(p)) {
    if (ct.includes('text/plain')) return false;
    return ct.includes('audio/') || ct.includes('octet-stream');
  }
  if (/\.(js|mjs)$/i.test(p)) return ct === '' || ct.includes('javascript') || ct.includes('ecmascript');
  if (/\.css$/i.test(p)) return ct === '' || ct.includes('text/css');
  if (/\.(woff2?|ttf|otf)$/i.test(p)) return !ct.includes('text/');
  if (/\.(png|svg|webp|jpe?g|gif|ico)$/i.test(p)) return ct === '' || ct.includes('image/');
  return true;
}

async function cleanResponse(res) {
  if (!res || !res.redirected) return res;
  if (!isSameOriginResponse(res)) {
    return new Response(null, { status: 502, statusText: 'Cross-Origin Redirect Blocked' });
  }
  const headers = new Headers(res.headers);
  headers.delete('content-encoding');
  headers.delete('content-length');
  const body = await res.arrayBuffer();
  return new Response(body, {
    status: res.status,
    statusText: res.statusText,
    headers
  });
}

async function fetchWithTimeout(req, ms, init) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(req, Object.assign({}, init || {}, { signal: ctrl.signal }));
  } finally {
    clearTimeout(timer);
  }
}

async function trimCache(cache, maxEntries) {
  try {
    const keys = await cache.keys();
    if (keys.length <= maxEntries) return;
    const excess = keys.length - maxEntries;
    await Promise.all(keys.slice(0, excess).map((k) => cache.delete(k)));
  } catch {
    // Ignore storage enumeration failures
  }
}

async function safeCachePut(cache, key, res, maxEntries) {
  try {
    await cache.put(key, res);
    if (maxEntries) await trimCache(cache, maxEntries);
  } catch {
    if (maxEntries) {
      try {
        const keys = await cache.keys();
        const drop = Math.max(5, Math.ceil(keys.length * 0.3));
        await Promise.all(keys.slice(0, drop).map((k) => cache.delete(k)));
      } catch {
        // Ignore quota cleanup failure
      }
    }
  }
}

async function fetchAndCacheAudio(cache, canonicalReq, url) {
  const key = canonicalReq.url;
  if (inFlightAudio.has(key)) {
    const shared = await inFlightAudio.get(key);
    return shared ? shared.clone() : null;
  }
  const work = (async () => {
    const netRes = await fetchWithTimeout(canonicalReq, 12000);
    if (isCacheableResponse(netRes, url.pathname, false)) {
      await safeCachePut(cache, canonicalReq, netRes.clone(), MAX_MEDIA_ENTRIES);
      return netRes;
    }
    return netRes;
  })();
  inFlightAudio.set(key, work);
  try {
    const res = await work;
    return res ? res.clone() : null;
  } finally {
    inFlightAudio.delete(key);
  }
}

async function handleAudioRequest(req, url) {
  const cache = await caches.open(MEDIA_CACHE);
  const canonicalReq = new Request(url.href, { method: 'GET' });
  let fullRes = await cache.match(canonicalReq);

  if (fullRes) {
    const cachedCt = (fullRes.headers.get('content-type') || '').toLowerCase();
    if (cachedCt.includes('text/html') || cachedCt.includes('text/plain') || cachedCt.includes('application/xhtml')) {
      await cache.delete(canonicalReq).catch(() => {});
      fullRes = null;
    }
  }

  if (!fullRes) {
    const netRes = await fetchAndCacheAudio(cache, canonicalReq, url);
    if (isCacheableResponse(netRes, url.pathname, false)) {
      fullRes = netRes;
    } else {
      const ct = (netRes && netRes.headers && netRes.headers.get('content-type') || '').toLowerCase();
      if (ct.includes('text/html') || ct.includes('text/plain') || ct.includes('application/xhtml')) {
        return new Response(null, { status: 502, statusText: 'Invalid Audio Response' });
      }
      return cleanResponse(netRes);
    }
  }

  const audioCt = fullRes.headers.get('Content-Type') || 'audio/mpeg';
  const rangeHeader = req.headers.get('range');
  const blob = await fullRes.blob();
  const total = blob.size;

  if (!rangeHeader) {
    return new Response(blob, {
      status: 200,
      statusText: 'OK',
      headers: {
        'Content-Type': audioCt,
        'Accept-Ranges': 'bytes',
        'Content-Length': String(total)
      }
    });
  }

  const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
  if (!match || (match[1] === '' && match[2] === '')) {
    return new Response(null, {
      status: 416,
      statusText: 'Range Not Satisfiable',
      headers: { 'Content-Range': 'bytes */' + total, 'Accept-Ranges': 'bytes' }
    });
  }

  let start;
  let end;
  if (match[1] === '') {
    const suffix = parseInt(match[2], 10);
    if (isNaN(suffix) || suffix <= 0 || total === 0) {
      return new Response(null, {
        status: 416,
        statusText: 'Range Not Satisfiable',
        headers: { 'Content-Range': 'bytes */' + total, 'Accept-Ranges': 'bytes' }
      });
    }
    start = Math.max(0, total - suffix);
    end = total - 1;
  } else {
    start = parseInt(match[1], 10);
    end = match[2] === '' ? total - 1 : Math.min(parseInt(match[2], 10), total - 1);
  }

  if (isNaN(start) || isNaN(end) || start < 0 || start >= total || start > end) {
    return new Response(null, {
      status: 416,
      statusText: 'Range Not Satisfiable',
      headers: { 'Content-Range': 'bytes */' + total, 'Accept-Ranges': 'bytes' }
    });
  }

  const slice = blob.slice(start, end + 1, audioCt);
  return new Response(slice, {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': audioCt,
      'Accept-Ranges': 'bytes',
      'Content-Range': 'bytes ' + start + '-' + end + '/' + total,
      'Content-Length': String(slice.size)
    }
  });
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(
        CORE_ASSETS.map(async (asset) => {
          const res = await fetchWithTimeout(asset, INSTALL_TIMEOUT_MS, { cache: 'no-cache' });
          const isNav = asset === './' || asset.endsWith('/') || asset.endsWith('.html');
          if (!isCacheableResponse(res, asset, isNav)) {
            throw new Error('Uncacheable core asset: ' + asset);
          }
          const clean = await cleanResponse(res);
          await cache.put(asset, clean);
        })
      )
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  const keep = new Set([CACHE_NAME, MEDIA_CACHE]);
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !keep.has(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (req.cache === 'only-if-cached' && req.mode !== 'same-origin') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (/\/(?:api|cdn-cgi)(?:\/|$)/i.test(url.pathname) || req.cache === 'no-store') return;

  if (/\/audio\/[^/]+\.(mp3|ogg|wav|m4a|aac)$/i.test(url.pathname)) {
    event.respondWith(
      handleAudioRequest(req, url).catch(() =>
        new Response(null, { status: 503, statusText: 'Audio Unavailable Offline' })
      )
    );
    return;
  }

  if (url.pathname.includes('/fonts/')) {
    event.respondWith(
      caches.match(req).then(async (hit) => {
        if (hit) return cleanResponse(hit);
        const res = await fetch(req);
        if (isCacheableResponse(res, url.pathname, false)) {
          const cache = await caches.open(MEDIA_CACHE);
          event.waitUntil(safeCachePut(cache, req, res.clone(), MAX_MEDIA_ENTRIES));
        }
        return cleanResponse(res);
      })
    );
    return;
  }

  const isNav = req.mode === 'navigate' || url.pathname.endsWith('/') || /\.html?$/i.test(url.pathname);
  if (!isNav) {
    // Stale-While-Revalidate for versioned static shell assets (CSS, JS, manifest, icons)
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        const hit = await cache.match(req);
        const refresh = fetchWithTimeout(req, 4000)
          .then(async (res) => {
            if (isCacheableResponse(res, url.pathname, false)) {
              const clean = await cleanResponse(res);
              await safeCachePut(cache, req, clean.clone());
              return clean;
            }
            const ct = (res && res.headers && res.headers.get('content-type') || '').toLowerCase();
            if (ct.includes('text/html') || ct.includes('application/xhtml')) {
              return new Response('', { status: 502, statusText: 'Bad Gateway' });
            }
            return isSameOriginResponse(res) ? cleanResponse(res) : null;
          })
          .catch(() => null);

        if (hit) {
          event.waitUntil(refresh);
          return cleanResponse(hit);
        }
        const fresh = await refresh;
        if (fresh) return fresh;
        return new Response('Offline', { status: 503, statusText: 'Service Unavailable' });
      })()
    );
    return;
  }

  // Navigation: Network-First with tight 2.2s timeout + offline shell fallback
  event.respondWith(
    (async () => {
      try {
        const res = await fetchWithTimeout(req, NAV_TIMEOUT_MS);
        if (isCacheableResponse(res, url.pathname, true)) {
          const clean = await cleanResponse(res);
          const cache = await caches.open(CACHE_NAME);
          event.waitUntil(safeCachePut(cache, req, clean.clone()));
          return clean;
        }
        const hit = await caches.match(req);
        if (hit) return await cleanResponse(hit);
        return await cleanResponse(res);
      } catch {
        const hit = await caches.match(req);
        if (hit) return await cleanResponse(hit);
        const fallback = await caches.match('./');
        if (fallback) return await cleanResponse(fallback);
        return new Response('Offline', { status: 503, statusText: 'Service Unavailable' });
      }
    })()
  );
});
