/* Service worker Nguyên Đạo Apps: trang chủ mở được khi mất mạng, tự lấy bản mới.
   Chỉ phục vụ trang chủ và ảnh của trang chủ; app trong thư mục con tự lo phần của mình. */
const CACHE='dp-home-20270101v6100';
const CORE=['./','./manifest.webmanifest','./icon-192.png','./icon-512.png','./mo-app.webp','./thanh-toan/gia.json','./thanh-toan/hook.js','./bao-tri.js','./admin.js'];
const ROOT=new URL('./',self.location).pathname;
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('dp-home-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const put=(k,res)=>{if(res&&(res.status===200||res.type==='opaque')){const cp=res.clone();return caches.open(CACHE).then(c=>c.put(k,cp)).catch(()=>{})}};
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.host)){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{put(r,res);return res})));return}
 if(u.origin!==location.origin||!u.pathname.startsWith(ROOT))return;
 const p=u.pathname.slice(ROOT.length);
 if(p==='trang-thai.json'||p==='version.json')return;            /* luôn lấy trực tiếp */
 if(p.startsWith('assets/shots/')){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{put(r,res);return res})));return}
 if(/^(icon|manifest)-rieng[a-z0-9-]*\.(png|webmanifest)$/.test(p)){e.respondWith(caches.open('dp-icon-rieng').then(c=>c.match(ROOT+p)).then(m=>m||Response.error()));return}  /* ảnh khách tự tải lên, chỉ có trên máy khách */
 const home=p===''||p==='index.html';
 if(!home&&!/^(manifest(-[a-z]+)?\.webmanifest|icon-[a-z0-9-]+\.png|mo-app(-[a-z]+)?\.webp|cafe-qr\.png|bao-tri\.js|admin\.js|thanh-toan\/(gia\.json|hook\.js))$/.test(p))return;
 const key=home?ROOT:u.pathname;
 e.respondWith(fetch(r).then(res=>{put(key,res);return res}).catch(()=>caches.match(key).then(m=>m||Response.error())));
});
