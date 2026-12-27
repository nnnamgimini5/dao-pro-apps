const V='vd21-thuyet-minh-1.0.1';
const PRE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','../../cafe-qr.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(PRE.map(u=>c.add(u).catch(()=>{})))))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('vd21-thuyet-minh-')&&!k.startsWith(V)&&k!=='vd21-thuyet-minh-img').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
const netFirst=async(req,key)=>{const c=await caches.open(V);try{const r=await fetch(req);if(r.ok)c.put(key||req,r.clone());return r}catch(e){const m=await c.match(key||req,{ignoreSearch:true});if(m)return m;throw e}};
const swr=async(req,name)=>{const c=await caches.open(name);const m=await c.match(req);const f=fetch(req).then(r=>{if(r.ok||r.type==='opaque')c.put(req,r.clone());return r}).catch(()=>m);return m||f};
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin===location.origin){
    if(r.mode==='navigate')return e.respondWith(netFirst(r,'index.html').catch(()=>caches.match('index.html')));
    if(/\/du-lieu\/([\w-]+\/)?phim\.json$/.test(u.pathname))return e.respondWith(netFirst(r,u.pathname));
    if(u.pathname.includes('/du-lieu/tap/'))return e.respondWith(swr(r,V+'-tap'));
    return e.respondWith(caches.match(r).then(m=>m||fetch(r)));
  }
  if(u.hostname==='i.ytimg.com')return e.respondWith(swr(r,'vd21-thuyet-minh-img'));
});
