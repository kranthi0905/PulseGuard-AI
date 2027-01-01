const cacheName="pulseguard-web-5";
const files=["./","./index.html","./check.html","./manifest.webmanifest","./icon-192.png","./icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith("pulseguard-web-")&&key!==cacheName)await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!=="GET"||!files.some(f=>new URL(f,self.registration.scope).href===r.url))return;
  e.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    try{
      const result=await fetch(r,{cache:"no-cache"});
      if(result.ok)await cache.put(r,result.clone()).catch(()=>{});
      if(result.ok)return result;
      return await cache.match(r)||result;
    }catch{return await cache.match(r)||Response.error();}
  })());
});
