const C='bbmate-v101';
const ASSETS=['./','./index.html','./style.css','./ui-modes.css','./skin-original.css','./skin-android.css','./skin-nostalgia.css','./skin-android-2013.css','./app.js','./config.js','./manifest.webmanifest','./icons/bbmate.svg','./assets/bbm/manifest.json','./assets/bbm/android2013/drawable-mdpi-v4.catalog.json','./assets/bbm/android2013/resources.catalog.json'];
const FRESH=['./','./index.html','./style.css','./ui-modes.css','./skin-original.css','./skin-android.css','./skin-nostalgia.css','./skin-android-2013.css','./app.js','./config.js','./manifest.webmanifest','./icons/bbmate.svg','./assets/bbm/manifest.json','./assets/bbm/android2013/drawable-mdpi-v4.catalog.json','./assets/bbm/android2013/resources.catalog.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(async c=>{await c.addAll(ASSETS);try{const r=await fetch('./assets/bbm/manifest.json');if(r.ok){const m=await r.json();const files=Object.values(m.slots||m).filter(v=>typeof v==='string').map(v=>v.startsWith('../')?'./'+v.slice(3):'./assets/bbm/'+v.replace(/^\/+/,''));await Promise.allSettled(files.map(url=>c.add(url)))}}catch{} }).then(()=>self.skipWaiting())));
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