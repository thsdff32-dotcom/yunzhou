let canInstall=null,service=null,freshRelease='',releaseId='',checkedAt=0,lastPanel='',updateInfo='',touchId=null,touchLast=null,touchShowing=false
const touchDevice=matchMedia('(pointer:coarse)').matches,standalone=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true
let appState='正在准备离线资源'
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();canInstall=e;if(modal==='application')appMenu()})
window.addEventListener('appinstalled',()=>{canInstall=null;notify('已添加云州城应用');lastPanel=''})
function safeUpdate(){return !fight&&!trial&&!view&&!edit&&!press&&tool===null&&!selected&&!aid}
function updateApp(){
 if(!safeUpdate())return notify('回到主城并结束布阵后再更新')
 save();if(canSave)location.reload();else notify('存档失败，为避免丢失进度已取消刷新')
}
function appHud(){
 let idle=safeUpdate()&&!modal,txt=idle?freshRelease?'新版就绪 · 保存并更新':standalone()?'应用管理':'安装应用':''
 if(txt!==lastPanel){set('appDock',txt?btn(txt,freshRelease?'updateApp()':'appMenu()',freshRelease?'update':''):'');lastPanel=txt}
 let needed=touchDevice&&!!view&&!modal
 if(needed!==touchShowing){touchShowing=needed;touchBar(needed)}
}
function appMenu(){
 let tip=standalone()?'已在独立窗口运行':location.protocol==='file:'?'请先打开在线版，再进行安装。':canInstall?'点击下方安装按钮，可将游戏加入桌面。':'电脑可用 Chrome 或 Edge 的安装菜单。苹果设备请在 Safari 里点分享，再选“添加到主屏幕”。'
 dialog('application','云州城 · 应用管理','<p>'+tip+'</p><div class="box" id="online">'+appStatus()+'</div><p class="muted">联网后自动检查更新，离线时使用已缓存的版本。<br>更新不会打断战斗。游戏存档仅保存在本机。</p>'+row((canInstall&&!standalone()?btn('安装到桌面','installGame()','green'):'')+btn('检查更新','checkFiles(true)','',!service)+btn('返回','closeModal()'))+'<div id="applyRelease"></div>',800)
 updateStatus()
}
function appStatus(){return appState+(releaseId?'　·　版本 '+releaseId.slice(0,8):'')+(freshRelease?'<br>新版本已下载 '+updateInfo:'')}
function updateStatus(){
 if(modal!=='application')return
 set('online',appStatus());set('applyRelease',freshRelease?'<p>'+btn('保存并启用新版本','updateApp()','gold',!safeUpdate())+'</p>':'')
}
async function installGame(){
 if(!canInstall)return appMenu()
 let p=canInstall;canInstall=null
 try{await p.prompt();await p.userChoice}catch{}
 closeModal()
}
async function checkFiles(manual=false){
 if(!service||(!manual&&Date.now()-checkedAt<90000))return
 checkedAt=Date.now()
 if(!navigator.onLine){appState='当前离线 · 已保留缓存';updateStatus();return}
 if(manual){appState='检查中…';updateStatus();service.update().catch(()=>{})}
 service.active?.postMessage({type:'check'})
}
async function startApp(){
 if(!('serviceWorker' in navigator)||!isSecureContext||location.protocol==='file:'){appState='本地离线版 · 在线版支持安装和检查更新';return}
 navigator.serviceWorker.addEventListener('message',e=>{
 let d=e.data;if(!d)return
 if(d.type==='revision'&&!releaseId){releaseId=d.id||'';appState=navigator.onLine?'离线资源已就绪':'当前离线 · 离线资源已就绪'}
 if(d.type==='fresh'&&d.id!==releaseId){freshRelease=d.id;updateInfo='· '+d.changed.length+' 项';if(safeUpdate())notify('已下载新版，可在主城左下角更新')}
 if(d.type==='checked'){appState='离线资源已就绪';if(!releaseId)releaseId=d.id;if(d.id!==releaseId)freshRelease=d.id;else{freshRelease='';appState+=' · 已是最新'}}
 if(d.type==='disconnected')appState='未能检查更新，稍后自动重试'
 updateStatus()
 })
 try{
 let registration=await navigator.serviceWorker.getRegistration('./')
 if(!registration?.active||registration.scope!==new URL('./',location.href).href)await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
 else if(navigator.onLine)registration.update().catch(()=>{})
 service=await navigator.serviceWorker.ready
 service.active?.postMessage({type:'revision'})
 checkFiles()
 setInterval(()=>{if(!document.hidden)checkFiles()},120000)
 window.addEventListener('online',()=>checkFiles(true))
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkFiles(true);else if(ready)save()})
 }catch{appState='离线资源尚未就绪，请联网后重新打开';updateStatus()}
}
function touchOrbit(e){field.setPointerCapture(e.pointerId);touchId=e.pointerId;touchLast=[e.clientX,e.clientY]}
function touchDrag(e){if(touchId!==e.pointerId||!touchLast)return;yaw-=(e.clientX-touchLast[0])*.009*P.sensitivity;pitch=clamp(pitch-(e.clientY-touchLast[1])*.007*P.sensitivity,-1.32,1.29);touchLast=[e.clientX,e.clientY]}
function touchBar(show){
 let el=$('tapControls')
 if(!show){el.innerHTML='';return}
 el.innerHTML='<div id="stick"><b></b></div><div id="hands">'+[['KeyC','闪避'],['Space','跳跃'],['KeyF',fight&&!fight.defense?'集火':'互动'],['guard','格挡'],[fight?'KeyT':'KeyM',fight?'箭雨':'访民'],['hit','攻击']].map(([k,t])=>'<button data-key="'+k+'" class="'+(k==='hit'?'gold':'')+'">'+t+'</button>').join('')+'</div>'
 let s=$('stick'),id=null
 function moveStick(e){if(id!==e.pointerId)return;let b=s.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5
 keys.KeyA=x<-.13;keys.KeyD=x>.13;keys.KeyW=y<-.13;keys.KeyS=y>.13;keys.ShiftLeft=Math.hypot(x,y)>.45
 s.firstChild.style.transform='translate('+clamp(x*126,-57,57)+'px,'+clamp(y*126,-57,57)+'px)'}
 s.onpointerdown=e=>{s.setPointerCapture(e.pointerId);id=e.pointerId;moveStick(e)}
 s.onpointermove=moveStick;s.onlostpointercapture=()=>{id=null;keys.KeyA=keys.KeyD=keys.KeyW=keys.KeyS=keys.ShiftLeft=false;s.firstChild.style.transform=''}
 for(let a of $('hands').children){
 let code=a.dataset.key
 a.onpointerdown=e=>{a.setPointerCapture(e.pointerId);if(code==='hit'){holdStrike=true;strike()}else if(code==='guard')motion.block=true;else document.dispatchEvent(new KeyboardEvent('keydown',{code}))}
 a.onlostpointercapture=()=>{if(code==='hit')holdStrike=false;else if(code==='guard')motion.block=false;else keys[code]=false}
 }
}
