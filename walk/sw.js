// Stay inside this tour. Store one verified release. Videos are requested only on demand.
const build={"id": "cb48dc04cffe", "assets": ["sky.jpg?v=74ddca1c", "grove.webp?v=8cbaaafd", "turf.webp?v=e9a23816", "front.jpg?v=10e27d2f", "mesh/0-85418b6329.bin", "mesh/1-46b441b6cc.bin", "mesh/2-4606094489.bin", "mesh/3-61420962a6.bin", "mesh/4-120968ea18.bin"], "sizes": [129319, 191422, 379110, 337298, 484022, 484022, 484022, 484022, 484024]};
const group='chencun-walk-shell-';
const base=new URL('./',self.location.href);
const home=new URL('./',base).href;
const assets=build.assets.map(path=>new URL(path,base).href);
const key=group+build.id;
async function validated(url,len,isShell=false){
 for(let i=0;i<2;i++){
  let ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),i?55000:23000);
  try{
   let r=await fetch(url,{cache:i?'reload':'force-cache',signal:ctl.signal});
   if(r.status!==200)continue;
   if(isShell){
    if((await r.clone().text()).includes('content="'+build.id+'" name="shore-version"'))return r;
   }else if((await r.clone().arrayBuffer()).byteLength===len)return r
  }catch{}finally{clearTimeout(timer)}
 }
 throw Error('Could not cache release')
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const entry=await validated(home,0,true);
 const cache=await caches.open(key);
 await cache.put(home,entry);
 for(let i=0;i<assets.length;i++){
  const url=assets[i];
  let r=await caches.match(url);
  if(!r)r=await validated(url,build.sizes[i]);
  await cache.put(url,r)
 }
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const list=await caches.keys();
 await Promise.all(list.filter(k=>k.startsWith(group)&&k!==key).map(k=>caches.delete(k)));
 await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET'||!req.url.startsWith(home))return;
 const url=new URL(req.url);
 const page=req.mode==='navigate'&&(url.pathname===base.pathname||url.pathname===base.pathname+'index.html');
 if(page){
  e.respondWith((async()=>{
   const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),6500);
   try{
    const r=await fetch(req,{signal:ctl.signal});
    if(r.ok){clearTimeout(timer);return r}
   }catch{}finally{clearTimeout(timer)}
   return (await caches.match(home,{cacheName:key}))||fetch(req)
  })());
 }else if(assets.includes(req.url)){
  e.respondWith((async()=>{
   const stored=await caches.match(req,{cacheName:key});
   return stored||fetch(req)
  })())
 }
});
