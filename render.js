const T=THREE,V=T.Vector3,pi=Math.PI,tau=pi*2,{sin,cos,abs}=Math,pt=(x,y)=>({x,y}),art=[]
let seed=191
function rng(){seed=seed*16807%2147483647;return seed/2147483647}
const rand=(a,b)=>a+(b-a)*rng(),choice=a=>a[Math.floor(rng()*a.length)]
const red=0x883626,ver=0x9c3e29,wood=0x815338,walnut=0x492f24,jade=0x406158,ink=0x2f3942,black=0x202227,bronze=0xad8452,gilt=0xd4aa6c,sand=0xd3c1a1,white=0xe1d3b7,stone=0x908e88,steel=0xb1bcc0,wall=0x757472,leather=0x673f2c
const lanternFlux={value:.08};const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.85})
function surface(c){
 return c===0xb3371c||c===0xff5921?5:c===0xc5a87a||c===0xb49a72?6:c===wall||c===stone||c===0x8e8171?1:c===wood||c===walnut||c===red?2:c===bronze||c===gilt||c===steel||c===ink?3:c===leather?4:0
}
function textureSheet(size){
 let d=new Uint8Array(size*size*4)
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
 let x=i/size,y=j/size,t=x+sin(y*12+x*5)*.009+sin(y*32+x*9)*.002,h=y*8,v=x*3+(Math.floor(h)%2)*.5
 let r=rng(),cell=sin(57*Math.floor(v)+35*Math.floor(h))*27
 d.set([160+74*r+cell,188+30*sin(94*t)+17*sin(t*483)+r*20,154+96*r+4*sin(x*293),h%1<.053||v%1<.022?77:h%1<.1?255:201+cell+r*26],4*(j*size+i))
 }
 let a=new T.DataTexture(d,size,size);a.wrapS=a.wrapT=T.RepeatWrapping;a.magFilter=T.LinearFilter;a.minFilter=T.LinearMipmapLinearFilter;a.generateMipmaps=true;a.needsUpdate=true;return a
}
material.map=aged(768)
material.onBeforeCompile=s=>{
 s.uniforms.lamps=lanternFlux;s.vertexShader='attribute float surfaceId; varying float finish;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfinish=surfaceId;')
 s.fragmentShader='uniform float lamps;varying float finish;\n'+s.fragmentShader.replace('#include <map_fragment>', 'vec4 patina=texture2D(map,vMapUv);float pattern=abs(finish-1.)<.1?patina.a*.88+.12*patina.r:abs(finish-2.)<.1?patina.g:finish==3.?(.7+.3*patina.b):finish==4.?patina.r:.44+patina.b*.64;diffuseColor.rgb*=pattern*(.78+.27*texture2D(map,vMapUv*3.14).r);').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(finish>4.5)totalEmissiveRadiance+=(finish>5.5?vec3(.34,.14,.031):vec3(1.42,.29,.042))*lamps;').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=finish==3.?(.23+.28*patina.r):finish==4.?.59:.94;').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=finish==3.?.37:0.;')
}
const primitive={},models={},mat=new T.Matrix4(),quat=new T.Quaternion(),eul=new T.Euler(),vec=new V(),tint=new T.Color()
let batch
function bake(name,make){
 if(models[name])return models[name]
 let old=batch;batch={p:[],c:[],f:[]};make()
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(batch.p,3));g.setAttribute('color',new T.Float32BufferAttribute(batch.c,3));g.computeVertexNormals()
 g.setAttribute('surfaceId',new T.Uint8BufferAttribute(batch.f,1));let a=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(a.count*2)
 for(let i=0;i<a.count;i++){
 let y=a.getY(i),x=a.getX(i),z=a.getZ(i)
 uv[2*i]=(abs(n.getX(i))>.65?z:x)*.97;uv[2*i+1]=y*.94
 if(abs(n.getY(i))>.6){uv[2*i]=x;uv[2*i+1]=z}
 let c=g.attributes.color,shade=.91+.25*Math.min(1,Math.max(0,y*1.8))
 c.setXYZ(i,c.getX(i)*shade,c.getY(i)*shade,c.getZ(i)*shade)
 }
 g.setAttribute('uv',new T.BufferAttribute(uv,2))
 // Compact shared mesh data after generating flat normals
 const nc=new Int8Array(n.array.length),cc=new Uint8Array(n.array.length)
 for(let j=0;j<nc.length;j++){nc[j]=Math.round(n.array[j]*127);cc[j]=Math.min(255,Math.round(g.attributes.color.array[j]*255))}
 g.setAttribute('normal',new T.BufferAttribute(nc,3,true));g.setAttribute('color',new T.BufferAttribute(cc,3,true));g.computeBoundingBox();g.computeBoundingSphere()
 batch=old;models[name]=g;return g
}
function emit(g,c,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
 let a=g.attributes.position,col=g.attributes.color,idx=g.index
 if(c!==null)tint.set(c)
 mat.compose(new V(x,y,z),rx.isQuaternion?rx:quat.setFromEuler(eul.set(rx,ry,rz,'YXZ')),new V(w,h,d))
 for(let j=0;j<(idx?idx.count:a.count);j++){
 let i=idx?idx.getX(j):j;vec.fromBufferAttribute(a,i).applyMatrix4(mat)
 batch.f.push(surface(c));batch.p.push(vec.x,vec.y,vec.z)
 if(col)batch.c.push(col.getX(i),col.getY(i),col.getZ(i))
 else batch.c.push(tint.r,tint.g,tint.b)
 }
}
const box=(c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>emit(primitive.box??=new T.BoxGeometry(),c,x,y,z,w,h,d,rx,ry,rz)
function tube(c,x,y,z,r,h,r2=r,n=8,rx=0,ry=0,rz=0){
 let q=Math.round(r2/r*100)/100,id='c'+n+'_'+q
 emit(primitive[id]??=new T.CylinderGeometry(q,1,1,n),c,x,y,z,r,h,r,rx,ry,rz)
}
function ball(c,x,y,z,w,h=w,d=w,detail=0){emit(primitive['b'+detail]??=new T.IcosahedronGeometry(1,detail),c,x,y,z,w,h,d)}
function rod(c,a,b,r,n=5){
 let p=new V(...a),q=new V(...b),len=p.distanceTo(q);if(len<.0001)return
 let rot=new T.Quaternion().setFromUnitVectors(new V(0,1,0),q.clone().sub(p).normalize())
 tube(c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,len,r,n,rot)
}
function face(c,...pts){tint.set(c);for(let j=1;j<pts.length-1;j++)for(let v of [pts[0],pts[j],pts[j+1]]){batch.f.push(surface(c));batch.p.push(...v);batch.c.push(tint.r,tint.g,tint.b)}}
function model(g,p,x=0,y=0,z=0,shadow=true){
 let m=new T.Mesh(g,material);if(p)p.add(m);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;return m
}
function lantern(x,y,z,r){
 tube(0xb3371c,x,y,z,r,r*1.55,r,10);tube(0xff5921,x,y,z,r*.82,r*1.92,r*.82)
 for(let j of [-1,1])tube(gilt,x,y+r*j,z,r*.54,r*.24);for(let i=0;i<6;i++)tube(0xffba50,x+r*sin(i*pi/3),y,z+r*cos(i*pi/3),.004,r*1.48,.004,4)
 tube(red,x,y-1.62*r,z,.018,r*1.1,.009,5)
}
function roof(y,w,d,h,royal=false,tone=0){
 let tile=royal?[0xa16f34,0x976430,0x99682e]:tone?[0x415553,0x465957,0x3c504f]:[0x37424b,0x414b51,0x303b44]
 let ridge=Math.max(w-d*.77,w*.19),rim=royal?gilt:0x697472
 for(let side=0;side<4;side++){
 let flip=side%2,sign=side<2?1:-1,m=flip?d:w,steps=Math.max(11,Math.round(m*11)),p=(u,t)=>{
 let q=t,edge=h*.29*Math.pow(Math.abs(u),4),a=u*(m*(1-q)+(flip?0:ridge)*q)/2,b=sign*((flip?w:d)*(1-q)+(flip?ridge:0)*q)/2
 return flip?[b,y+h*(.43*q+.57*q*q)+edge*(1-q)**3,a]:[a,y+h*(.43*q+.57*q*q)+edge*(1-q)**3,b]
 }
 for(let j=0;j<steps;j++){
 let u=j/steps*2-1,v=(j+1)/steps*2-1
 for(let k=0;k<4;k++){
 let t=k/4,t1=t+.25
 face(tile[j%3],p(u,t),p(v,t),p(v,t1),p(u,t1))
 if(k<3){
 let a=p(u,t),b=p(u,t1),c=p(u+.22/steps,t1),d=p(u+.22/steps,t)
 a[1]+=.013;b[1]+=.013;face(royal?0xa48153:0x515f63,a,b,c,d)
 }
 if(k===0){let [a,b,c]=p(u,t);ball(rim,a,b-.02,c,.035)}
 }
 let a=p(u,0),b=p(v,0)
 face(wood,a,b,[b[0],b[1]-.085,b[2]],[a[0],a[1]-.085,a[2]])
 rod(rim,a,b,.026,4)
 }
 for(let j=0;j<4;j++)rod(rim,p(1,j/4),p(1,(j+1)/4),.045)
 let [x,ey,z]=p(1,0)
 rod(royal?gilt:rim,[x,ey,z],[x*1.045,ey+.16,z*1.045],.035);ball(gilt,x*1.045,ey+.17,z*1.045,.04)
 for(let i of [.12,.23]){let a=p(1,i);tube(royal?gilt:rim,a[0],a[1]+.074,a[2],.046,.12,.018,5)}
 }
 box(rim,0,y+h,0,ridge+.14,.1,.1)
 for(let i of [-1,1]){let x=i*ridge/2;rod(rim,[x,y+h,0],[x*1.13,y+h+.17,0],.06);ball(gilt,x*1.13,y+h+.18,0,.055)}
}
function hall(y,w,d,h,open=false,rich=false){
 box(wood,0,y+.05,0,w,.12,d)
 if(!open)box(rich?red:0xcbbaa0,0,y+h*.48,0,w*.90,h*.93,d*.86)
 for(let s of [-1,1]){
 for(let j=-2;j<=2;j++){
 let x=j*w*.235,z=d*.45*s
 tube(red,x,y+h/2,z,.047*w**.4,h,.046*w**.4)
 tube(gilt,x,y+.1,z,.067,.07);box(jade,x,y+h-.11,z,.125,.1,.22)
 box(bronze,x,y+h-.052,z,.24,.06,.28)
 if(!open&&j<2){
 let ax=x+.117*w
 box(walnut,ax,y+h*.49,z,w*.19,h*.75,.035)
 box(j===-1||j===0?0x90301e:0xc5a87a,ax,y+h*.55,z+s*.025,w*.155,h*.44,.025)
 for(let l=-1;l<=1;l++)box(wood,ax+l*w*.045,y+h*.55,z+s*.042,.015,h*.46,.018)
 for(let q of [-1,0,1])box(wood,ax,y+h*(.55+q*.105),z+s*.042,w*.17,.017,.017)
 for(let q of [-1,1]){box(gilt,ax,y+h*(.55+q*.23),z+s*.042,w*.17,.012,.018);box(bronze,ax+q*w*.068,y+h*.21,z+s*.042,.012,h*.18,.017)}
 box(bronze,ax,y+h*.21,z+s*.04,.068,.066,.02,0,0,.785)
 box(ink,ax,y+h*.21,z+s*.054,.041,.041,.018,0,0,.785)
 }
 }
 for(let j=-1;j<=1;j++)tube(red,w*.46*s,y+h/2,d*.22*j,.05,h)
 box(jade,0,y+h-.02,d*.46*s,w*1.05,.105,.1)
 box(gilt,0,y+h+.02,d*.46*s,w*1.07,.022,.105)
 box(wood,s*w*.46,y+h-.02,0,.12,.1,d)
 if(!open)for(let m of [-1,1]){
 let z=m*d*.286
 box(walnut,s*w*.456,y+h*.5,z,.03,h*.58,d*.206)
 box(0xb49a72,s*w*.46,y+h*.5,z,.037,h*.52,d*.17)
 for(let v=-1;v<=1;v++)box(walnut,s*w*.469,y+h*.5,z+d*v*.05,.022,h*.58,.016)
 for(let v of [-1,1])box(walnut,s*w*.469,y+h*(.5+v*.105),z,.022,.016,d*.18)
 }
 for(let i=-3;i<=3;i++){
 box(jade,i*w*.138,y+h-.13,s*d*.47,.091,.064,.185)
 box(bronze,i*w*.138,y+h-.082,s*d*.48,.17,.05,.238)
 box(gilt,i*w*.138,y+h-.11,s*(d*.48+.122),.068,.048,.018)
 }
 }
 box(walnut,0,y+h+.02,0,w*1.1,.07,d*1.09)
 for(let j of [-1,1])lantern(w*.4*j,y+h-.23,d*.55,.087)
}
function flag(x,y,z,c=red){
 tube(wood,x,y+.63,z,.022,1.35);ball(gilt,x,y+1.33,z,.05)
 box(c,x+.167,y+.95,z,.32,.56,.018);box(gilt,x+.17,y+1.19,z,.32,.024,.022)
 box(gilt,x+.17,y+.96,z,.15,.15,.022,0,0,.785)
 box(c,x+.17,y+.96,z,.107,.107,.025,0,0,.785)
 for(let i=-2;i<=2;i++){box(gilt,x+.164+i*.058,y+.641,z,.022,.092,.018);box(c,x+.164+i*.058,y+.623,z,.045,.11,.015)}
 box(gilt,x+.17,y+.96,z,.041,.117,.029)
}
function parapet(s,h){
 box(wall,0,h*.5,0,s,h,s)
 box(0x535962,0,.09,0,s+.04,.18,s+.04);box(stone,0,h,0,s+.044,.08,s+.044)
 for(let i of [-1,1])for(let j=-1;j<=1;j++){
 box(stone,j*s/3,h+.12,i*(s/2-.07),s*.195,.22,.16)
 box(stone,i*(s/2-.07),h+.12,j*s/3,.16,.22,s*.195)
 }
}
function houseGeo(k){if(k>=9)return annex(k);return bake('home'+k,()=>{
 let s=B[k][1]
 if(k===8){
 parapet(.998,1.08)
 return}
 box(0x8e8171,0,.055,0,s*.93,.11,s*.92)
 box(0xc7b99d,0,.124,0,s*.92,.044,s*.91)
 if(k===0){
 box(stone,0,.32,-.19,3.58,.43,2.65);box(sand,0,.545,-.19,3.68,.085,2.78)
 for(let j=0;j<6;j++)box(0xd6c7b2,0,.14+.071*j,1.69-.11*j,1.36,.122,.18)
 for(let j of [-1,1]){
 for(let i=0;i<9;i++){
 let x=j*(.75+i*.12);box(white,x,.72,1.14,.05,.36,.06)
 }
 box(white,j*1.24,.846,1.14,1.1,.055,.07)
 flag(j*1.56,.16,1.58)
 }
 hall(.58,3.09,2.08,1.04,false,true);roof(1.69,3.99,2.99,.72,true)
 hall(2.02,2.12,1.47,.76,false,true);roof(2.84,3.16,2.23,.82,true)
 box(ink,0,1.51,1.13,.82,.28,.06)
 }else if(k===1||k===3){
 hall(.15,2.22,1.67,.87,false,k===1);roof(1.09,2.98,2.28,.79,false,k===3)
 for(let i of [-1,1])flag(i*1.18,.15,1.13,k===1?red:jade)
 if(k===3)for(let i=0;i<7;i++)tube(0xe5ab44,.69+i%3*.22,.26+Math.floor(i/3)*.18,1.17,.131,.2,.095)
 else for(let i=0;i<4;i++)rod(steel,[.55+i*.1,.14,1.06],[.67+i*.1,1.13,1.06],.022)
 }else if(k===2){
 hall(.15,1.36,1.28,.66,true);roof(.88,1.93,1.8,.57)
 tube(wall,-.55,.96,-.35,.25,1.77,.16)
 tube(black,-.55,1.88,-.35,.16,.14)
 for(let i=0;i<13;i++)ball(i%3?bronze:gilt,rand(-.54,.5),rand(.16,.35),rand(.18,.57),.16)
 }else if(k===4||k===7){
 parapet(1.33,.78)
 hall(.88,1.28,1.26,k===4?1.13:.76,true)
 roof(k===4?2.05:1.68,1.98,1.96,.6,false,k===7)
 if(k===7){hall(2.04,.86,.86,.48,false);roof(2.6,1.64,1.64,.68,false,true);tube(gilt,0,3.5,0,.06,.57,.012);ball(0x5efcfa,0,3.5,0,.139)}
 else flag(0,2.65,0)
 }else if(k===5){parapet(1.62,.48);tube(wood,0,.72,0,.5,.36,.46)
 tube(black,0,1.07,.19,.22,1.49,.145,12,pi/2-.19)
 for(let i=0;i<4;i++)tube(bronze,0,.99+i*.072,-.35+i*.39,.225-i*.015,.079,.225-i*.015,12,pi/2-.19)
 }else{catapult(0,.14,0,1)}
})}
function catapult(x,y,z,s){
 for(let j of [-1,1]){
 box(wood,x+j*.48*s,y+.14*s,z,.12*s,.17*s,1.62*s)
 for(let t of [-1,1])rod(wood,[x+j*.48*s,y+.17*s,z+.62*s*t],[x+j*.48*s,y+1.15*s,z],.074*s)
 }
 rod(bronze,[x-.62*s,y+1.11*s,z],[x+.62*s,y+1.11*s,z],.08*s)
 rod(wood,[x,y+.56*s,z+.54*s],[x,y+1.98*s,z-.84*s],.09*s)
 ball(ink,x,y+2.02*s,z-.9*s,.24*s)
 box(wood,x,y+.54*s,z+.55*s,.44*s,.41*s,.35*s)
}



const field=$('field'),hud=$('overlay').getContext('2d'),scene=new T.Scene(),ortho=new T.OrthographicCamera(-16,16,9,-9,.1,220),persp=new T.PerspectiveCamera(61,16/9,.025,185)
const renderer=new T.WebGLRenderer({canvas:field,antialias:true,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
let res=1,fr=0,fps=0,lastFps=0,adjusted=0,frameCount=0
function nativeScale(){return clamp(Math.min(innerWidth/1600,innerHeight/900)*devicePixelRatio,.8,1.85)}
function targetScale(){let f=nativeScale();return [.87,Math.max(1.15,Math.min(1.65,f*1.12)),Math.min(2.15,Math.max(1.55,1.28*f))][P.quality]}
function size(){
 let f=Math.min(2,Math.max(1.2,nativeScale()))
 let c=$('overlay')
 if(c.width!==Math.round(1600*f)){c.width=Math.round(1600*f);c.height=Math.round(900*f);hud.setTransform(c.width/1600,0,0,c.height/900,0,0)}
 renderer.setSize(Math.round(1600*res),Math.round(900*res),false);renderer.shadowMap.needsUpdate=true
}
function quality(){P.quality=(P.quality+1)%3;res=targetScale();renderer.shadowMap.enabled=P.quality!==0;size();save()}
res=targetScale();renderer.shadowMap.enabled=P.quality!==0;size()
const sun=new T.DirectionalLight(0xffe2bc,2.27)
sun.position.set(2,23,29);sun.target.position.set(40,0,40)
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:1,far:66});sun.shadow.normalBias=.016;sun.shadow.bias=-.00026
const ambient=new T.HemisphereLight(0xe4f4ff,0xcab591,1.62);scene.add(ambient,sun,sun.target)
scene.background=new T.Color(0xffe9c7);scene.fog=new T.FogExp2(0xe8dec4,.032)
let angle=.51,elevation=.75,view=0,yaw=0,pitch=-.14,cam=ortho,aimSpot=null,eyeShake=0
const ray=new T.Raycaster(),plane=new T.Plane(new V(0,1,0),0),city=new T.Group(),actors=new T.Group(),markers=new T.Group()
scene.add(city,actors,markers)
const lightMat=(c,opacity=1)=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide,transparent:true,opacity,depthWrite:false})
const single=(g,m,p=scene)=>{let a=new T.Mesh(g,m);p.add(a);return a}
function canvasTexture(w,h,fn){let c=document.createElement('canvas');c.width=w;c.height=h;let ctx=c.getContext('2d');fn(ctx,w,h);let a=new T.CanvasTexture(c);a.colorSpace=T.SRGBColorSpace;a.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return a}
const orchard=[];function garden(){
 let tex=canvasTexture(2048,2048,(c,w,h)=>{
 c.fillStyle='#79794d';c.fillRect(0,0,w,h)
 for(let i=0;i<13600;i++){c.fillStyle=choice(['#829f4535','#356a4826','#b4ac6f29','#5f85482b']);c.beginPath();c.arc(rand(0,w),rand(0,w),rand(4,51),0,tau);c.fill()}
 let f=w/90
 for(let i=0;i<17500;i++){
 let a=rng()*90,b=45+sin(a*.32)*.48+rand(-1.22,1.22),s=rand(.08,.49)
 c.fillStyle=choice(['#c2ab8580','#9e865e80','#7a684665','#e4d2aa63'])
 c.fillRect(a*f,b*f,s*f,.08*f);c.fillRect(b*f,a*f,.08*f,s*f)
 }
 c.save();c.translate(f*34,f*34);c.scale(f,f)
 c.fillStyle='#b2a97e';c.fillRect(4.1,4.1,13.8,13.8)
 for(let i=0;i<37;i++)for(let j=0;j<62;j++){
 c.fillStyle=choice(['#bcb499','#c3b99e','#b7b196','#cbc3a6','#b7b19d']);c.fillRect(4.13+i*.37+j%2*.13,4.13+j*.22,.363,.211)}
 for(let i of [3.5,18.5])for(let j of [0,1]){
 c.fillStyle='#cbb1819a';if(j)c.fillRect(3.1,i-.47,15.8,.94);else c.fillRect(i-.47,3.1,.94,15.8)
 }
 for(let i of [0,1]){c.fillStyle='#b8a378';if(i)c.fillRect(9.94,0,1.2,22);else c.fillRect(0,10.04,22,1.2)}
 c.restore();for(let i=0;i<5000;i++){let x=rand(0,90),z=rand(0,90);if(Math.min(abs(x-45),abs(z-45))<rand(.5,1.3)){c.fillStyle=choice(["#aea2866a","#766e5b51","#c4b79c60"]);c.fillRect(x*f,z*f,rand(1,9),rand(1,7))}}
 for(let i=0;i<195000;i++){c.fillStyle=i%2?'#26281d22':'#d6ceae25';c.fillRect(rand(0,w),rand(0,h),rand(.5,2.6),rand(1,3.5))}
 })
 ground=single(new T.PlaneGeometry(90,90),new T.MeshPhongMaterial({shininess:52,specular:0x070707,map:tex}));ground.rotation.x=-pi/2;ground.position.set(40,-.015,40);ground.receiveShadow=true
 let pav=canvasTexture(512,512,(c,w,h)=>{
 c.fillStyle='#726850';c.fillRect(0,0,w,h)
 for(let i=-1;i<8;i++)for(let j=0;j<12;j++){
 let x=64*i+(j%2)*32,y=j*512/12
 c.fillStyle=choice(['#b1a89b','#b5af99','#b9b39f','#c4bba9','#aba797','#aea698'])
 c.fillRect(x+.6,y+.5,62.9,41.6)
 c.fillStyle='#f3e2c377';c.fillRect(x+1,y+1,62,1.5);c.fillRect(x+1,y+1,1,41)
 for(let k=0;k<19;k++){c.fillStyle=k%2?'#54524816':'#fff0de28';c.fillRect(x+rand(2,55),y+rand(2,40),rand(.5,8),rand(.6,2))}
 }
 for(let i=0;i<53000;i++){c.fillStyle=i%2?'#1d1d1930':'#fff8d829';c.fillRect(rng()*w,rng()*h,1,1)}
 })
 pav.wrapS=pav.wrapT=T.RepeatWrapping;pav.repeat.set(4,4)
 pavement=single(new T.PlaneGeometry(13.97,13.97),new T.MeshPhongMaterial({shininess:52,specular:0x070707,map:pav}));pavement.rotation.x=-pi/2;pavement.position.set(40,-.003,40);pavement.receiveShadow=true
 moat=single(new T.PlaneGeometry(350,350),new T.MeshLambertMaterial({color:0x405657,side:T.DoubleSide}));moat.rotation.x=-pi/2;moat.position.set(40,-.23,40)
 let trees=bake('trees',()=>{
 for(let j=0;j<196;j++){
 let a=rand(0,tau),r=rand(41,48)/Math.max(abs(cos(a)),abs(sin(a))),x=40+r*cos(a),z=40+r*sin(a),s=rand(.6,1.92)
 if(abs(x-40)<1.55||abs(z-40)<1.55)continue
 tube(wood,x,s*.48,z,s*.085,s*1.15,s*.047,5)
 if(j%4===0){
 let tone=choice([[0x726844,0x9d893d,0xb19548],[0x704735,0x93452a,0xc16a32],[0x485339,0x50623c,0x737b47]])
 for(let i=0;i<6;i++){
 let ax=x+rand(-.44,.44)*s,az=z+rand(-.44,.44)*s,h=rand(.87,1.48)*s
 if(i<3)rod(wood,[x,.42*s,z],[ax,h,az],.045)
 leaves(tone[i%3],ax,h,az,s*.53)
 }
 }else{
 let c=choice([0x284f40,0x31634a,0x4d7447,0x315d4f])
 for(let k=0;k<9;k++){
 let a=k*2.4,r=(.59-k*.046)*s,q=(.63+k*.168)*s
 rod(wood,[x,q-.17*s,z],[x+cos(a)*r,q,z+sin(a)*r],.016)
 leaves(c,x+cos(a)*r*.61,q,z+sin(a)*r*.61,r*.9)
 }
 }
 }
 for(let j=0;j<340;j++){
 let x=rand(-6,86),z=rand(-6,86),r=Math.max(abs(x-40),abs(z-40))
 if(r<40.25)continue
 let s=r<42?.29:rand(.24,1.4)
 ball(choice([0x53604c,0x565854,0x989581,0x72756d]),x,0,z,s,s*.76,s*.83)
 }
 for(let i=0;i<780;i++){
 let x=rand(-2,82),z=rand(-2,82)
 if(Math.max(abs(x-40),abs(z-40))<8||abs(x-10.5)<.65||abs(z-10.5)<.65)continue
 let h=rand(.02,.073)
 face(choice([0x587143,0xc0b65c,0x93ac43]),[x,0,z],[x+.048,0,z],[x+.077,h,z+.04])
 if(i%10===0)ball(choice([white,0xffc14f,0xe79b9f]),x,h,z,.045,.035,.045)
 }
 })
 model(trees,scene)
 ridgeLand();let ti=0
 for(let [x,z] of [[2.4,6],[3,16.3],[6,19.6],[16.3,19.5],[19.2,7.3],[8,2.22],[1.25,15],[18.35,2.5]]){
 x+=29;z+=29;let cherry=bake('orchard'+ti++,()=>{tube(walnut,x,.56,z,.092,1.13,.045,6)
 let tone=choice([[0x726844,0x9d893d,0xb19548],[0x704735,0x93452a,0xc16a32],[0x485339,0x50623c,0x737b47]])
 for(let j=0;j<9;j++){
 let ax=x+sin(j*7.7)*.54,az=z+cos(j*7.7)*.54,y=1.35+rand(-.2,.44)
 rod(wood,[x,.67,z],[ax,y,az],.03)
 leaves(tone[j%3],ax,y,az,.47)
 }
 })
 orchard.push({a:model(cherry,scene),x,y:z})
 }
 wildland();skyDome=single(new T.SphereGeometry(131,32,16),new T.ShaderMaterial({uniforms:{haze:{value:new T.Color()},zenith:{value:new T.Color()}},side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 haze,zenith; varying vec3 p;void main(){float t=smoothstep(-.08,.61,normalize(p).y);gl_FragColor=vec4(mix(haze,zenith,t),1.);vec2 q=normalize(p).xz*3./max(.1,normalize(p).y);float f=0.;for(int i=0;i<5;i++){f+=sin(q.x+cos(q.y))*cos(q.y+sin(q.x))*.18;q=mat2(1.61,1.2,-1.2,1.61)*q;}gl_FragColor.rgb=mix(gl_FragColor.rgb,haze,smoothstep(.01,.47,f)*t*.55);}' }));skyDome.position.set(40,0,40)
}
const labelCache=new Map()
function sign(text,w,h){
 let id=text+'|'+w
 if(!labelCache.has(id)){
 let tex=canvasTexture(384,114,(c,a,b)=>{c.fillStyle='#172d31';c.fillRect(0,0,a,b);c.strokeStyle='#eec77b';c.lineWidth=6;c.strokeRect(6,6,a-12,b-12);c.font='bold 78px SimSun';c.fillStyle='#ffe193';c.textAlign='center';c.textBaseline='middle';c.fillText(text,192,63,346)})
 labelCache.set(id,new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex})))
 }
 return labelCache.get(id).clone()
}
function gate(b){return !!b.gate||b.k===14}
function gateGeo(){return bake('gate',()=>{
 for(let j of [-1,1]){box(red,j*.442,.65,0,.115,1.35,.78);box(stone,j*.44,.17,0,.14,.34,.88)}
 box(red,0,1.16,0,1,.26,.7);roof(1.32,1.52,1.24,.48,false,true);lantern(-.39,1,.48,.084);lantern(.39,1,.48,.084)
})}
const built=new Map(),pickables=[]
let stampMap='',ghost=null,drag=null,currentCell=null,press=null,hold=null,drawRange=null
const blockList=()=>fight?fight.blocks:P.base
function syncMap(){
 let list=blockList(),state=list.map(b=>[b.x,b.y,b.k,b.l,b.hp<=0?0:1].join(',')).join(';')
 if(state===stampMap&&built.has(list[0]))return
 stampMap=state;for(let a of orchard)a.a.visible=!fight&&!list.some(b=>distB(a,b)<.45);for(let c of city.children)if(c.isInstancedMesh)c.dispose();city.clear();pickables.length=0;built.clear()
 let wCount=list.filter(b=>b.k===8&&!gate(b)&&!(b.hp<=0)).length
 let walls=new T.InstancedMesh(houseGeo(8),material,wCount||1);walls.count=wCount;walls.castShadow=walls.receiveShadow=true;walls.userData.list=[];city.add(walls);pickables.push(walls)
 let j=0
 for(let b of list){
 let v=mid(b),x=v.x,z=v.y
 if(b.hp<=0){
 model(bake('dust',()=>{for(let i=0;i<18;i++)ball(choice([wood,wall,stone]),rand(-.42,.42),.04,rand(-.42,.42),.13,.1,.1)}),city,x,0,z,false).scale.set(b.s,1,b.s)
 continue
 }
 if(b.k===8&&!gate(b)){
 walls.setMatrixAt(j,mat.makeTranslation(x,0,z));walls.userData.list.push(b);built.set(b,{walls,j:j++});continue
 }
 let m=model(gate(b)?gateGeo():houseGeo(b.k),city,x,0,z)
 m.userData.b=b;built.set(b,m);pickables.push(m)
 m.scale.y=1+.034*(b.l-1)
 if([0,1,2,3,13].includes(b.k)||gate(b)){
 let plaque=sign(gate(b)?fight&&!fight.defense?'守关':'云州':B[b.k][0],b.k===0?.82:.55,b.k===0?.25:.16)
 plaque.position.set(0,[1.51,.944,.74,.944][b.k]||1.17,[1.169,1.014,.794,1.014][b.k]||(b.k===13?1.066:.365));m.add(plaque)
 }
 }
 streets();streamers();renderer.shadowMap.needsUpdate=true
}
const square=single(new T.PlaneGeometry(1,1),lightMat(0x52fcbd,.58),markers),circle=single(new T.RingGeometry(.979,1,80),lightMat(0xffd779,.9),markers)
square.rotation.x=circle.rotation.x=-pi/2
let board=new T.GridHelper(N,N,0xfbd49e,0xefd9a9);board.material.transparent=true;board.material.opacity=.57;board.position.set(40,.028,40);markers.add(board)
function signals(){
 markers.visible=!view;board.visible=edit||tool!==null
 battleOverlay()
 square.visible=circle.visible=false
 if(ghost)ghost.visible=false
 let b=tool!==null&&currentCell?placement(currentCell):selected||inspect||hover
 if(!b?.s||view||b.hp<=0)return
 let p=mid(b);square.visible=true;square.position.set(p.x,.032,p.y);square.scale.set(b.s,b.s,1);square.material.color.set(0xffcc67)
 if(tool!==null&&currentCell){
 let ok=valid(b,P.base,selected)
 square.material.color.set(ok?0x54fcb1:0xff261d)
 if(!ghost||ghost.userData.k!==b.k){
 if(ghost)markers.remove(ghost)
 ghost=model(houseGeo(b.k),markers,0,0,0,false);ghost.userData.k=b.k
 }
 ghost.visible=true;ghost.position.set(p.x,.26,p.y)
 }
 let r=B[b.k][5]
 if(r){circle.visible=true;circle.position.set(p.x,.061,p.y);circle.scale.setScalar(r+.12*b.l)}
}
function safeSpot(p,list=blockList()){
 for(let j=0;j<36;j++)for(let i=0;i<20;i++){
 let x=clamp(p.x+sin(i*.314)*j*.32,.2,79.8),y=clamp(p.y+cos(i*.314)*j*.32,.2,79.8)
 if(!list.some(b=>!(b.hp<=0)&&distB({x,y},b)<.19))return {x,y}
 }
 return {x:.4,y:.4}
}
function camera(){
 cam=view?persp:ortho
 scene.fog.density=view?.038:.004
 if(!view){
 let w=17.4/zoom
 Object.assign(ortho,{left:-w,right:w,top:w*9/16,bottom:-w*9/16});ortho.updateProjectionMatrix()
 let c=new V(40+cx,.34,40+cy)
 cam.position.set(sin(angle)*cos(elevation),sin(elevation),cos(angle)*cos(elevation)).multiplyScalar(clamp(46/zoom,49,88)).add(c);cam.lookAt(c)
 }else{
 let u=person(),height=.639*walkingScale+(u.alt||0)+(u.moving?.006*sin(u.walk*2):0)
 let head=new V(u.x,height,u.y)
 let dir=new V(-sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch))
 if(view===3){
 let len=follow
 ray.set(head,dir.clone().negate());ray.far=len
 let hits=ray.intersectObjects(pickables,false);if(hits.length)len=Math.max(.1,hits[0].distance-.19)
 armLength=len<armLength?len:armLength+(len-armLength)*(1-Math.exp(-glide*11));len=armLength;ray.far=Infinity;cam.position.copy(head).addScaledVector(dir,-len);cam.position.y=Math.max(.28,cam.position.y+.185)
 if(playerRig)playerRig.visible=len>.55
 let shift=.239*Math.min(1,len/1.15)
 cam.position.x+=cos(yaw)*shift;cam.position.z-=sin(yaw)*shift
 cam.lookAt(cam.position.clone().add(dir))
 }else{cam.position.copy(head);cam.lookAt(head.clone().add(dir));if(playerRig)playerRig.visible=false}
 if(eyeShake>0)cam.rotation.z+=sin(elapsed*60)*eyeShake*.037
 }
 smoothView();cam.updateMatrixWorld()
}
function mouseRay(e){
 let b=field.getBoundingClientRect()
 ray.setFromCamera(new T.Vector2(2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height),cam)
 let q=ray.ray.intersectPlane(plane,new V())
 return q?pt(q.x,q.z):null
}
function hitModel(){
 let h=ray.intersectObjects(pickables,false)[0]
 return h?(h.object.userData.b||h.object.userData.list[h.instanceId]):null
}
function project(p,h=0){let v=new V(p.x,h,p.y).project(cam);return v.z>1||v.z< -1?null:pt(800+800*v.x,450-450*v.y)}



