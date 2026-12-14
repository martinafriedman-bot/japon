// Offline cache. App shell: network-first (so updates arrive), CDN assets: cache-first, map tiles: cache as you browse.
const V="japon-202612141402";
const SHELL=["./","index.html","data.enc.json","manifest.webmanifest","icon-192.png","icon-180.png",
 "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css","https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>{}))))); self.skipWaiting();});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("japon-")&&k!==V&&k!=="japon-tiles").map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{
 const u=new URL(e.request.url);if(e.request.method!=="GET")return;
 if(u.hostname.endsWith("tile.openstreetmap.org")){e.respondWith(caches.open("japon-tiles").then(async c=>{const hit=await c.match(e.request);if(hit)return hit;try{const r=await fetch(e.request);if(r.ok||r.type==="opaque")c.put(e.request,r.clone());return r;}catch(x){return hit||Response.error();}}));return;}
 if(u.origin===location.origin){e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cl=r.clone();caches.open(V).then(c=>c.put(e.request.url.split("?")[0],cl));}return r;}).catch(()=>caches.match(e.request.url.split("?")[0]).then(r=>r||caches.match("index.html"))));return;}
 if(/fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com/.test(u.hostname)){e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{const cl=r.clone();caches.open(V).then(c=>c.put(e.request,cl));return r;})));}
});
