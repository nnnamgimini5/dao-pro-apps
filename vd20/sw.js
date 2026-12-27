const V='vd20-1.0.1',PRE=['./','index.html','manifest.webmanifest','icon-192.png','../cafe-qr.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>Promise.all(PRE.map(u=>c.add(u).catch(()=>{}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('vd20-')&&x!==V&&x!=='vd20-img').map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
const net=async(req,key)=>{const c=await caches.open(V);try{const r=await fetch(req);if(r.ok)c.put(key,r.clone());return r}catch(e){const m=await c.match(key);if(m)return m;throw e}};
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin===location.origin){if(r.mode==='navigate'||u.pathname.includes('/du-lieu/'))return e.respondWith(net(r,u.pathname));return e.respondWith(caches.match(r).then(m=>m||fetch(r)))}
 if(u.hostname==='i.ytimg.com')e.respondWith(caches.open('vd20-img').then(async c=>{const m=await c.match(r);if(m)return m;const f=await fetch(r);if(f.ok||f.type==='opaque')c.put(r,f.clone());return f}))});