const swatches=[0x943622,0x316055,0x694032,0x30467b,0x73302b,0xcacbc0,0xbb3222,0x447fb2,0x1a6554,0x825127,0x346257,wood,wood,wood,0xb1301d,0x5a8278,0x936134,0xc85141,0x354c67,0x796270,0x557341,0x8e8b70]
function blade(w){
 return bake('weapon'+w,()=>{
 if(w===1||w===5){
 let r=w===1?.035:.022
 rod(wood,[0,-.22,0],[0,.57,0],r*.48);tube(gilt,0,.568,0,r,.07)
 tube(steel,0,.712,0,r*1.2,.245,0,5)
 if(w===5)box(red,0,.5,.06,.015,.1,.13)
 }else if(w===2){
 for(let i=-1;i<=1;i+=2){
 rod(bronze,[0,0,0],[0,.23*i,.053],.016)
 rod(wood,[0,.23*i,.053],[0,.34*i,-.082],.012)}
 rod(sand,[0,-.34,-.082],[0,.34,-.082],.003)
 rod(steel,[0,0,-.11],[0,0,.33],.009)
 }else if(w===3){
 box(wood,0,0,.12,.052,.063,.57)
 box(black,0,.035,.22,.038,.03,.36)
 for(let i of [-1,1]){
 rod(bronze,[0,.04,.3],[i*.247,.04,.217],.017)
 rod(sand,[i*.247,.04,.217],[0,.04,0],.004)
 }
 }else if(w===4){tube(wood,0,.13,0,.022,.65);box(steel,0,.42,.032,.052,.18,.246);box(gilt,0,.42,0,.07,.21,.043)}
 else{
 tube(walnut,0,-.034,0,.018,.21)
 box(gilt,0,.069,0,.077,.034,.178)
 box(steel,0,.292,.018,.025,.43,.074)
 face(white,[-.013,.08,.055],[-.013,.49,.055],[-.013,.62,.001],[-.013,.08,.03])
 face(steel,[-.012,.48,-.02],[.012,.48,-.02],[.006,.606,-.029],[-.006,.606,-.029]);face(steel,[-.012,.48,-.02],[-.012,.48,.05],[-.006,.606,-.029]);face(steel,[.012,.48,-.02],[.012,.48,.05],[.006,.606,-.029]);rod(white,[.012,.075,.051],[.012,.495,.051],.004)
 ball(gilt,0,-.14,0,.029)
 }
 })
}
function weaponFor(k){return k===14?P.weapon:k===1||k===8?2:k===3||k===9?5:k===10?3:k===2?4:k===5||k===7?1:0}
function personGeo(k,enemy){
 let c=enemy?0x414261:swatches[k],hat=k<11||k===14
 return bake('body'+k+enemy,()=>{
 let armor=hat&&![5,7,8].includes(k),skin=0xcb966e
 tube(c,0,.265,0,.127,.18,.094,9);tube(armor?ink:c,0,.404,0,.093,.18,.124)
 if(armor)for(let i=0;i<3;i++)tube(i===2?bronze:0x475766,0,.364+.043*i,0,.104+i*.006,.027,.108+i*.006,9)
 tube(leather,0,.335,0,.106,.048,.105);box(gilt,0,.335,.107,.041,.039,.013)
 if(armor){
 for(let i=-3;i<=3;i++)for(let j=0;j<4;j++){
 let a=.344*i,h=.36+.029*j,r=.111+.003*j
 box(j===3?bronze:ink,sin(a)*r,h,cos(a)*r,.034,.027,.014,0,a)
 ball(gilt,sin(a)*(r+.01),h+.005,cos(a)*(r+.01),.004)
 }
 }else if(k===21){for(let i of [-1,1])rod(wood,[i*.058,.22,-.104],[i*.058,.746,-.15],.015);box(sand,0,.44,-.126,.114,.321,.038)}
 let first=batch.p.length
 tube(gilt,0,.478,0,.075,.025);tube(skin,0,.505,0,.043,.062)
 for(let i of [-1,1]){
 ball(skin,i*.074,.559,0,.016,.032,.021)
 box(walnut,i*.031,.577,.069,.024,.008,.011)
 box(black,i*.03,.57,.072,.014,.008,.013)
 }
 tube(skin,0,.57,0,.062,.143,.084,18);ball(skin,0,.533,.024,.058,.047,.049,1)
 ball(0xc68e66,0,.55,.075,.013,.024,.015,1);for(let v of [-1,1]){rod(black,[v*.013,.583,.081],[v*.047,.587,.067],.004);ball(black,v*.028,.566,.078,.006,.004,.004)}
 box(walnut,0,.524,.071,.036,.006,.005)
 tube(black,0,.631,-.008,.105,.072,.082,10)
 if(armor&&k!==1){ball(black,0,.506,.05,.048,.026,.032,1);box(walnut,0,.528,.078,.049,.009,.004)}box(black,0,.576,-.066,.153,.14,.047)
 if(armor){
 tube(ink,0,.645,0,.12,.082,.059,16);for(let i=0;i<10;i++){let a=i*tau/10;rod(bronze,[sin(a)*.12,.611,cos(a)*.12],[sin(a)*.059,.682,cos(a)*.059],.004)};tube(gilt,0,.612,0,.119,.019)
 ball(gilt,0,.697,0,.029);rod(red,[0,.69,0],[0,.78,-.07],.019);ball(ver,0,.765,-.101,.041,.033,.067)
 for(let i of [-1,1])box(ink,i*.084,.549,-.025,.029,.128,.094)
 }else{
 ball(black,0,.697,-.045,.051,.062,.055)
 tube(bronze,0,.677,-.045,.059,.019)
 if(k===15||k===20)tube(0xc18a41,0,.692,0,.199,.124,.033,12)
 if(k===17||k===7)box(black,0,.475,-.104,.155,.247,.049)
 }
 for(let j=first;j<batch.p.length;j+=3){batch.p[j]*=.74;batch.p[j+1]=.478+(batch.p[j+1]-.478)*.8;batch.p[j+2]*=.8}
 if(k===4){tube(wood,0,.427,-.15,.082,.21);tube(black,0,.49,-.15,.087,.024)}
 if(k===0)box(red,0,.398,-.13,.175,.256,.035)
 if(!armor)rod(sand,[-.085,.485,.065],[.079,.351,.078],.012)
 })
}
function siege(k){
 let g=new T.Group(),wheels=[]
 model(bake('siege'+k,()=>{
 box(wood,0,.19,0,.53,.1,.89)
 for(let i of [-1,1])box(bronze,i*.236,.26,0,.038,.08,.89)
 if(k===11){
 for(let a of [-1,1])for(let j of [-1,1])box(wood,a*.21,.42,j*.28,.05,.44,.06)
 for(let i of [-1,1])box(leather,i*.156,.67,0,.4,.056,1,0,0,-i*.44)
 }else if(k===12)catapult(0,.2,0,.5)
 else{tube(wood,0,.34,0,.12,.25);box(walnut,0,.47,0,.1,.08,1.11)
 for(let j of [-1,1])for(let i of [-1,1]){
 rod(bronze,[0,.47+j*.04,.28],[i*.55,.47+j*.04,.09],.036)
 rod(sand,[i*.55,.47+j*.04,.09],[0,.47+j*.04,-.36],.009)
 }}
 }),g)
 for(let i of [-1,1])for(let j of [-1,1])wheels.push(model(bake('wheel',()=>{tube(walnut,0,0,0,.173,.061,.173,12,0,0,pi/2);tube(bronze,0,0,0,.057,.086,.057,8,0,0,pi/2);for(let i=0;i<4;i++)box(wood,0,0,0,.068,.303,.025,i*pi/4)}),g,i*.307,.174,j*.26))
 let weapon=model(bake('shot'+k,()=>{if(k===11){tube(wood,0,0,0,.108,1.1,.1,8,pi/2);tube(steel,0,0,.58,.119,.14,.118,8,pi/2)}else if(k===13)tube(steel,0,0,0,.03,1.25,.025,6,pi/2);else ball(stone,0,0,0,.116)}),g,0,k===11?.427:k===12?1.24:.55,0)
 g.userData.animate=(t,m,a)=>{for(let o of wheels)o.rotation.x=t;weapon.position.z=k===12?-.46+a*.77:a*.27}
 return g
}
function rig(k,enemy=false){
 if(k>=11&&k<=13)return siege(k)
 let root=new T.Group(),g=new T.Group();root.add(g);g.scale.set(.82,1.11,.87);root.userData.parts={g}
 let leg=[],shin=[],arm=[],hooves=[],c=enemy?0x414261:swatches[k]
 let torso=model(personGeo(k,enemy),g)
 let cape=k===14||k>=6&&k<=8?model(models['cape'+k]??=lordCloak(k),g,0,.47,-.102):null
 for(let i of [-1,1]){
 let thigh=model(bake('thigh',()=>tube(ink,0,-.059,0,.042,.126,.053,7)),g,i*.057,.25,0)
 leg.push(thigh);shin.push(model(bake('boot',()=>{tube(ink,0,-.055,0,.035,.106,.044);box(walnut,0,-.099,.02,.085,.066,.13);tube(bronze,0,-.026,0,.046,.021)}),thigh,0,-.119,0))
 let limb=model(bake('arm'+c+(k<15),()=>{tube(c,0,-.095,0,.042,.205,.055);tube(leather,0,-.15,0,.047,.077,.051);if(k<15)for(let j=0;j<3;j++)tube(ink,0,-.058+j*.033,0,.068,.029,.063,10);tube(bronze,0,-.176,0,.05,.043);ball(0xe6ab7f,0,-.221,0,.043,.053,.042);ball(c,0,0,0,.064,.06,.072);tube(bronze,0,-.052,0,.065,.014,.069)}),g,i*.128,.453,0)
 arm.push(limb)
 }
 let w=weaponFor(k),sword
 if(k<15&&k!==4){sword=model(blade(w),arm[0],0,-.21,.015);sword.rotation.x=w===2||w===3?1.33:1.48}
 if(k===0||k===6)model(bake('shield',()=>{tube(red,0,0,0,.17,.044,.17,10,pi/2);tube(gilt,0,0,0,.086,.05,.086,10,pi/2)}),arm[1],.041,-.188,.089)
 if(k===3){
 g.position.y=.31
 model(bake('horse',()=>{ball(wood,0,.34,0,.176,.189,.398,1);rod(wood,[0,.35,.23],[0,.626,.367],.111);ball(wood,0,.6,.44,.108,.124,.187);box(red,0,.47,0,.346,.073,.3);box(black,0,.285,-.4,.069,.27,.067,.35)}),root)
 for(let i of [-1,1])for(let j of [-1,1])hooves.push(model(bake('hoof',()=>{tube(wood,0,-.15,0,.036,.302,.052);tube(black,0,-.294,0,.043,.066)}),root,.11*i,.316,j*.23))
 }
 root.userData.animate=(t,m,a,pace=1,u=null)=>{
 let wave=m?sin(t):.04*sin(elapsed*2),swing=m?.63*wave:.04*wave
 g.position.y=(k===3?.31:0)+(m?.021*abs(cos(t)):.007*sin(elapsed*2+pace))
 g.rotation.y=a*.55+.076*wave;torso.rotation.y=-wave*.1
 leg[0].rotation.x=swing-.04;leg[1].rotation.x=-swing-.04
 shin[0].rotation.x=.06+(m?.67*Math.max(0,cos(t)):0)
 shin[1].rotation.x=.06+(m?.67*Math.max(0,-cos(t)):0)
 if(sword&&w===2)sword.rotation.z=a*.76
 arm[0].rotation.x=k<15?-(w===2||w===3?1.28:.58)-swing*.25-a*1.44:-.15-swing*.7
 arm[1].rotation.x=k===0||w===2||w===3?-.89:-.17+swing*.65
 arm[0].rotation.z=-.15-.66*a;arm[1].rotation.z=.12
 if(cape){cape.rotation.x=.27+abs(swing)*.48+sin(elapsed*4)*.052;cape.rotation.z=.047*sin(t*1.4);if(k===14&&view){
 let v=cape.geometry.attributes.position
 for(let j=0;j<v.count;j++){let x=v.getX(j),h=-v.getY(j)/.416;v.setZ(j,.008*sin(83*x)+h*(.02*sin(52*x+elapsed*3)+.038*cos(9*h-elapsed*5)))}
 v.needsUpdate=true;cape.geometry.computeVertexNormals()
 }}
 if(u)pose(u,g,leg,shin,arm,sword,a)
 hooves.forEach((h,i)=>h.rotation.x=(i===0||i===3?1:-1)*swing)
 }
 root.userData.animate(0,false,0);return root
}
function thumbnails(){
 let tmp=new T.Scene(),c=new T.OrthographicCamera(-1,1,1,-1,.01,35),lamp=new T.DirectionalLight(0xffedd1,2.5)
 lamp.position.set(3,5,5);tmp.add(new T.HemisphereLight(0xffffff,0xc5ae96,1.85),lamp)
 renderer.setSize(320,320,false);renderer.setClearColor(0x000000,0)
 for(let i of [...Array(31).keys(),49,50,51,52,53,54]){
 let obj=i>=49?model(houseGeo(i-40)):i<9?model(houseGeo(i)):rig(i-9)
 tmp.add(obj);let box=new T.Box3().setFromObject(obj),v=box.getCenter(new V()),s=box.getSize(new V()),r=Math.max(s.x,s.y,s.z)*(i<9?.73:.65)
 c.position.copy(v).add(new V(i<9?4:-4,i<9?4:1.8,7));c.lookAt(v)
 Object.assign(c,{left:-r,right:r,top:r,bottom:-r});c.updateProjectionMatrix()
 renderer.render(tmp,c);art[i]=field.toDataURL('image/webp',.97);tmp.remove(obj)
 }
 size()
}
const shadeTex=canvasTexture(64,64,(c)=>{let g=c.createRadialGradient(32,32,3,32,32,32);g.addColorStop(0,'rgba(29,17,9,.68)');g.addColorStop(1,'rgba(32,19,12,0)');c.fillStyle=g;c.fillRect(0,0,64,64)})
const footShade=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-pi/2),new T.MeshBasicMaterial({map:shadeTex,transparent:true,depthWrite:false}),640)
footShade.frustumCulled=false;scene.add(footShade)
const rigs=new Map()
let playerRig=null

