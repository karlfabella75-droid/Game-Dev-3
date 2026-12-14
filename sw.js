const CACHE = 'brain-dash-v11';
const ASSETS = ['./', './index.html', './style.css', './game.js', './three.min.js', './world3d.js', './sounds.js', './sounds/boost.mp3', './sounds/jump.mp3', './sounds/slide.mp3', './sounds/coin.mp3', './sounds/correct.mp3', './sounds/wrong.mp3', './sounds/buy.mp3', './sounds/achievement.mp3', './sounds/gameover.mp3', './questions.js', './questions-extra-computer.js', './questions-extra-english-history-geography.js', './questions-extra-filipino.js', './questions-extra-general.js', './questions-extra-math-science.js', './questions-extra-technology-literature.js', './manifest.webmanifest', './icon.svg', './icon-180.png', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './sounds/music.mp3'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))));
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    const copy = response.clone();
    caches.open(CACHE).then(cache => cache.put(event.request, copy));
    return response;
  }).catch(() => caches.match('./index.html'))));
});
