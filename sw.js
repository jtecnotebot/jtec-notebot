const CACHE="jtec-v2";
const FB="https://www.gstatic.com/firebasejs/12.18.0/firebase-";
const SHELL=["./","index.html","manifest.json","icon-192.png","icon-512.png",
"js/public.js","js/icons.js","js/extras.js","js/firebase.js","js/firebase-config.js","js/visitors.js",
FB+"app.js",FB+"auth.js",FB+"firestore.js",FB+"storage.js"];
const HOSTS=[location.host,"www.gstatic.com","fonts.googleapis.com","fonts.gstatic.com","lh3.googleusercontent.com","upload.wikimedia.org"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(clients.claim()));
// network first, so updates show up; saved copy when offline
self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!=="GET"||!HOSTS.includes(new URL(r.url).host)) return;
  e.respondWith(fetch(r).then(res=>{
    if(res.ok||res.type==="opaque"){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(r,copy)));}
    return res;
  }).catch(async()=>(await caches.match(r,{ignoreSearch:r.mode==="navigate"}))||Response.error()));
});
