// A versioned shell keeps repeat visits local. All panorama keys are scoped to this tour.
const shell='chencun-waterfront-shell-v2',assetStore='chencun-waterfront-tiles-v2';
const home=new URL('./',self.location.href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(shell);
 const current=async res=>res.ok&&(await res.clone().text()).includes('name="tour-version" content="2"');
 let page=await fetch(home,{cache:'force-cache'});
 if(!await current(page)){
  page=await fetch(new URL('?v=2',home),{cache:'reload'});
  if(!await current(page))throw Error('Version mismatch')
 }
 await cache.put(home,page);
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>/^chencun-waterfront-(tiles|shell)-v\d+$/.test(k)&&k!==assetStore&&k!==shell).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==home.origin)return;
 const page=req.mode==='navigate'&&(url.pathname===home.pathname||url.pathname===home.pathname+'index.html');
 const thumb=url.pathname.startsWith(home.pathname+'v/t')&&url.pathname.endsWith('.jpg');
 if(!page&&!thumb)return;
 if(page&&(req.cache==='reload'||(url.searchParams.has('v')&&url.searchParams.get('v')!=='2'))&&self.navigator.onLine)return;
 event.respondWith((async()=>{
  let cache;
  try{
   cache=await caches.open(shell);
   const found=await cache.match(page?home:req);
   if(found)return found;
  }catch{}
  const res=await fetch(req);
  if(res.status===200&&cache)await cache.put(page?home:req,res.clone()).catch(()=>{});
  return res;
 })());
});
