const V='sb-v2', IMG='img-v1';
const SHELL=['./','index.html','data.js','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil((async()=>{
  const c=await caches.open(V); await c.addAll(SHELL);
  try{const l=await (await fetch('local.json')).json(); await Promise.all(l.map(u=>c.add(u).catch(()=>{})));}catch(_){}
  self.skipWaiting();})());});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  for(const k of await caches.keys()) if(k!==V&&k!==IMG) await caches.delete(k);
  await self.clients.claim();})());});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET') return;
  const u=new URL(r.url);
  if(u.origin===location.origin){
    e.respondWith((async()=>{
      const c=await caches.open(V); const m=await c.match(r,{ignoreSearch:true});
      const net=fetch(r).then(x=>{if(x&&x.ok)c.put(r,x.clone());return x;}).catch(()=>null);
      if(m){e.waitUntil(net);return m;}
      return (await net)||(r.mode==='navigate'?c.match('index.html'):Response.error());})());
    return;
  }
  if(/assets\.tcgdex\.net|fonts\.(googleapis|gstatic)\.com/.test(u.host)){
    e.respondWith((async()=>{
      const c=await caches.open(IMG); const m=await c.match(r); if(m) return m;
      try{const x=await fetch(r); if(x&&(x.ok||x.type==='opaque')) c.put(r,x.clone()); return x;}catch(_){return Response.error();}})());
  }
});