// 俯视镜头不动时保存地形与城池的颜色和深度，人物仍然参与深度测试。
const cachePlane=new T.Scene(),cacheCamera=new T.Camera()
let backdrop=null,previousKey='',oldState='',cacheReady=false,cacheHits=0
const composite=new T.ShaderMaterial({uniforms:{land:{value:null},depthMap:{value:null}},depthTest:true,depthFunc:T.AlwaysDepth,depthWrite:true,vertexShader:'varying vec2 tc;void main(){tc=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 tc;uniform sampler2D land;uniform sampler2D depthMap;
void main(){
 gl_FragColor=texture2D(land,tc);
 gl_FragDepth=texture2D(depthMap,tc).x;
 #include <colorspace_fragment>
}`})
const screenQuad=new T.Mesh(new T.PlaneGeometry(2,2),composite)
screenQuad.frustumCulled=false;cachePlane.add(screenQuad)
function renderWorld(){
 let key=[stampMap,angle,elevation,zoom,cx,cy,field.width,P.quality].join('|')
 if(view||transition||!renderer.capabilities.isWebGL2||P.quality===2||key!==previousKey||renderer.shadowMap.needsUpdate){
 previousKey=view?'':key;cacheReady=false;renderer.render(scene,cam);return
 }
 let dyn=[rain,mechanisms,dummy,actors,markers,sparkMesh,footShade,...rings],stat=scene.children.filter(c=>!dyn.includes(c)&&!c.isLight&&c!==persp),state=stat.map(i=>i.visible)
 if(!cacheReady){
 if(!backdrop||backdrop.width!==field.width){
 if(backdrop)backdrop.dispose()
 backdrop=new T.WebGLRenderTarget(field.width,field.height,{depthBuffer:true,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 backdrop.texture.colorSpace=T.SRGBColorSpace
 backdrop.depthTexture=new T.DepthTexture(field.width,field.height,T.UnsignedIntType)
 composite.uniforms.land.value=backdrop.texture;composite.uniforms.depthMap.value=backdrop.depthTexture
 }
 let a=dyn.map(o=>o.visible)
 dyn.forEach(o=>o.visible=false)
 renderer.setRenderTarget(backdrop);renderer.render(scene,cam);renderer.setRenderTarget(null)
 dyn.forEach((o,i)=>o.visible=a[i]);cacheReady=true
 }
 let bg=scene.background
 scene.background=null;stat.forEach(o=>o.visible=false)
 renderer.render(cachePlane,cacheCamera);renderer.autoClear=false;renderer.render(scene,cam);renderer.autoClear=true
 stat.forEach((o,i)=>o.visible=state[i]);scene.background=bg;cacheHits++
}


const artB=k=>k<9?k:40+k
function seatModel(x,y,z){
 for(let j of [-1,1]){box(walnut,x+j*.34,y+.097,z,.084,.194,.193);box(wood,x,y+.19,z+j*.053,.94,.047,.101)}
 box(bronze,x,y+.123,z,.76,.048,.055)
}
function annex(k){
 if(k===14)return gateGeo()
 return bake('annex'+k,()=>{
 if(k===9){
 parapet(1.6,1.06)
 for(let i of [-1,1]){rod(wood,[i*.57,1,0],[i*.4,1.65,0],.054);flag(i*.55,1.1,-.53)}
 tube(black,0,1.53,0,.29,.39,.49,12)
 for(let i=0;i<12;i++)rod(wood,[0,1.51,0],[sin(i*2)*.36,1.74+.07*sin(i*4),cos(i*2)*.36],.067)
 for(let i of [-1,1])tube(bronze,0,1.57+i*.132,0,.419+.071*i,.045,.426+.071*i,12)
 }else if(k===10){
 for(let i of [-1,1]){
 box(wood,.42*i,.51,0,.075,1.03,.09)
 rod(walnut,[.43*i,0,.36],[.43*i,.84,0],.05)
 rod(wood,[.43*i,0,-.36],[.43*i,.84,0],.05)
 box(bronze,.42*i,.86,0,.1,.085,.12)
 }for(let i=-1;i<=1;i++){box(wood,0,.61,.19*i,.93,.071,.172);ball(0x66615c,i*.28,.79,0,.148,.155,.184,1)}
 }else if(k===11){
 for(let j=-2;j<=2;j++)for(let i of [-1,1]){
 rod(wood,[j*.2,0,i*.28],[j*.2,.49,-i*.28],.041)
 rod(steel,[j*.2,.49,-i*.28],[j*.2,.59,-i*.41],.024)
 }box(walnut,0,.25,0,1,.094,.083)
 }else if(k===12){
 tube(stone,0,.06,0,.91,.12,.91,6)
 for(let i=0;i<6;i++){
 let x=sin(i*pi/3),z=cos(i*pi/3),X=sin((i+1)*pi/3),Z=cos((i+1)*pi/3)
 tube(red,x*.736,.59,z*.736,.045,.96)
 rod(jade,[x*.736,1,z*.736],[X*.736,1,Z*.736],.06)
 for(let j=0;j<5;j++)face(j%2?ink:0x46535b,[0,1.78,0],[(x+(X-x)*j/5)*1.06,1.13+.08*cos(j*tau/5),(z+(Z-z)*j/5)*1.06],[(x+(X-x)*(j+1)/5)*1.06,1.13+.08*cos((j+1)*tau/5),(z+(Z-z)*(j+1)/5)*1.06])
 rod(stone,[0,1.78,0],[x*1.1,1.24,z*1.1],.036)
 }ball(bronze,0,1.83,0,.07);seatModel(0,.12,-.31);seatModel(0,.12,.34)
 }else if(k===13){
 box(stone,0,.062,0,2.72,.124,2.85);hall(.13,2.39,1.78,.89);roof(1.09,2.93,2.31,.5)
 hall(1.35,1.86,1.47,.76);roof(2.18,2.64,2.05,.69)
 for(let j of [-1,1]){seatModel(.79*j,.13,1.245);lantern(j*1.16,.76,.96,.111)}
 tube(wood,0,.29,1.21,.12,.32);tube(walnut,0,.45,1.21,.29,.055)
 }
 })
}
const mechanisms=new T.Group(),street=[],devices=[]
scene.add(mechanisms)
function streets(){
 mechanisms.clear();street.length=devices.length=0
 for(let b of blockList()){
 if(b.hp<=0||!mechanism(b))continue
 let v=mid(b),g=new T.Group(),o={b,g};mechanisms.add(g);g.position.set(v.x,0,v.y);devices.push(o)
 if(gate(b)){
 if(v.y<40)g.rotation.y=pi
 for(let s of [-1,1]){
 o[s]=model(bake('door'+s,()=>{
 for(let j=0;j<4;j++)box(j%2?red:0x753627,-s*(.05+j*.1),.515,0,.099,1.03,.055)
 for(let j=0;j<4;j++){box(black,-s*.2,.13+j*.247,0,.4,.04,.064);for(let l=0;l<4;l++)ball(bronze,-s*(l*.1+.05),.13+j*.247,.038,.016)}
 }),g,s*.395,0,.23);o[s].rotation.y=b.open?-s*1.53:0
 }
 o.grate=model(bake('grate',()=>{for(let i=-3;i<=3;i++){box(black,i*.106,.53,0,.026,1,.036);tube(steel,i*.106,.053,0,.002,.106,.026,5)}for(let i=1;i<=3;i++)box(black,0,i*.28,0,.82,.043,.046)}),g,0,b.grate?1:0,-.26)
 o.bridge=model(bake('bridge',()=>{for(let j=0;j<11;j++)box(j%2?wood:walnut,0,0,.05+j*.1,.87,.06,.099)
 for(let s of [-1,1])box(black,s*.36,.031,.55,.025,.02,1.11)}),g,0,.034,.47)
 o.bridge.rotation.x=b.bridge?0:-1.49
 }else if(b.k===11){o.stakes=built.get(b);city.remove(o.stakes);mechanisms.add(o.stakes)}
 else if(b.k===9){o.fire=model(bake('bonfire',()=>{for(let i=0;i<12;i++)tube(i%2?0xf58c33:0xffdc81,.22*sin(i*5),.2,.2*cos(i*5),.147,.35+.46*rng(),.005,5)}),g,0,1.85,0)}
 }
 if(fight)return
 for(let [name,x,y,k] of [['街边长凳',17.17,22.96,0],['城防告示',19.55,24.42,1],['井台',21.55,16.33,2]]){
 let p=safeSpot(pt(x+21,y+21));street.push({...p,name,prop:k})
 let g=model(bake('furniture'+k,()=>{
 if(k===0)seatModel(0,0,0)
 if(k===1){box(wood,0,.58,0,.81,.51,.08);box(sand,0,.59,.047,.633,.39,.018)
 for(let j of [-1,1]){box(walnut,j*.37,.4,0,.067,.8,.08);box(ink,0,.88,.093*j,.99,.053,.26,.38*j)}}
 if(k===2){tube(stone,0,.14,0,.363,.28,.36,12);tube(0x274142,0,.281,0,.28,.005,.28,12)
 for(let i of [-1,1])box(wood,.321*i,.58,0,.056,.7,.056)
 rod(wood,[-.43,.84,0],[.43,.84,0],.053);rod(sand,[0,.84,0],[0,.28,0],.012);tube(walnut,0,.38,0,.119,.18,.14)}
 }),city,p.x,0,p.y)
 if(k===1){let label=sign('城防告示',.59,.17);label.position.set(0,.59,.062);g.add(label)}
 }
}
function machinery(dt){
 let a=1-Math.exp(-dt*5)
 for(let o of devices){
 let b=o.b
 if(o.grate){
 for(let s of [-1,1])o[s].rotation.y+=((b.open?-s*1.53:0)-o[s].rotation.y)*a
 o.grate.scale.y+=((b.grate?.07:1)-o.grate.scale.y)*a
 o.grate.position.y=1-o.grate.scale.y
 o.bridge.rotation.x+=((b.bridge?0:-1.49)-o.bridge.rotation.x)*a
 }else if(o.stakes)o.stakes.scale.y+=((b.spikes?1:.097)-o.stakes.scale.y)*a
 else if(o.fire){o.fire.visible=!!b.lit;o.fire.scale.y=1+.28*sin(elapsed*12)}
 }
}
function viewBuilding(){
 let b=selected,k=gate(b)?14:b.k,next={...b,l:b.l+1},ok=b.l<limit(b.k)
 dialog('structure',B[k][0]+' · '+b.l+' 级','<div class="card line"><img style="height:195px;width:235px" src="'+art[artB(k)]+'"><div><h3>占地 '+b.s+' × '+b.s+'　耐久 '+maxHP(b)+(ok?' → '+maxHP(next):'')+'</h3><p>'+B[k][8]+'</p>'+(B[k][5]?'射程 '+(B[k][5]+.12*b.l).toFixed(1)+'　伤害 '+Math.round(B[k][6]*(1+.32*(b.l-1))):'领地坐标　'+b.x+' · '+b.y)+'</div></div><p>'+row(btn('返回','closeModal()')+btn(ok?'升级 · '+price(b)+' 钱':'已达当前上限','closeModal();upgrade()','gold',!ok))+'</p>',790)
}
const soil=textureSheet(256)
function leaves(c,x,y,z,r){
 let n=11
 for(let i=0;i<n;i++){
 let a=rand(-pi,pi),b=rand(.24,.99),v=r*rand(.14,.61),X=x+sin(a)*b*r,Y=y+rand(-.37,.42)*r,Z=z+cos(a)*b*r
 let color=new T.Color(c).multiplyScalar(.61+.72*rng())
 let p=[X,Y+v*.62,Z],d=[X,Y-v*.43,Z]
 for(let j=0;j<5;j++){
 let f=a+j*tau/5,g=f+tau/5,q=[X+cos(f)*v,Y,Z+sin(f)*v],w=[X+cos(g)*v,Y,Z+sin(g)*v]
 face(color,p,q,w);face(color,d,w,q)
 }
 }
}
function ridgeLand(){
 let geom=new T.PlaneGeometry(276,276,246,246).rotateX(-pi/2),pos=geom.attributes.position,colors=[]
 for(let i=0;i<pos.count;i++){
 let x=pos.getX(i),z=pos.getZ(i),r=Math.hypot(x,z),d=clamp((r-60)/18,0,1)
 let h=Math.max(0,6+3.1*sin(x*.27)+3.4*cos(z*.349+x*.14)+sin(z*.62+x*.33)+rng()*1.71)
 pos.setY(i,h*d-.68)
 colors.push(...new T.Color(0x425a4b).lerp(new T.Color(0x8b8a74),h/18).toArray())
 }
 geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));geom.computeVertexNormals()
 let a=single(geom,new T.MeshLambertMaterial({vertexColors:true}));a.position.set(40,0,40)
}

const pools=new Map(),templates=new Map(),instanceRoot=new T.Group()
actors.add(instanceRoot)
const mediumMat=material.clone(),farMat=new T.MeshLambertMaterial({vertexColors:true})
mediumMat.map=textureSheet(64);mediumMat.onBeforeCompile=material.onBeforeCompile
let aid=null
function finishAid(){aid=null}
function afterBattle(){
 closeModal();exitWalk();paused=false;speed=1;hold=null
 let saved=fight.bodies.filter(b=>b.saved)
 if(!saved.length)return result()
 aid={t:0,saved};let center=saved[0];cx=center.x-40;cy=center.y-40;zoom=1.39;angle=.42;elevation=.68
 for(let b of saved){b.from=pt(b.x,b.y);b.yaw=pi}
 lastUi=''
}
function updateAid(dt){
 let a=aid;a.t+=dt
 for(let b of a.saved){b.y=b.from.y+Math.max(0,a.t-.72)*.56;b.alt=Math.min(.26,a.t*.39)}
 if(a.t>3.65){finishAid();result()}
}
function simplified(k,enemy,lod){
 let g=new T.Group(),c=enemy?0x474359:swatches[k],cart=k>=11&&k<=13
 let body=model(bake('simple'+[k,enemy,lod],()=>{
 if(cart){
 box(wood,0,.33,0,.64,.47,.98)
 if(k===11)box(steel,0,.32,.49,.15,.163,.56)
 if(k===12)box(walnut,0,.79,0,.116,1.26,.1,-.57)
 if(k===13)box(ink,0,.63,.19,1.1,.069,.091)
 return
 }
 if(k===3){box(wood,0,.08,.09,.326,.317,.847);box(wood,0,.289,.384,.181,.434,.18,-.37)}
 if(lod===2){
 box(c,0,.386,0,.227,.331,.184);box(ink,0,.641,0,.142,.162,.139)
 box(walnut,0,.126,0,.146,.252,.146)
 }else{
 tube(c,0,.37,0,.123,.351,.115,6);tube(bronze,0,.374,0,.13,.037,.13,6)
 box(0xc78e66,0,.605,0,.112,.116,.118);tube(ink,0,.69,0,.094,.103,.052,6)
 box(ink,0,.505,0,.299,.101,.154)
 for(let i of [-1,1])box(walnut,i*.057,.13,0,.077,.25,.087)
 if(k===0||k===6)box(red,.128,.393,.103,.22,.29,.046)
 if(k===21)box(white,0,.461,-.11,.193,.426,.056)
 }
 if(k!==21)box(k===9?wood:steel,-.144,.49,.216,.027,k===9?.947:.483,.034,.75)
 }),g)
 g.userData.animate=(t,m,a)=>{body.rotation.x=(m?.106*sin(t):0)+a*.28;body.position.y=(k===3?.299:0)+(m?.042*abs(cos(t)):0)}
 return g
}
const rootM=new T.Matrix4(),partM=new T.Matrix4(),worldPos=new V(),unitScale=new V()
function instance(geo,lod,m){
 let id=geo.id*3+lod,o=pools.get(id)
 if(!o||o.count>=o.instanceMatrix.count){
 let prev=o
 o=new T.InstancedMesh(geo,[material,mediumMat,farMat][lod],prev?prev.count*2:12);o.frustumCulled=false;o.count=0;o.receiveShadow=lod<2
 o.instanceMatrix.setUsage(T.DynamicDrawUsage)
 if(prev){o.instanceMatrix.array.set(prev.instanceMatrix.array);o.count=prev.count;instanceRoot.remove(prev);prev.dispose()}
 instanceRoot.add(o);pools.set(id,o)
 }
 o.setMatrixAt(o.count++,m)
}
function mass(list){
 for(let m of pools.values())m.count=0
 let bins=new Map(),f=fight
 if(f){
 for(let u of list){
 if(u===f.lord)continue
 let d=view?ds(u,f.lord):12/zoom,lod=d<(view?5.7:11.5)?0:d<(view?14:21)?1:2
 if(u.k>=11&&u.k<=13||u.k>=6&&u.k<=8||u.k===21)lod=d<28?0:1
 if(u.fallen)lod=Math.max(1,lod)
 let hit=u.attack>0?1:0,group=[u.k,+u.invader,lod,hit,u.moving?1+(u.uid%3):0].join('/')
 let bin=bins.get(group)
 if(!bin)bins.set(group,bin={k:u.k,lod,enemy:!allied(u),hit,units:[]})
 bin.units.push(u)
 }
 for(let {k,lod,enemy,hit,units} of bins.values()){
 let label=[k,lod,enemy].join('/'),obj=templates.get(label)
 if(!obj){
 obj=lod?simplified(k,enemy,lod):rig(k,enemy);obj.parts=[];obj.traverse(m=>{if(m.isMesh)obj.parts.push(m)});templates.set(label,obj)
 }
 let a=units[0];obj.userData.animate(elapsed*9+(a.uid%3)*2.1,a.moving,hit?sin(a.attack*pi/.26):0)
 obj.updateMatrixWorld(true)
 for(let u of units){
 let size=(k>=6&&k<=8?1.13:1)*(k>=11&&k<=13?.82+.18*walkingScale:walkingScale)
 rootM.compose(worldPos.set(u.x,(u.alt||0)+(u.fallen?.124:0),u.y),quat.setFromEuler(eul.set(u.fallen?-1.55:u.flee>0?.24:0,u.yaw||0,u.hit>0?-.18:0,'YXZ')),unitScale.setScalar(size))
 for(let m of obj.parts)instance(m.geometry,lod,partM.multiplyMatrices(rootM,m.matrixWorld))
 if(u.saved){
 let bed=bake('litter',()=>{box(sand,0,0,0,.39,.05,.82);for(let i of [-1,1])box(wood,i*.185,0,0,.037,.054,1.29)})
 instance(bed,1,rootM.makeTranslation(u.x,u.alt||0,u.y+.31))
 let medic=templates.get('medic')
 if(!medic){medic=simplified(21,false,1);templates.set('medic',medic)}
 for(let i of [-1,1])instance(medic.children[0].geometry,1,rootM.makeTranslation(u.x,.029*abs(sin(elapsed*7)),u.y+.31+i*.63))
 }
 }
 }
 }
 for(let m of pools.values()){m.visible=m.count>0;if(m.count)m.instanceMatrix.needsUpdate=true}
}
function syncUnits(list){
 mass(fight?[...list,...fight.bodies]:[])
 let solo=fight?list.filter(u=>u===fight.lord):list
 for(let [u,o] of rigs)if(!solo.includes(u)||u.k===14&&o.userData.weapon!==P.weapon){actors.remove(o);rigs.delete(u)}
 playerRig=null;let count=0
 for(let u of list){
 let z=u.k>=11&&u.k<=13?1.4:.56
 if(count<640)footShade.setMatrixAt(count++,mat.makeScale(z*walkingScale,1,z*.87*walkingScale).setPosition(u.x+.056,.021,u.y-.034))
 }
 for(let u of solo){
 let m=rigs.get(u)
 if(!m){m=rig(u.k);m.userData.weapon=P.weapon;actors.add(m);rigs.set(u,m);propFor(u,m);m.traverse(a=>a.castShadow=false)}
 if(m.userData.prop)m.userData.prop.visible=!!u.task
 if(u===person())playerRig=m
 m.visible=true;m.position.set(u.x,(u.task==='sit'?.18*scaleMix:0)+(u.alt||0),u.y);m.rotation.y=u.yaw||0;m.rotation.x=u.salute>elapsed?.32*sin((u.salute-elapsed)*pi):0;m.rotation.z=u.hit>0?-.105:0
 let a=clamp(u.attack/.26||0,0,1)
 m.userData.animate(u.walk||0,u.moving,sin(a*pi),u.x,u)
 m.scale.setScalar((u.k===14?1.04:1)*walkingScale)
 }
 footShade.count=count;footShade.instanceMatrix.needsUpdate=true
}

let wet=0,moat,ground,pavement,skyDome,toneKey='',statsKey='',mirrorAt=0
const drops=new Float32Array(1700*6)
for(let i=0;i<drops.length;i+=6){
 let x=rand(-22,22),z=rand(-22,22),y=rand(0,16)
 drops.set([x,y,z,x+.051,y-.297,z+.023],i)
}
const rainGeo=new T.BufferGeometry()
rainGeo.setAttribute('position',new T.BufferAttribute(drops,3))
const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xd3dbe5,transparent:true,opacity:.38,depthWrite:false}))
rain.frustumCulled=false;scene.add(rain)
const reflectTex=new T.WebGLRenderTarget(384,216),mirrorCam=new T.PerspectiveCamera(),mirrorVP=new T.Matrix4(),reflectAmount={value:0}
function reflection(mat){
 mat.customProgramCacheKey=()=>mat===ground.material?"earth":"slabs";mat.onBeforeCompile=s=>{
 Object.assign(s.uniforms,{weave:{value:fieldWeave},soil:{value:soil},reflectMap:{value:reflectTex.texture},mirrorVP:{value:mirrorVP},amount:reflectAmount})
 s.vertexShader='uniform mat4 mirrorVP;varying vec4 coords;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ncoords=mirrorVP*modelMatrix*vec4(transformed,1.);')
 s.fragmentShader='uniform sampler2D weave;uniform sampler2D soil;uniform sampler2D reflectMap;uniform float amount;varying vec4 coords;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb*='+(mat===ground.material?'(.57+1.38*texture2D(weave,vMapUv*41.).rgb)*(.75+.34*texture2D(soil,vMapUv*49.).b)':'(.71+.4*texture2D(soil,vMapUv*1.7).b)')+';').replace('#include <opaque_fragment>','if(amount>.01){vec2 ref=coords.xy/coords.w*.5+.5;float n=sin(vMapUv.x*368.)*sin(vMapUv.y*1781.);ref.y+=n*.005;if(ref.x>0.&&ref.y>0.&&ref.x<1.&&ref.y<1.)outgoingLight=mix(outgoingLight,texture2D(reflectMap,ref).rgb,amount*(.55+.16*n+.37*(1.-abs(normal.z))));}\n#include <opaque_fragment>')
 }
}
function reflect(){
 if(elapsed<mirrorAt||transition||wet<.05)return
 mirrorAt=elapsed+(view?.118:.7)
 mirrorCam.projectionMatrix.copy(cam.projectionMatrix)
 mirrorCam.matrixAutoUpdate=false
 mirrorCam.matrix.makeScale(1,-1,1).multiply(cam.matrixWorld);mirrorCam.updateMatrixWorld(true)
 mirrorVP.multiplyMatrices(mirrorCam.projectionMatrix,mirrorCam.matrixWorldInverse)
 let hidden=[moat,ground,pavement,markers,rain,actors,footShade,sparkMesh,firstWeapon,...rings].filter(Boolean),v=hidden.map(c=>c.visible)
 hidden.forEach(c=>c.visible=false)
 let shadow=renderer.shadowMap.needsUpdate;renderer.shadowMap.needsUpdate=false
 renderer.setRenderTarget(reflectTex);renderer.render(scene,mirrorCam);renderer.setRenderTarget(null)
 renderer.shadowMap.needsUpdate=shadow;hidden.forEach((c,i)=>c.visible=v[i])
}
function skyTick(dt){
 if(!skyDome.userData.ready){
 skyDome.userData.ready=true;reflection(ground.material);reflection(pavement.material)
 
 }
 if(!P.forecast){P.sky=(P.sky+dt/26)%24;P.season=(P.season+dt)%245}
 let storm=P.forecast===4||!P.forecast&&P.season>186
 wet+=clamp(+storm-wet,-dt*.37,dt*.56)
 let morning=sin((P.sky-6)*pi/12),day=clamp(morning*2.86+.34,0,1),gold=clamp(1-abs(morning-.057)*3.1,0,1)*(1-wet)
 let key=[Math.round(P.sky*6),Math.round(wet*12)].join()
 if(key!==toneKey){
 toneKey=key;cacheReady=false;lanternFlux.value=.063+.77*(1-day)+gold*.31+wet*.16
 let blend=(a,b,c,d)=>new T.Color(a).lerp(new T.Color(b),day).lerp(new T.Color(c),gold).lerp(new T.Color(d),wet*(.4+.6*day))
 let sky=blend(0x111d36,0x7096ad,0x8c6c67,0x687788),haze=blend(0x435064,0xe0daca,0xf7b37c,0xa7b0b1)
 skyDome.material.uniforms.haze.value.copy(haze).convertLinearToSRGB()
 skyDome.material.uniforms.zenith.value.copy(sky).convertLinearToSRGB()
 scene.fog.color.copy(haze);scene.background.copy(haze)
 ambient.color.copy(blend(0x93b6e6,0xfff8ec,0xf4d4b6,0xe0e8ee));ambient.intensity=1.10+day*.53
 sun.intensity=(.61+2.12*day+.48*gold)*(1-.81*wet)
 sun.color.copy(blend(0x9ebce2,0xffedce,0xffad66,0xdce2e7))
 let x=Math.round(-22*cos((P.sky-6)*pi/12)),y=Math.floor(10+18*Math.abs(morning))
 if(sun.position.x!==40+x||sun.position.y!==y){sun.position.set(40+x,y,52);renderer.shadowMap.needsUpdate=true}
 for(let g of [ground,pavement]){
 g.material.color.setScalar(1-wet*.37);g.material.specular.setScalar(.014+wet*.47);g.material.shininess=31+wet*45
 }
 }
 scene.fog.density=view?.023+.034*wet+.013*(1-day):.0015+wet*.003
 reflectAmount.value=wet*(view?.56:.22);reflect()
 rain.visible=wet>.03
 if(rain.visible){
 rain.position.set(view?person().x:40,0,view?person().y:40);rain.scale.set(view?.42:1,1,view?.42:1);rain.material.opacity=wet*(view?.49:.41)
 for(let i=0;i<drops.length;i+=6){drops[i+1]-=dt*9.5;if(drops[i+1]<0)drops[i+1]+=16;drops[i+4]=drops[i+1]-.297}
 rainGeo.attributes.position.needsUpdate=true
 }
}
function climateMenu(){
 dialog('climateMenu','观天台','<p>昼夜每 10 分 24 秒轮转一周。雨中视野缩短，城防射程降低 9%。</p>'+row(['随时辰','晴日','黄昏','夜色','阴雨'].map((n,i)=>btn(n,'setSky('+i+')',P.forecast===i?'gold':'')).join(''))+'<p>选择固定天色，或选「随时辰」恢复昼夜和天气变化。</p>',710)
}
function setSky(i){P.forecast=i;if(i)P.sky=[0,10,17.83,22,12][i];P.season=0;toneKey='';closeModal();change()}
function statusUI(){
 let f=fight,j=+!!f?.defense,weather=wet>.28?'阴雨':P.sky>18.65||P.sky<5.41?'夜色':P.sky>16.83?'黄昏':P.sky<7?'晨曦':'晴'
 let time=String(Math.floor(P.sky)).padStart(2,'0')+':'+String(Math.floor(P.sky*60)%60).padStart(2,'0')
 let m=Math.round(f?f.morale[j]:P.morale)
 let status=f?'我军 '+m+'　敌军 '+Math.round(f.morale[1-j]):'士气 '+m
 let key=[time,status,weather,!!aid,!!view].join()
 if(key===statsKey)return;statsKey=key
 set('climate',btn(time+'　'+weather+'　⌄','climateMenu()'))
 set('warStats',aid?btn('救护中 · 抢救 '+f.recovered+' 人　跳过','finishAid();result()','gold'):'<span>'+status+'</span>')
}

// 微表面纹理和远近层次
function aged(size,mode){
 let data=new Uint8Array(size*size*4)
 let tile=new Float32Array(256*256)
 for(let i=0;i<tile.length;i++)tile[i]=rng()
 function noise(x,y,n){
 x*=n;y*=n
 let i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j
 let l=i&(n-1),r=(i+1)&(n-1),u=(j&(n-1))*256,d=((j+1)&(n-1))*256
 return (1-b)*(tile[l+u]*(1-a)+tile[r+u]*a)+b*(tile[l+d]*(1-a)+tile[r+d]*a)
 }
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
 let u=x/size,v=y/size,n=noise(u,v,8),q=noise(u,v,32),r=noise(u,v,128),h=noise(u,v,256),w=rng(),mix=(n-.5)*.17+(q-.5)*.23+(r-.5)*.22+(h-.5)*.29+(w-.5)*.36
 let b=9*v+(.015*r+.016*h+.01*w),a=3*u+Math.floor(b)*.5+.005*r+.003*h+.003*w
 let bx=a%1,by=b%1,joint=Math.min(bx*2.95,(1-bx)*2.95,by,1-by)
 let stoneV=.79+mix+.115*cos((Math.floor(a)%3)*233.4+Math.floor(b)*17.74)
 if(joint<.039)stoneV*=.43+w*.32
 else if(joint<.078)stoneV*=by<.078||bx<.03?.67:1.34
 let timber=u+.017*n+.006*q+.0009*r
 let woodV=.76+.16*sin(timber*tau*21)+.06*sin(timber*tau*54)+.06*sin(timber*tau*111)+mix*.43
 let k=4*(y*size+x)
 data[k]=clamp(.8+mix,0,1)*255;data[k+1]=clamp(woodV,0,1)*255;data[k+2]=clamp(.74+mix*1.1,0,1)*255;data[k+3]=clamp(stoneV,0,1)*255
 }
 let tex=new T.DataTexture(data,size,size);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=8;tex.needsUpdate=true
 return tex
}
function grassSurface(){
 let tex=canvasTexture(512,512,(c,w,h)=>{
 c.fillStyle='#918c72';c.fillRect(0,0,w,h)
 for(let i=0;i<62000;i++){
 let x=rng()*512,y=rng()*512,d=rand(1.8,11),a=sin(x*.026+y*.044)*1.65+rand(-1.8,1.8)
 c.beginPath();c.moveTo(x,y);c.lineTo(x+d*sin(a),y+d*cos(a));c.lineWidth=rand(.54,1.44)
 c.strokeStyle=choice(['#e0d5a489','#47402399','#3e3d238d','#a6ac7ed1','#fff9cd80','#52543584']);c.stroke()
 }
 })
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 return tex
}
const fieldWeave=grassSurface()
function wildland(){
 let pos=[],colors=[]
 for(let n=0;n<28000;n++){
 let x=rand(.05,79.95),z=rand(.05,79.95)
 let r=Math.max(abs(x-40),abs(z-40))
 if(r<9||Math.min(abs(x-40),abs(z-40))<.9)continue
 let s=rand(.046,.146),hue=choice([0x80744e,0x6c6d42,0x8b864b,0x515631,0x858963]),base=new T.Color(hue)
 for(let i=0;i<6;i++){
 let a=rand(0,tau),d=rand(.003,.011),u=x+rand(-.079,.079),v=z+rand(-.077,.077)
 pos.push(u-cos(a)*d,-.02,v+sin(a)*d,u+cos(a)*d,-.02,v-sin(a)*d,u+sin(a)*s*.53+.02,s*rand(.49,1.19),v+cos(a)*s*.53)
 for(let m of [.4,.46,1.34])colors.push(base.r*m,base.g*m,base.b*m)
 }
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 let grass=single(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));grass.userData.reeds=true
 grass.material.onBeforeCompile=s=>{
 s.uniforms.wind=windTime;s.vertexShader='uniform float wind;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x+=max(0.,position.y)*.156*sin(wind*1.5+position.x*2.1+position.z*1.7);')
 }
 meadow=grass
}
const windTime={value:0}
let meadow
function streamers(){
 const flags=[],posts=[]
 for(let b of blockList())if(b.k===8&&!gate(b)&&!(b.hp<=0)&&((b.x+3*b.y)%5===0)){
 let p=mid(b),a=b.y<40?pi:0
 if(abs(b.x-40)>abs(b.y-40))a=b.x<40?-pi/2:pi/2
 flags.push([p,a])
 }
 for(let [p,a] of flags){
 let m=model(bake('iron-banner',()=>{tube(walnut,0,.494,0,.017,1.02);tube(bronze,0,1.075,0,.04,.17,.001,6);rod(walnut,[-.04,.971,0],[.381,.971,0],.013)
 for(let i=0;i<9;i++){
 let x=.01+i*.039,w=.04,z=.023*sin(i*.84),z2=.023*sin((i+1)*.84)
 for(let j=0;j<6;j++){
 let y=.96-j*.093,e=y-.096+(j===5?.019*cos(i*1.7):0)
 face(i===0||i===8||j===0||j===5?bronze:fight&&!fight.defense?0x303946:0x692219,[x,y,z],[x+w,y,z2],[x+w,e,z2+.019],[x,e,z+.019])
 }
 }
 }),city,p.x,1.1,p.y)
 m.rotation.y=a
 let text=sign(fight&&!fight.defense?'朔':'云',.193,.167);text.position.set(.19,.69,.047);m.add(text)
 posts.push(m)
 }
 wallFlags=posts
}
let wallFlags=[]
function outfit(){
 windTime.value=elapsed
 if(meadow){meadow.visible=!!view&&P.quality!==0;meadow.material.color.setScalar(.29+sun.intensity*.24)}
 for(let m of wallFlags)m.position.y=1.1*(1+.74*scaleMix)
}
function lordCloak(k){
 let g=new T.PlaneGeometry(.302,.416,12,16),p=g.attributes.position,c=[]
 for(let i=0;i<p.count;i++){
 let x=p.getX(i),y=p.getY(i)-.202,t=-y/.417,z=.009*sin(83*x)+t*.012*sin(51*x)
 p.setXYZ(i,x*(.86+.27*t),y+.011*cos(x*64)*t,z)
 let tone=abs(x)>.14||t>.9?bronze:abs(t-.84)<.023?0x966441:k===7?jade:0x611d18
 c.push(...new T.Color(tone).multiplyScalar(.86+.13*cos(83*x)).toArray())
 }
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('surfaceId',new T.Uint8BufferAttribute(new Uint8Array(p.count).fill(4),1));g.computeVertexNormals()
 return g
}
