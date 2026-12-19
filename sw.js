const C='kipro-v3';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 if(u.hostname.indexOf('firestore')>=0||u.hostname.indexOf('googleapis.com')>=0&&u.hostname!=='fonts.googleapis.com'||u.hostname.indexOf('identitytoolkit')>=0)return;
 e.respondWith(fetch(r).then(res=>{if(res&&res.status===200){const c=res.clone();caches.open(C).then(x=>x.put(r,c))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))))});
