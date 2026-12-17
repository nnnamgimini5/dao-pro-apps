/* XD-12: địa chỉ cũ đã hết hạn dùng thử. Xóa bộ nhớ đệm cũ và tự gỡ. */
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('dp-xd12-')).map(k=>caches.delete(k)))).then(()=>self.registration.unregister()).then(()=>self.clients.matchAll({type:'window'})).then(cs=>{cs.forEach(c=>{try{c.navigate(c.url)}catch(_){}})}))});
