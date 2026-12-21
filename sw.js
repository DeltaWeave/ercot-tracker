const cacheName='presignal-mobile-2',root=new URL('./',self.location.href).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(['./app.webmanifest','./192.png','./512.png','./maskable.png']);
 const response=await fetch('./',{cache:'no-store'});
 if(!response.ok||!(await response.clone().text()).includes('id="flashes"'))throw Error('Incomplete release');
 await cache.put(root,response);await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('presignal-mobile-')&&k!==cacheName)await caches.delete(k);
 await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||!r.url.startsWith(root))return;
 const base=u.origin+u.pathname;
 if(base===root||base===root+'index.html')e.respondWith((async()=>{
 const c=await caches.open(cacheName);
 try{const res=await fetch(r,{cache:'no-store',signal:AbortSignal.timeout(12000)});
 if(!res.ok||!(await res.clone().text()).includes('id="flashes"'))throw Error();
 try{await c.put(root,res.clone())}catch{}
 return res
 }catch{return await c.match(root)||Response.error()}
 })());
 else if(['192.png','512.png','maskable.png','app.webmanifest'].some(k=>root+k===base))e.respondWith(caches.open(cacheName).then(async c=>await c.match(base)||fetch(r)))
});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil((async()=>{
 for(const w of await clients.matchAll({type:'window'}))if(w.url.startsWith(root)){await w.focus();w.postMessage('alerts');return}
 await clients.openWindow(root+'?alerts=1')
})())});

self.addEventListener('push',event=>event.waitUntil((async()=>{
 await self.registration.showNotification('Presignal',{body:'Check your watchlist alerts.',tag:'presignal',renotify:true,icon:root+'192.png'});
 const tabs=await clients.matchAll({type:'window'});
 for(const tab of tabs)if(tab.url.startsWith(root))tab.postMessage('published')
})()));
