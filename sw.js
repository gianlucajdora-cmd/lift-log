const C='lift-log-v23';
const CORE=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
/* Bring downloaded coach voices over from the previous version before clearing it, so they don't need downloading again */
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  const now=await caches.open(C);
  for(const k of await caches.keys()){if(k===C||!k.startsWith('lift-log'))continue;
    try{const old=await caches.open(k);for(const q of await old.keys())if(/\/voice-[a-z]+\.(json|mp3)$/.test(new URL(q.url).pathname)&&!await now.match(q))await now.put(q,await old.match(q))}catch(x){}
    await caches.delete(k)}
  await self.clients.claim();
})())});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put('index.html',c))}return r}).catch(()=>caches.match('index.html')));return}
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{if((r.ok&&u.origin===location.origin)||u.hostname==='cdn.jsdelivr.net'){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c))}return r}).catch(()=>hit)));
});
