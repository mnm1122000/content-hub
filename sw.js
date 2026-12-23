// Offline copy. The page and the content come from the internet first (4 seconds at most), then from the phone.
const C='content-hub-78d721bc',LIVE='https://raw.githubusercontent.com/mnm1122000/content-hub/content/data.bin',D='hub-live',FILES=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','data.bin'];
self.addEventListener('install',e=>{e.waitUntil(Promise.all([caches.open(C).then(c=>c.addAll(FILES)),caches.open(D).then(c=>c.add(LIVE)).catch(()=>{})]));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('content-hub-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),own=u.origin===location.origin,live=e.request.url===LIVE,font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(e.request.method!=='GET'||!(own||live||font))return;
 const fresh=live||own&&(e.request.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('index.html')||u.pathname.endsWith('data.bin')),name=e.request.mode==='navigate'?'./':e.request;
 e.respondWith(caches.open(live?D:C).then(async c=>{
  const hit=await c.match(name,{ignoreSearch:true}),net=()=>fetch(e.request).then(r=>{if(r.ok||r.type==='opaque')c.put(name,r.clone());return r});
  if(!fresh)return hit||net();if(!hit)return net();
  return Promise.race([net().then(r=>r.ok?r:hit),new Promise(r=>setTimeout(()=>r(hit),4000))]).catch(()=>hit)}))});
