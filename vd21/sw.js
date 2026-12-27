const V='vd21-1.0.0',PRE=['./','index.html','manifest.webmanifest','icon-192.png','../cafe-qr.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>Promise.all(PRE.map(u=>c.add(u).catch(()=>{})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>/^vd21-\d/.test(x)&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
  if(r.mode==='navigate'||u.pathname.endsWith('.json'))return e.respondWith(caches.open(V).then(async c=>{try{const x=await fetch(r);if(x.ok)c.put(r,x.clone());return x}catch(z){const m=await c.match(r,{ignoreSearch:true});if(m)return m;throw z}}));
  e.respondWith(caches.match(r).then(m=>m||fetch(r)))});
