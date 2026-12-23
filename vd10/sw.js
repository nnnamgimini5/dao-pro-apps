/* VD-10: mở được khi mất mạng, tự cập nhật bản mới */
const CACHE='dp-vd10-1.3.0',CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./lame.min.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('dp-vd10-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('version.json')||r.headers.has('range'))return;
 if(r.mode==='navigate')e.respondWith(fetch(r).then(x=>{if(x.ok){const c=x.clone();caches.open(CACHE).then(k=>k.put('./index.html',c))}return x}).catch(()=>caches.match('./index.html')));
 else e.respondWith(caches.match(r).then(m=>m||fetch(r)))});
