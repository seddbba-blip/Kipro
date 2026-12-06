/* kipro service worker: يجعل التطبيق يعمل بدون إنترنت.
   عند تعديل index.html غيّر رقم V ليتحدّث التطبيق عند المستخدمين. */
var V = 'kipro-v1';
var SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
var CDN = [
  'https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js',
  'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js',
  'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore-compat.js'
];
var HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'www.gstatic.com'];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(V).then(function (c) {
      var jobs = [c.addAll(SHELL)];
      CDN.forEach(function (u) {
        jobs.push(fetch(new Request(u, { mode: 'no-cors' })).then(function (r) { return c.put(u, r); }).catch(function () {}));
      });
      return Promise.all(jobs);
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (ks) {
      return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET') return;
  var u = new URL(r.url);
  var ours = u.origin === location.origin;
  if (!ours && HOSTS.indexOf(u.hostname) < 0) return;   // لا نتدخل في طلبات Firebase نفسها
  e.respondWith(
    caches.match(r, { ignoreSearch: ours }).then(function (hit) {
      var net = fetch(r).then(function (res) {
        if (res && (res.ok || res.type === 'opaque')) {
          var cp = res.clone();
          caches.open(V).then(function (c) { c.put(r, cp); });
        }
        return res;
      }).catch(function () {
        if (hit) return hit;
        if (r.mode === 'navigate') return caches.match('./').then(function (x) { return x || Response.error(); });
        return Response.error();
      });
      return hit || net;
    })
  );
});
