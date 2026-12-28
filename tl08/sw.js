/* Mở được khi mất mạng; trang luôn hỏi bản mới trước, mất mạng mới dùng bản đã lưu */
const CACHE='dp-tl08-3.0.0';
const CORE=['./','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('dp-tl08-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const put=(k,res)=>{if(res&&(res.status===200||res.type==='opaque')){const cp=res.clone();caches.open(CACHE).then(c=>c.put(k,cp)).catch(()=>{})}return res};
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(/\.(json|mp4|bin|zip|dxf|xlsx|docx|csv|txt)$/.test(u.pathname)||r.headers.has('range'))return; /* số phiên bản, giá, video, tệp tải về: luôn lấy thẳng từ mạng */
 if(u.origin===location.origin&&(r.mode==='navigate'||u.pathname.endsWith('.html')||u.pathname.endsWith('/'))){
  const f=r.mode==='navigate'?fetch(u.origin+u.pathname+u.search,{cache:'no-cache',credentials:'same-origin'}):fetch(r);
  e.respondWith(f.then(res=>res.ok?put('./',res):res).catch(()=>caches.match('./')));return}
 if(u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com$/.test(u.host))
  e.respondWith(caches.match(r).then(m=>{const n=fetch(r).then(res=>put(r,res));if(m){n.catch(()=>{});return m}return n}));
});
