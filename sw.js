// sw.js — Морин давхиа-г интернэтгүй ч нээгддэг апп болгоно (зөвхөн өөрийн файлууд; Firebase-ийн хүсэлтэд хүрэхгүй)
const CACHE = "morin-v70";
const FILES = ["./", "index.html", "admin.html", "js/i18n.js", "lang/en.js", "lang/ru.js", "lang/zh.js", "lang/ko.js", "lang/ja.js", "manifest.webmanifest", "css/style.css", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "img/figure.webp", "img/figure_cls.png", "img/sheep.webp", "img/wolf.webp", "img/eagle.webp", "img/takhi.webp", "img/camel.webp", "img/bear.webp", "img/marmot.webp", "img/crow.webp", "img/vulture.webp", "img/goose.webp", "img/props.webp", "img/city.webp", "img/city2.webp", "img/city3.webp", "img/landmarks.webp", "img/ingot.webp",
  "js/config.js",
  "js/dda.js",
  "js/storage.js",
  "js/events.js",
  "js/render.js",
  "js/audio.js",
  "js/fx.js",
  "js/input.js",
  "js/art.js",
  "js/animals.js",
  "js/objects.js",
  "js/culture.js",
  "js/newyear.js",
  "js/quiz.js",
  "js/extras.js",
  "js/shop.js",
  "js/skins.js",
  "js/progress.js", "js/shine.js", "js/monetize.js", "js/online.js", "js/legend.js", "js/rank.js",
  "js/sprites.js",
  "js/player.js",
  "js/obstacles.js",
  "js/difficulty.js",
  "js/score.js",
  "js/logger.js",
  "js/maps.js",
  "js/countries.js",
  "js/scenery.js",
  "js/surprises.js",
  "js/firebase-config.js",
  "js/firebasedb.js",
  "js/localdb.js",
  "js/account.js",
  "js/game.js",
  "js/ui.js",
  "js/feedback.js",
  "js/hud.js",
  "js/main.js", "js/intro.js"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" }))))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
// Эхлээд сүлжээнээс шинэ хувилбар авч кэшийг шинэчилнэ; интернэт байхгүй бол кэшээс
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => {
    if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
