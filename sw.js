const VERSION='verbomania-pwa-5';
const SCOPE=self.registration.scope;
const CACHE=VERSION+':'+SCOPE;
const ASSETS=['./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(path=>new Request(new URL(path,SCOPE),{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('verbomania-pwa-')&&key.endsWith(':'+SCOPE)&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||!request.url.startsWith(SCOPE))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{
      const response=await fetch(request);
      if(response.ok&&(request.mode==='navigate'||ASSETS.some(path=>new URL(path,SCOPE).href===request.url))){
        const copy=response.clone();
        try{await cache.put(request,copy)}catch{}
      }
      return response;
    }catch{
      return await cache.match(request)||(request.mode==='navigate'?await cache.match(new URL('./index.html',SCOPE).href):null)||Response.error();
    }
  })());
});
