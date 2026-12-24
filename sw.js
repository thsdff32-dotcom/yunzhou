// 每次发布仍使用相同的文件名。条件请求检查变化，完成整套校验后才切换快照。
const paths=['index.html','game.css','three.min.js','rules.js','render.js','world.js','app.js','controls.js','manifest.webmanifest','icon192.png','icon512.png']
const url=p=>new URL(p,self.registration.scope).href
const prefix='yunzhou-iron:'+self.registration.scope,meta=prefix+':index',head=url('_active')
const versionURL=v=>prefix+':snapshot:'+v
let running=null
async function current(){let r=await (await caches.open(meta)).match(head);return r?await r.json():null}
async function digest(r){
 let d=await crypto.subtle.digest('SHA-256',await r.clone().arrayBuffer())
 return Array.from(new Uint8Array(d),x=>x.toString(16).padStart(2,'0')).join('')
}
async function syncFiles(){
 let prev=await current(),old=prev&&await caches.open(versionURL(prev.id))
 let assets=await Promise.all(paths.map(async name=>{
 let u=url(name),cached=old&&await old.match(u),headers={}
 let tag=cached?.headers.get('etag')
 if(tag)headers['If-None-Match']=tag
 let response=await fetch(u,{headers,cache:'no-store',redirect:'error'})
 if(response.status===304&&cached)return [name,cached,prev.sums[name]]
 if(!response.ok||name!=='index.html'&&response.headers.get('content-type')?.includes('text/html'))throw Error(name)
 let hash=await digest(response)
 return [name,cached&&hash===prev.sums[name]?cached:response,hash]
 }))
 let sums=Object.fromEntries(assets.map(([n,r,h])=>[n,h])),id=(await digest(new Response(JSON.stringify(sums)))).slice(0,16)
 if(id===prev?.id)return {id,changed:[]}
 let next=await caches.open(versionURL(id))
 await Promise.all(assets.map(([n,r])=>next.put(url(n),r)))
 let data={id,sums}
 await (await caches.open(meta)).put(head,new Response(JSON.stringify(data)))
 for(let k of await caches.keys())if(k.startsWith(prefix+':snapshot:')&&k!==versionURL(id)&&k!==versionURL(prev?.id))await caches.delete(k)
 let changed=paths.filter(n=>prev?.sums[n]!==sums[n])
 if(prev)for(let c of await self.clients.matchAll({type:'window',includeUncontrolled:true}))if(c.url.startsWith(self.registration.scope))c.postMessage({type:'fresh',id,changed})
 return {id,changed}
}
function syncOnce(){return running??=syncFiles().finally(()=>running=null)}
self.addEventListener('install',e=>e.waitUntil(syncOnce().then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('message',e=>{
 if(e.data?.type==='check')e.waitUntil(syncOnce().then(r=>e.source?.postMessage({type:'checked',...r})).catch(()=>e.source?.postMessage({type:'disconnected'})))
 if(e.data?.type==='revision')e.waitUntil(current().then(r=>e.source?.postMessage({type:'revision',id:r?.id})))
})
self.addEventListener('fetch',e=>{
 let u=new URL(e.request.url)
 if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope))return
 let path=u.pathname.slice(new URL(self.registration.scope).pathname.length)||'index.html'
 if(!paths.includes(path))return
 e.respondWith((async()=>{
 let info=await current()
 let stored=info&&await (await caches.open(versionURL(info.id))).match(url(path))
 return stored||fetch(e.request)
 })())
})
