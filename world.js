// 天下版图。旧版记录的胜场也会换成一级属城。
const counties=[
 ['雁门军镇','关隘',-8.4,-3.36,34,12,'据险扼守西北驿路。箭楼互相掩护，先用冲车打开城门。'],
 ['清浦水寨','河港',-7.1,5.2,16,43,'漕粮汇聚的渡口。分两翼投兵，别让重炮覆盖整支队伍。'],
 ['砺锋卫城','铁矿',-.5,-4.5,52,13,'北山出铁，守军甲厚。用投石车压制塔楼，刀盾先行。'],
 ['望江府','商埠',7.7,5.3,27,55,'沿江商道富庶。破墙后以弓弩跟进，优先拔除镇水塔。'],
 ['朔陵都城','都护府',8.3,-3.6,56,48,'雄关多重，守军精锐。集结器械和英雄，分批突破内外两道防线。']
]
function provinces(p){
 if(!Array.isArray(p.domains))p.domains=Array.from({length:5},(_,i)=>p.wins[i]>0?1:0)
 p.domains=Array.from({length:5},(_,i)=>clamp(Math.floor(+p.domains[i]||0),0,3))
}
function tribute(){
 let g=0,f=0,n=0
 for(let i=0;i<5;i++){let l=P.domains[i];if(l){n++;g+=l*counties[i][4];f+=l*counties[i][5]}}
 return [g,f,n]
}
function commanderyResult(f){
 if(f.kind==='map')return
 let i=f.index,l=P.domains[i]
 if(f.kind==='ai'&&f.won){
 P.domains[i]=Math.max(l,1)
 f.decree=l?'稳固 '+counties[i][0]+' 的统治，属城等级保留':'占领 '+counties[i][0]+'　每分钟新增 '+counties[i][4]+' 钱、'+counties[i][5]+' 粮'
 }else if(f.defense&&l){
 if(f.won)f.decree='击退反攻，守住 '+counties[i][0]
 else{P.domains[i]--;f.decree=l===1?counties[i][0]+' 被夺回，税粮停收，可在舆图反攻':counties[i][0]+' 受损，城治降为 '+(l-1)+' 级'}
 }
}
function govCost(i){return [0,480,950][P.domains[i]]||0}
function develop(i){
 let fee=govCost(i)
 if(!fee||P.gold<fee)return notify('铜钱不足或城治已满')
 P.gold-=fee;P.domains[i]++;save();paintPanel();notify(counties[i][0]+' 城治升至 '+P.domains[i]+' 级')
}
let atlas=null,chosen=0,atlasCam,atlasOrbit=.06,atlasTilt=.933,atlasRadius=1,atlasX=0,atlasZ=0,atlasGrab=null,atlasPulse=0,atlasWatch=0
const cityPoints=counties.map(a=>[a[2],a[3]]).concat([[0,2.15]])
const riverX=z=>3.74+1.9*sin(z*.41)+.72*sin(.73*z+.6)
function valley(x,z){
 let dx=abs(riverX(z)-x),d=Math.min(...cityPoints.map(p=>Math.hypot(x-p[0],z-p[1])))
 let h=.42+.17*sin(z*.53+.5)*cos(x*.8)+.12*cos(x*.58-z*.24)
 let field=Math.sin(x*.77+sin(z*.36)*1.8)+cos(z*.81+.5*cos(x))+.76*cos(x*.45+z*.9)
 let hill=Math.max(0,field+.17)*.78*clamp((d-1.95)*.52,0,1)
 h+=hill+.35*hill*cos(x*2.82+.7*sin(z*2.8))*sin(z*1.91)+.04*sin(x*3.8+z*3)
 h=h+( .48-h)*clamp((2.8-d)*1.5,0,1)
 let m=clamp((dx-.47)*1.34,0,1)
 return -.38+(h+.38)*m*m*(3-2*m)
}
function atlasModel(g,x,y,z,s=1,parent=atlas){
 let a=model(g,parent,x,y,z,false);a.scale.setScalar(s);a.receiveShadow=false;return a
}
function createAtlas(){
 let s=atlas=new T.Scene()
 atlasCam=new T.OrthographicCamera(-16,16,9,-9,.15,132)
 s.background=new T.Color(0x919d87);s.fog=new T.Fog(0xc5cbb2,45,75)
 let light=new T.DirectionalLight(0xffe1ae,2.63)
 light.position.set(-11,16,7);s.add(light,new T.HemisphereLight(0xf4f6ff,0xb19d76,1.88))
 let g=new T.PlaneGeometry(78,68,330,290).rotateX(-pi/2),p=g.attributes.position,col=[],v=new T.Color()
 for(let i=0;i<p.count;i++){
 let x=p.getX(i),z=p.getZ(i),h=valley(x,z)
 p.setY(i,h)
 let c=clamp(.46+.29*sin(x*1.37-z*.69)+.13*cos(z*2+x*.4)+.13*cos(x*2.47+z*1.83),0,1)
 v.set(0x687544).lerp(new T.Color(0xb2a865),c)
 if(h<.23)v.lerp(new T.Color(0xc9b178),clamp((.23-h)*5,0,1))
 if(h>.81)v.lerp(new T.Color(0x556551),clamp((h-.81)*2.28,0,1))
 if(h>1.44)v.lerp(new T.Color(0x7b7164),clamp((h-1.44)*1.72,0,1))
 if(h>2.06)v.lerp(new T.Color(0xf1e7cb),clamp((h-2.06)*2.45,0,1))
 v.multiplyScalar(.88+.16*rng()+.12*sin(x*.53+z*.48))
 col.push(v.r,v.g,v.b)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals()
 const reliefTex=canvasTexture(512,512,(c,w,h)=>{
 c.fillStyle='#faf9ed';c.fillRect(0,0,w,h)
 for(let i=0;i<22000;i++){c.fillStyle=choice(['#3a391614','#302b2420','#b8995926']);c.fillRect(rng()*w,rng()*h,rand(1,6),rand(1,5))}
 })
 reliefTex.wrapS=reliefTex.wrapT=T.RepeatWrapping;reliefTex.repeat.set(11,10)
 single(g,new T.MeshLambertMaterial({vertexColors:true,map:reliefTex}),s)
 let water=single(new T.PlaneGeometry(78,68).rotateX(-pi/2),new T.MeshPhongMaterial({color:0x368285,specular:0x98b9ac,shininess:19}),s)
 water.position.y=.022
 let roadPairs=[[5,0],[5,1],[5,2],[5,3],[3,4],[2,4],[0,1],[0,2]],paths=[]
 for(let [i,j] of roadPairs){
 let a=cityPoints[i],b=cityPoints[j],path=[]
 for(let n=0;n<=86;n++){
 let u=n/86,x=a[0]+u*(b[0]-a[0])+.22*sin(u*2*pi),z=a[1]+u*(b[1]-a[1])-.28*sin(u*2*pi)
 path.push(new V(x,Math.max(.16,valley(x,z)+.051),z))
 }
 paths.push(path)
 single(new T.TubeGeometry(new T.CatmullRomCurve3(path),110,.064,5,false),new T.MeshLambertMaterial({color:0xd4ac65}),s)
 }
 let nature=bake('atlas_land',()=>{
 for(let path of paths)for(let i=1;i<path.length;i++){
 let a=path[i],b=path[i-1]
 if(a.y>.19)continue
 let rot=Math.atan2(a.x-b.x,a.z-b.z)
 box(wood,a.x,.196,a.z,.52,.093,.182,0,rot)
 if(i%2===0)for(let v of [-1,1])tube(walnut,a.x+cos(rot)*v*.215,.15,a.z-sin(rot)*v*.215,.025,.45)
 }
 for(let i of [1,3,5]){
 let [x,z]=cityPoints[i],dir=i===3?1:-1
 for(let a=0;a<3;a++)for(let b=0;b<4;b++){
 let u=x+(2.02+a*.62)*dir,v=z+(b-1.5)*.47,h=valley(u,v)
 if(h<.32||h>.81)continue
 box(0x6c5b38,u,h,v,.62,.102,.47)
 for(let n=-2;n<=2;n++)box(b%2?0xb89543:0x798939,u,h+.067,v+n*.085,.55,.067,.065)
 }
 }
 for(let i=0;i<3280;i++){
 let x=rand(-22,22),z=rand(-17,17),h=valley(x,z)
 if(h<.24||h>1.6||cityPoints.some(([a,b])=>Math.hypot(x-a,z-b)<1.83)||sin(x*1.84)+cos(z*2.21)+sin(x*.64-z*.43)<.4||paths.some(path=>path.some(a=>abs(a.x-x)<.21&&abs(a.z-z)<.21)))continue
 let r=rand(.11,.29),c=choice([0x274831,0x344e32,0x46643c,0x4f6337,0x6a693d])
 tube(c,x,h+r*.4,z,r,2.88*r,.007,5);tube(c,x,h+1.43*r,z,r*.76,2.5*r,.002,5)
 }
 for(let i=0;i<350;i++){
 let z=rand(-21,21),x=riverX(z)+rand(-.73,.73)
 box(0x78b4a8,x,.033,z,.025,.006,rand(.085,.39),0,Math.atan(.75*cos(.41*z)+.53*cos(.73*z+.6)))
 }
 })
 atlasModel(nature,0,0,0)
 s.userData.cities=[]
 for(let i=0;i<6;i++){
 let [x,z]=cityPoints[i],home=i===5,root=new T.Group()
 root.position.set(x,.49,z);s.add(root)
 root.rotation.y=[-.23,.14,.32,-.25,.12,.05][i]
 let shade=single(new T.PlaneGeometry(5.1,5.1).rotateX(-pi/2),new T.MeshBasicMaterial({map:shadeTex,transparent:true,depthWrite:false}),root)
 shade.position.set(.25,.031,-.25)
 let courtyard=single(new T.PlaneGeometry(2.25,2.25).rotateX(-pi/2),new T.MeshLambertMaterial({color:[0x837c6c,0x907654,0x686967,0xba9866,0x938773,0xc2ae8d][i]}),root);courtyard.position.y=.04
 let ring=single(new T.RingGeometry(1.68,1.757,64).rotateX(-pi/2),lightMat(0xffcd67),root)
 ring.position.y=.073
 let ground=single(new T.CylinderGeometry(1.59,1.69,.23,12),new T.MeshLambertMaterial({color:0x978054}),root);ground.position.y=-.094
 atlasModel(bake('atlasFort',()=>{
 for(let j of [-1,1]){
 box(wall,j*1.12,.195,0,.14,.38,2.24);box(wall,0,.195,j*1.12,2.24,.38,.14)
 for(let n=-5;n<=5;n++){
 box(stone,n*.212,.416,j*1.12,.14,.091,.164);box(stone,j*1.12,.416,n*.212,.164,.091,.14)
 }
 }
 }),0,.02,0,1,root)
 for(let a of [-1,1])for(let b of [-1,1])atlasModel(houseGeo([[4,9],[4,12],[9,5],[12,4],[7,4],[4,4]][i][+(b>0)]),1.084*a,.04,1.084*b,.34,root)
 atlasModel(houseGeo([7,13,4,0,0,0][i]),0,.058,-.18,[.59,.48,.65,.36,.453,.46][i],root)
 atlasModel(gateGeo(),0,.06,1.224,.457,root)
 for(let j of [-1,1])atlasModel(houseGeo([[5,5],[2,2],[10,9],[1,3],[7,7],[1,3]][i][+(j>0)]),j*.696,.047,.655,.238,root)
 if(i===4)for(let j of [-1,1])atlasModel(houseGeo(4),j*.764,.046,-.59,.254,root)
 if(i===2)for(let j of [-1,1])atlasModel(houseGeo(5),j*.71,.046,-.59,.285,root)
 let mast=single(new T.CylinderGeometry(.026,.039,1.53,6),new T.MeshLambertMaterial({color:0x4b3523}),root);mast.position.set(-1.01,1.178,-.75)
 let pennant=single(new T.PlaneGeometry(.7,.4,6,1),new T.MeshLambertMaterial({side:T.DoubleSide}),root);pennant.position.set(-.65,1.72,-.75)
 s.userData.cities.push({root,pennant,ring,x,z})
 }
 s.userData.boats=[]
 for(let i=0;i<4;i++){
 let ship=atlasModel(bake('boat',()=>{box(wood,0,.055,0,.23,.125,.66);rod(walnut,[0,0,0],[0,.71,0],.018);face(sand,[-.21,.18,0],[.19,.18,0],[0,.67,0])}),0,.06,0)
 s.userData.boats.push(ship)
 }
}
function atlasOpen(){
 if(!atlas)createAtlas()
 if(!modal||modal!=='atlas')atlasReset()
 release();expTab=0;modal='atlas'
 document.body.classList.add('atlasMode')
 hud.clearRect(0,0,1600,900)
 set('veil','<div id="globe"></div><div id="atlasHead"><h1>山 河 舆 图</h1><span id="provinceCount"></span>'+btn('战役闯关','expedition(1)')+btn('整编军队','trainView()')+btn('返回主城','closeModal()','gold')+'</div><div id="mapPins"></div><section id="province"></section><div id="mapTools">'+btn('↶','rotateAtlas(-1)')+btn('↷','rotateAtlas(1)')+btn('−','atlasZoom(.84)')+btn('＋','atlasZoom(1.18)')+btn('归位','atlasReset()')+'<span>拖动平移　右键环绕　滚轮缩放</span></div>')
 set('mapPins',cityPoints.map((p,i)=>'<button class="pin" id="pin'+i+'" onclick="selectProvince('+i+')"></button>').join(''))
 let input=$('globe')
 input.onpointerdown=e=>{input.setPointerCapture(e.pointerId);atlasGrab={x:e.clientX,y:e.clientY,rot:e.button===2,dist:0}}
 input.onpointermove=e=>{
 let a=atlasGrab;if(!a)return
 let f=32/input.getBoundingClientRect().width/atlasRadius,dx=(e.clientX-a.x),dy=(e.clientY-a.y)
 a.dist+=abs(dx)+abs(dy);a.x=e.clientX;a.y=e.clientY
 if(a.rot){atlasOrbit-=dx*.006;atlasTilt=clamp(atlasTilt+dy*.005,.42,1.38)}
 else{dy/=sin(atlasTilt);atlasX=clamp(atlasX-f*(dx*cos(atlasOrbit)+dy*sin(atlasOrbit)),-11,11);atlasZ=clamp(atlasZ-f*(dy*cos(atlasOrbit)-dx*sin(atlasOrbit)),-10,10)}
 }
 input.onpointerup=e=>{
 let a=atlasGrab;atlasGrab=null;if(!a||a.rot||a.dist>6)return
 let r=input.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height),atlasCam)
 let target=ray.ray.intersectPlane(new T.Plane(new V(0,1,0),-.65),new V());if(!target)return
 let i=cityPoints.findIndex(([x,z])=>Math.hypot(x-target.x,z-target.z)<1.81);if(i>=0)selectProvince(i)
 }
 input.onpointercancel=()=>atlasGrab=null
 input.onwheel=e=>{e.preventDefault();atlasZoom(e.deltaY>0?.91:1.1)}
 paintPanel();drawAtlas(0)
}
function atlasReset(){atlasOrbit=.055;atlasTilt=.948;atlasRadius=1;atlasX=atlasZ=0}
function rotateAtlas(dir){atlasOrbit+=dir*pi/6}
function atlasZoom(z){atlasRadius=clamp(atlasRadius*z,.74,2.32)}
function selectProvince(i){if(i===5)return closeModal();chosen=i;paintPanel()}
function paintPanel(){
 let i=chosen,l=P.domains[i],a=counties[i],r=Math.min(9,2*i+P.wins[i]),[g,f,n]=tribute(),t=fortress(i,r)
 set('provinceCount','属城 '+n+' / 5　·　每分钟 '+g+' 钱　'+f+' 粮')
 for(let j=0;j<6;j++){
 let pin=$('pin'+j),own=j===5||P.domains[j]
 pin.className='pin '+(own?'mine ':'')+(j===i?'target':'')
 pin.innerHTML=(j===5?'◆ 云州城':(own?'◆ ':'⚑ ')+counties[j][0])+'<small>'+(j===5?'主城':own?'属城 '+P.domains[j]+' 级':rivals[j])+'</small>'
 }
 let nav='<div class="line territoryNav">'+btn('‹','selectProvince('+(i+4)%5+')')+'<span>第 '+(i+1)+' 郡 / 五郡</span>'+btn('›','selectProvince('+(i+1)%5+')')+'</div>'
 set('province',nav+'<div class="provinceTitle"><span>'+(l?'已占领 · 城治 '+l+' 级':'敌方 · 难度 '+(r+1))+'</span><h2>'+a[0]+'</h2><small>'+a[1]+'　·　'+rivals[i]+'</small></div><div class="tax"><b>'+(l?'每分钟入库':'占领后每分钟')+'</b><span>铜钱 +'+a[4]*(l||1)+'　粮草 +'+a[5]*(l||1)+'</span></div><p>'+a[6]+'</p><div class="scout">箭楼 '+t.filter(b=>b.k===4).length+'　重炮 '+t.filter(b=>b.k===5).length+'　守军 '+(6+2*r)+'<br>我军待命 '+P.army.reduce((a,b)=>a+b,0)+' 人　士气 '+P.morale+'</div>'+(l?btn(l===3?'城治已满':'增修城治　'+govCost(i)+' 钱','develop('+i+')','green',l===3)+btn('再战 · 军事演练','launch(\'ai\','+i+')'):'<small>先侦察城防。投兵或亲征前可撤回。</small>'+btn('侦察与出征','launch(\'ai\','+i+')','gold'))+'<small id="taxInfo"></small>')
 atlasWatch=0
}
function drawAtlas(dt){
 atlasPulse+=dt;atlasWatch-=dt
 let s=atlas,c=atlasCam,a=atlasOrbit,m=atlasTilt,r=16/atlasRadius
 Object.assign(c,{left:-r,right:r,top:r*9/16,bottom:-r*9/16});c.updateProjectionMatrix()
 let center=new V(atlasX+3.47*cos(a)/atlasRadius,0,atlasZ-3.47*sin(a)/atlasRadius)
 c.position.set(sin(a)*cos(m),sin(m),cos(a)*cos(m)).multiplyScalar(37).add(center);c.lookAt(center);c.updateMatrixWorld()
 s.userData.cities.forEach(({x,z,root,pennant,ring},i)=>{
 let p=new V(x,1.68,z).project(c),u=800+800*p.x,v=450-450*p.y,el=$('pin'+i)
 el.style.left=u+'px';el.style.top=(v-34*atlasRadius)+'px'
 el.style.display=u<57||u>1155||v<122||v>854?'none':'block'
 pennant.material.color.set(i===5||P.domains[i]?0x00716a:0x9f3021)
 pennant.rotation.y=.28*sin(atlasPulse*2+i)
 ring.visible=i===chosen;ring.material.opacity=.74+.25*sin(atlasPulse*3);ring.scale.setScalar(1+.043*sin(atlasPulse*3))
 })
 s.userData.boats.forEach((b,i)=>{let z=(atlasPulse*.29+i*7)%28-14;b.position.set(riverX(z),.06,z);b.rotation.y=Math.atan(.77*cos(.41*z)+.53*cos(.73*z+.6))})
 if(atlasWatch<=0){$('taxInfo').textContent='库存 '+fmt(P.gold)+' 钱　'+fmt(P.food)+' 粮';atlasWatch=.5}
 renderer.render(s,c)
}

provinces(P);offline=Math.min(Math.max(0,(Date.now()-P.when)/1000),3600);economy(offline)
