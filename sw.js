const C='bbm-nostalgia-v22';
const ASSETS=['./','./index.html','./style.css','./app.js','./config.js','./manifest.webmanifest','./icons/bbm-nostalgia.svg','./assets/bbm/sounds/notification_bbm.wav','./assets/bbm/sounds/beep.ogg','./assets/bbm/icons/ic_launcher.png','./assets/bbm/icons/ic_tab_chats.png','./assets/bbm/icons/ic_tab_contacts.png','./assets/bbm/icons/ic_tab_groups.png','./assets/bbm/icons/ic_tab_updates.png','./assets/bbm/icons/ic_tab_invites.png','./assets/bbm/icons/ic_tab_taboverflow.png'];
const FRESH=['./','./index.html','./style.css','./app.js','./config.js','./manifest.webmanifest','./icons/bbm-nostalgia.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('bbm')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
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