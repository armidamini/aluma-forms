/* forms web app: online → always the newest version from the address (so a change reaches everyone at once);
   offline or a slow network (4 s) → the last copy kept on the phone */
var C = "aluma-forms-v13", FILES = ["./", "./index.html", "./no-measure.html", "./manifest.webmanifest", "./manifest-nm.webmanifest", "./icon-180.png", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(C).then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, { cache: "reload" }); })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== C; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (/\/forms\.json$/.test(u.pathname)) return; // the published catalogue: the page fetches it itself (no-store) and keeps the last good copy
  e.respondWith(caches.open(C).then(function (c) {
    var net = fetch(u.href, { cache: "no-cache", credentials: "same-origin" }).then(function (r) { if (r && r.ok) c.put(e.request, r.clone()); return r; });
    var slow = new Promise(function (res) { setTimeout(res, 4000); }).then(function () { return c.match(e.request, { ignoreSearch: true }); });
    return Promise.race([net, slow]).then(function (r) { return r || net; }).catch(function () {
      return c.match(e.request, { ignoreSearch: true }).then(function (hit) { return hit || net; });
    });
  }));
});
