const C='bbmate-v19';
const ASSETS=['./','./index.html','./style.css','./ui-modes.css','./app.js','./config.js','./manifest.webmanifest','./icons/bbmate.svg'];
const FRESH=['./','./index.html','./style.css','./ui-modes.css','./app.js','./config.js','./manifest.webmanifest','./icons/bbmate.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>(k.startsWith('bbm')||k.startsWith('bbmate'))&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const url=new URL(e.request.url);
  const key=url.pathname==='/'?'./':'.'+url.pathname;
  if(FRESH.includes(key)){
    e.respondWith(fetch(e.request).then(response=>{
      if(response.ok){const copy=response.clone();caches.open(C).then(c=>c.put(e.request,copy))}
      return response;
    }).catch(()=>caches.match(e.request)));
    return;
  }
  e.respondWith(caches.match(e.request).then(cached=>cached||fetch(e.request).then(response=>{
    if(response.ok){const copy=response.clone();caches.open(C).then(c=>c.put(e.request,copy))}
    return response;
  })));
});