const $=id=>document.getElementById(id),set=(id,s)=>$(id).innerHTML=s,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),ds=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),N=80,KEY='yunzhou-iron-v1',mid=b=>({x:b.x+b.s/2,y:b.y+b.s/2}),copy=o=>JSON.parse(JSON.stringify(o)),rnd=a=>a[Math.floor(Math.random()*a.length)]
// 名称、占地、生命、造价、上限、射程、伤害、间隔、说明
const B=[
 ['太守府',4,1900,800,1,4.6,22,1.35,'城防核心。升级可提升建筑等级上限、兵力和英雄战力。'],
 ['兵营',3,730,350,2,0,0,0,'招募士兵。建造和升级兵营可提升军队容量及训练速度。'],
 ['冶铸坊',2,480,190,3,0,0,0,'每分钟开采 90 铜钱。每级额外产出 90 铜钱。'],
 ['粮仓',3,510,180,3,0,0,0,'每分钟生产 120 粮草。粮草用于招募士兵。'],
 ['箭楼',2,580,240,5,5.4,22,.82,'射速快，优先攻击最近的敌人。'],
 ['火炮',2,680,340,4,4.6,58,1.95,'重炮破甲，炮弹对小范围敌人造成溅射。'],
 ['投石机',2,490,480,3,7.5,64,3.2,'覆盖大范围的抛射攻击，无法攻击两格内目标。'],
 ['镇水塔',2,510,520,3,4.2,20,1.45,'冰晶冲击可令一片区域的敌人减速。'],
 ['城墙',1,300,12,100,0,0,0,'阻挡地面部队，迫使敌军绕行或破墙。可连续铺设。']]
B.push(
 ['烽火台',2,710,420,5,0,0,0,'点火示警，守城时召来援军并振奋士气。'],
 ['落石台',1,340,85,24,0,0,0,'守城时释放滚石，重创附近攻城部队。'],
 ['拒马',1,350,35,65,0,0,0,'展开阻截来敌，收拢后可通行。'],
 ['六角亭',2,450,170,5,0,0,0,'可在亭中坐下歇脚，聆听邻里闲谈。'],
 ['临溪酒楼',3,690,320,4,0,0,0,'入座歇息，犒赏三军可鼓舞士气。'],
 ['城门',1,670,125,8,0,0,0,'开关门扇、升降吊桥、启闭暗闸。'])
;[1,2,3,4,5,6,7,8].forEach(k=>B[k][4]=[1,6,9,9,12,12,10,9,760][k])
// 生命 攻击 射程 移速 间隔 粮草 人口 训练秒
const U=[
 ['刀盾兵',245,29,1,1.7,.86,25,1,1.5,'持盾近战，受到的远程伤害降低 25%。'],
 ['长弓手',95,26,4.25,1.78,1.05,32,1,2,'隔墙射击，优先攻击防御设施。'],
 ['重斧卫',505,69,1.1,1.12,1.55,68,2,3,'生命厚重，劈砍城墙造成三倍伤害。'],
 ['铁骑营',340,53,1.2,2.85,1.12,80,2,3.5,'疾驰突袭防御塔，首次命中造成双倍伤害。'],
 ['火药兵',115,315,1,2.18,1,42,1,2,'携炸药奔向城墙自爆，破墙伤害翻倍。'],
 ['医官',112,37,3.8,1.9,1.22,66,2,3,'跟随友军，持续治疗伤兵，独处时以法术反击。'],
 ['赤霄将军',880,89,1.35,1.8,1.1,0,0,0,'焚天斩 · 对周围敌人造成重击并回复自身生命。'],
 ['玄霜剑客',445,59,4.4,1.8,1.42,0,0,0,'永霜 · 冻结附近敌军与防御塔 6 秒并造成伤害。'],
 ['飞羽校尉',530,42,5.1,2.15,.77,0,0,0,'鹰眼令 · 全军加速，攻击力提升 55%，持续 9 秒。']]
U.push(
 ['长枪营',218,42,1.85,1.85,.96,40,1,2,'长枪刺击，对骑兵和守军造成额外伤害。'],
 ['神机弩手',136,23,4.8,1.6,.55,72,2,3,'连发弩矢，射速极快，优先压制敌楼。'],
 ['破门冲车',820,113,1.25,1.07,1.7,135,3,5,'蒙皮战车。破墙伤害四倍，可抵御一半远程伤害。'],
 ['霹雳投石车',335,116,6.4,.95,2.95,155,4,6,'弧形抛石，溅射周围的工事与敌兵。'],
 ['八牛床弩',310,96,5.7,1.23,1.72,145,3,5,'重矢穿透，对防御建筑造成额外伤害。'],
 ['城主',1000,87,1.35,2.38,.55,0,0,0,'由你亲自指挥。'])
U[21]=['担架兵',155,0,0,1.9,2,65,2,3,'随军救护，撤离战线时可抢救两名伤员。']
const troop=i=>i<6?i:i===11?21:i+3
const names=['松影岗哨','河谷要塞','边境石垒','白鹿关隘','烬火营地','红岩壁垒','雪岭关','暮色双城','天门关']
const rivals=['朔风军','漕帮水寨','玄甲营','临江府','北庭都护']
const make=(k,x,y,l=1)=>({k,x,y,l,s:B[k][1],...(k===14?{gate:true}:{}),...(k===11?{spikes:true}:{})})
const overlap=(a,b)=>a.x<b.x+b.s&&a.x+a.s>b.x&&a.y<b.y+b.s&&a.y+a.s>b.y
function valid(b,list,except=null){return b.x>=0&&b.y>=0&&b.x+b.s<=N&&b.y+b.s<=N&&!list.some(v=>v!==except&&overlap(b,v))}
function fortress(seed,rank,home=false){
 let a=[],lvl=1+Math.floor(rank/3),put=(k,x,y,l=lvl)=>{let b=make(k,x+29,y+29,l);if(valid(b,a)){a.push(b);return b}}
 if(home){
 put(0,9,9);put(1,5,10);put(2,6,5);put(3,12,14)
 put(4,5,7);put(4,15,12);put(5,6,15);put(5,15,5);put(6,8,15)
 put(2,2,12);put(2,18,11);put(3,14,1);put(7,12,5)
 fence(4,4,17,17,(x,y)=>x===10&&y===17);put(8,10,17);Object.assign(a[a.length-1],{gate:true,open:true,bridge:true,grate:true})
 put(9,17,19);put(10,8,18);put(10,12,18);put(11,7,19);put(11,13,19)
 put(12,1,7);put(13,5,0)
 return a
 }
 put(0,9,9);put(1,5,10);put(3,13,8);put(2,8,6);put(2,9,14)
 function fence(x0,y0,x1,y1,omit){
 for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)if((x===x0||x===x1||y===y0||y===y1)&&!omit(x,y))put(8,x,y)}
 let left=3-(rank>=5?1:0),right=21-left
 fence(left,left,right,right,()=>false)
 for(let b of a)if(b.k===8&&b.x===39&&(b.y===right+29||b.y===left+29)){
 b.gate=true;b.hp=610;b.open=false;b.grate=false;b.bridge=false
 }
 for(let [x,y] of [[4,4],[15,4],[4,15],[15,15]])put(4,x,y)
 put(5,11,15);put(9,12,5)
 if(rank>0)put(5,6,6)
 if(rank>=2)put(6,7,13)
 if(rank>=3){put(7,13,12);put(6,10,5)}
 if(rank>=4){put(1,4,7);put(5,15,11);put(7,8,8)}
 if(rank>=6){put(4,16,7);put(5,5,13);put(6,13,15);put(7,7,10)}
 if(rank>=7)fence(8,8,13,13,()=>false)
 for(let x of [7,13]){
 put(10,x,right+1);put(11,x+1,right+2)
 if(rank>=2){put(10,x,left-1);put(11,x,left-2)}
 }
 if(rank>4)for(let i=0;i<3;i++){put(11,left-1,7+i);put(11,right+1,12+i)}
 if(seed%2)for(let b of a)b.x=N-b.s-b.x
 if(seed%3===2)for(let b of a)b.y=N-b.s-b.y
 return a
}
function fresh(){
 let base=fortress(0,0,true);base.forEach((b,i)=>b.id=i+1)
 return {base,uid:base.length+1,gold:2350,food:1320,honor:0,army:[8,9,3,2,3,2,3,3,2,2,1,2],morale:75,sky:9.3,forecast:0,season:0,weapon:0,forge:[0,0,0,0],quality:1,task:0,gifts:{},bond:0,hero:6,queue:[],stars:Array(9).fill(0),wins:Array(5).fill(0),records:[],slots:[null,null,null],raid:360,enemy:0,auto:true,sound:true,sensitivity:1,detachment:0,when:Date.now(),count:0}
}
let P=fresh(),canSave=true,offline=0
try{let loaded=JSON.parse(localStorage.getItem(KEY));if(loaded?.base?.length)P=loaded}catch{canSave=false}

const keep=()=>P.base.find(b=>b.k===0),sumLv=k=>P.base.reduce((t,b)=>t+(b.k===k?b.l:0),0),cap=()=>64+sumLv(1)*12+keep().l*5,used=()=>P.army.reduce((t,n,i)=>t+n*U[troop(i)][7],0)+P.queue.reduce((t,q)=>t+U[troop(q.k)][7],0),tier=()=>keep().l
const limit=k=>k===0?5:Math.min(6,tier()+1),price=b=>Math.round(B[b.k][3]*(b.k===0?1.15:.72)*b.l**1.35),maxHP=b=>Math.round((b.gate?760:B[b.k][2])*(1+.34*(b.l-1)))
function economy(dt){
 let [tax,grainTax]=tribute()
 P.gold=Math.min(50000,P.gold+dt*(1.5*sumLv(2)+tax/60))
 P.food=Math.min(50000,P.food+dt*(2*sumLv(3)+grainTax/60))
 let d=dt*(.75+.25*sumLv(1))
 while(d>0&&P.queue.length){
 let q=P.queue[0];if(d<q.t){q.t-=d;break}
 d-=q.t;P.army[q.k]++;P.queue.shift()
 }
}

function save(){P.when=Date.now();if(canSave)try{localStorage.setItem(KEY,JSON.stringify({...P,battle:battleSave()}))}catch{canSave=false;notify('无法使用本地存档')}}
let selected=null,tool=null,edit=false,undo=[],modal='',fight=null,elapsed=0,speed=1,raidIndex=0,paused=false,fxs=[],hover=null,freezeUI=0,shopTab=0,expTab=0,zoom=1.14,cx=0,cy=0,camGrab=null,didMove=false,unitPick=0,rallyMode=false,lastUi='',lastSave=0,toastT,alerted=false,wallStart=null,inspect=null,animPick=null
function checkpoint(){undo.push({base:copy(P.base),gold:P.gold});if(undo.length>30)undo.shift()}
function clearSelect(){selected=null;tool=null;inspect=null;wallStart=null;hover=null;lastUi=''}
function change(){lastUi='';save();ui()}
function resetView(){cx=cy=0;zoom=1.14;angle=.51;elevation=.75}
function openEdit(){clearSelect();edit=true;undo=[];change()}
function revert(){let o=undo.pop();if(!o)return;P.base=o.base;P.gold=o.gold;clearSelect();change()}
function finishEdit(){edit=false;undo=[];clearSelect();change()}
function buildTool(k){closeModal();clearSelect();if(!edit)openEdit();tool=k;change()}
function place(x,y){
 let temp=tool===-1?selected:make(tool,x,y)
 if(!temp)return
 let b={...temp,x,y}
 if(!valid(b,P.base,temp)){notify('此处有建筑或已超出领地');return}
 if(tool!==-1){
 if(P.gold<B[b.k][3])return notify('铜钱不足')
 if(P.base.filter(v=>v.k===b.k).length>=B[b.k][4])return notify('已达到建造上限')
 checkpoint();P.gold-=B[b.k][3];b.id=P.uid++;P.base.push(b)
 }else{checkpoint();Object.assign(temp,{x,y})}
 let repeat=tool===8;clearSelect();if(repeat)tool=8
 effect('build',mid(b));chime(430,810,.22);change()
}
function move(){if(!edit){edit=true;undo=[]}tool=-1;hover=null;change()}
function upgrade(){
 let b=selected;if(!b||b.l>=limit(b.k))return notify('请先提升太守府等级')
 if(P.gold<price(b))return notify('铜钱不足')
 P.gold-=price(b);b.l++;effect('build',mid(b));chime(420,1050,.35);change()
}
function scrap(){
 let b=selected;if(!b||[0,1].includes(b.k)&&P.base.filter(o=>o.k===b.k).length<=1)return
 if(b.k===1&&used()>cap()-b.l*12)return notify('拆除后兵力超出容量')
 checkpoint();P.gold+=Math.floor(B[b.k][3]*.55);P.base=P.base.filter(v=>v!==b);clearSelect();change()
}
function configuration(i,load){
 if(!load){P.slots[i]=P.base.map(({id,x,y})=>({id,x,y}));save();layouts();notify('已保存阵型 '+(i+1));return}
 let positions=P.slots[i];if(!positions)return
 let a=P.base.map(b=>{let pos=positions.find(v=>v.id===b.id);return {...b,...pos}})
 if(a.some(v=>!valid(v,a,v)))return notify('新建筑与预设重叠，请先移开新建筑')
 checkpoint();P.base=a;clearSelect();closeModal();change()
}
function train(k,all=false){
 let n=0
 do{
 if(used()+U[troop(k)][7]>cap()||P.food<U[troop(k)][6])break
 P.food-=U[troop(k)][6];P.queue.push({k,t:U[troop(k)][8]});n++
 }while(all)
 if(!n)return notify(used()+U[troop(k)][7]>cap()?'兵力已满，可升级兵营或太守府':'粮草不足')
 chime(245,390,.12);change();trainView()
}
function cancelQueue(i){if(P.queue[i]){P.food+=U[troop(P.queue[i].k)][6];P.queue.splice(i,1);change();trainView()}}
function retire(k){if(P.army[k]){P.army[k]--;P.food+=Math.floor(U[troop(k)][6]/2);change();trainView()}}
function autoTrain(){let start=P.queue.length
 for(let i=0;i<290;i++){let k=[0,1,2,6,8,3,7,5,9,4,10,11][i%12];if(used()+U[troop(k)][7]<=cap()&&P.food>=U[troop(k)][6]){P.food-=U[troop(k)][6];P.queue.push({k,t:U[troop(k)][8]})}}
 if(start===P.queue.length)notify('容量或粮草不足');change();trainView()
}


const distB=(p,b)=>Math.hypot(Math.max(0,b.x-p.x,p.x-b.x-b.s),Math.max(0,b.y-p.y,p.y-b.y-b.s))
const border=p=>p.x>=.15&&p.y>=.15&&p.x<N-.15&&p.y<N-.15&&Math.max(abs(p.x-N/2),abs(p.y-N/2))>=encirclement()
function launch(kind,index){chooseLord=false;currentCell=null;arrowOrder=null;exitWalk();
 let defense=kind==='def',rank=defense?Math.min(9,Math.max(1,tier()+Math.floor(P.count/2))):kind==='map'?index:Math.min(9,index*2+P.wins[index])
 let blocks=defense?copy(P.base):fortress(index+(kind==='map'?1:0),rank)
 for(let b of blocks){b.max=b.hp=maxHP(b);b.wait=.3+Math.random();b.frost=0}
 fight={kind,index,rank,defense,blocks,units:[],time:0,started:defense,hero:null,cast:false,boost:0,deploy:defense?[...Array(12).fill(0),1]:[...P.army,1],remaining:180,reinforce:[],won:null,guard:false,focus:null,next:0,home:blocks.find(b=>b.k===0),title:kind==='map'?names[index]:rivals[index],log:[],skill:0,total:blocks.filter(b=>b.k!==8).length}
 let f=fight;initArmy(f);f.muster=pt(39.5,54);f.initialMorale=P.morale
 if(defense){
 let entries=[]
 for(let i=1;i<N;i+=2)for(let p of [{x:i,y:.6},{x:i,y:N-.6},{x:.6,y:i},{x:N-.6,y:i}]){
 let score=ds(p,mid(f.home))*.4+Math.random()*1.8
 for(let b of blocks){let d=distB(p,b);if(b.k===8)score+=.17*Math.max(0,5-d);if(B[b.k][5])score+=Math.max(0,9-d)*.65}
 entries.push({...p,score})
 }
 entries.sort((a,b)=>a.score-b.score)
 let a=entries[0],c=entries.find(p=>ds(p,a)>12)
 let roster=[[2,4,0,9,1,1,11,5],[3,3,0,2,10,5,1,4],[4,2,12,1,1,0,3,5]][index%3]
 for(let i=0;i<17+rank*5;i++)f.reinforce.push({k:i===7?6+index%3:roster[i%8],p:i%4===3?c:a,t:1+i*.42+(i>9?2:0)})
 f.gates=[a,c];unitPick=12
 }else unitPick=Math.max(0,f.deploy.findIndex(n=>n>0))
 resetView();zoom=.476;edit=false;fxs=[];clearSelect();speed=1;paused=false;rallyMode=false;closeModal();change()
}
function summon(k,p,invader,l){
 let d=U[k],mult=1+.155*(l-1),y=clamp(p.y+Math.random()*.25-.125,.12,N-.12),x=clamp(p.x+Math.random()*.25-.125,.12,N-.12)
 let u={x,y,k,invader,l,hp:d[1]*mult,max:d[1]*mult,dmg:d[2]*mult,spd:d[4],wait:.12,age:0,stun:0,cold:0,repath:0,walk:0,face:1,first:true,hit:0}
 u.uid=++fight.uid;u.entry=pt(x,y);fight.deployed[sideOf(u)]++;fight.units.push(u);effect('spawn',u)
 return u
}
function deploy(p){
 let f=fight
 if(f.defense&&f.hero)return notify('点击绝技能支援守军')
 if(!f.defense&&!border(p))return notify('请在红色禁区外的任意空地部署')
 if(f.defense&&(p.x<0||p.x>N||p.y<0||p.y>N))return notify('请在领地内部署英雄')
 if(f.blocks.some(b=>b.hp>0&&distB(p,b)===0))return notify('这里被建筑占用')
 if(!f.deploy[unitPick])return notify('请先选取可用部队')
 f.deploy[unitPick]--;f.started=true
 let h=unitPick===12,u=summon(h?P.hero:troop(unitPick),p,!f.defense,tier())
 if(h)f.hero=u
 else{P.army[unitPick]--;if(!forming)save()}
 if(!f.deploy[unitPick])unitPick=f.deploy.findIndex(n=>n>0)
 if(!forming)chime(275,145,.12);lastUi=''
}
function commandPoint(p){
 let f=fight
 f.focus=f.blocks.filter(b=>b.hp>0).sort((a,b)=>distB(p,a)-distB(p,b))[0]
 f.focusUntil=f.time+12;rallyMode=false;f.skill=20;f.units.forEach(u=>u.repath=0);effect('build',mid(f.focus));notify('全军集火 '+B[f.focus.k][0]+' · 12 秒')
}
function castHero(){
 let f=fight,h=f.hero
 if(!h||h.hp<=0||f.cast)return
 f.cast=true;let k=h.k
 let enemies=f.units.filter(u=>u.invader!==h.invader)
 if(k===6)h.hp=Math.min(h.max,h.hp+h.max*.48)
 if(k===8)f.boost=9
 else{
 let r=k===6?3.5:5.5
 for(let t of [...enemies,...(h.invader?f.blocks:[])]){
 if(t.hp<=0||(t.s?distB(h,t):ds(h,t))>r)continue
 if(k===7){if(t.s)t.frost=6;else t.stun=6}
 hurt(t,k===6?310:90)
 }
 }
 effect(k===6?'flame':k===7?'frost':'rally',h,null,k===6?3.5:k===7?5.5:6)
 chime(150,740,.7);lastUi=''
}
// Weighted grid navigation. Wall cells are costly, buildings are solid.
function hurt(t,d){
 if(t.hp<=0)return
 if(!t.s){
 if(t===fight.lord&&view){
 if(motion.dodge>0)return
 if(motion.block&&motion.energy>2){motion.energy=Math.max(0,motion.energy-d*.21);d*=.23;chime(340,126,.14,'triangle')}
 else{motion.stagger=.125;eyeShake=.127}
 }
 d/=battleSpirit(t)
 if(d>=50&&t.k!==14)t.stun=Math.max(t.stun,.14)
 }
 t.hp-=d;t.hit=.12
 if(t.hp<=0){
 if(!t.s)casualty(t);effect(t.s?'ruin':'fall',t.s?mid(t):t,null,t.s||1)
 if(t.s){for(let j=0;j<(fight.grid?.length||0);j++)if(fight.grid[j]===t)fight.grid[j]=null;fight.dirty=true;fight.units.forEach(u=>u.repath=0);chime(106,29,.36,'triangle')}
 }
}
function advance(u,p,dt,boost){
 if(!p)return
 let d=ds(u,p)||.001,v=Math.min(1,dt*u.spd*(u.cold>0?.48:1)*(boost?1.32:1)/d)
 u.yaw=Math.atan2(p.x-u.x,p.y-u.y);let x=u.x+(p.x-u.x)*v,y=u.y+(p.y-u.y)*v;if(!fight.grid?.[Math.floor(y)*N+Math.floor(x)]||fight.grid?.[Math.floor(u.y)*N+Math.floor(u.x)]){u.x=x;u.y=y}else{u.repath=0;if(!u.invader){let a=pt(x,u.y),b=pt(u.x,y);if(!fight.grid[Math.floor(a.y)*N+Math.floor(a.x)])u.x=x;else if(!fight.grid[Math.floor(b.y)*N+Math.floor(b.x)])u.y=y}}u.walk+=dt*10
}
function unitTick(u,dt,f){
 if(u.hp<=0)return
 u.age+=dt;u.stun-=dt;u.cold-=dt;u.wait-=dt;u.hit-=dt;u.repath-=dt;u.moving=false
 if(u.stun>0||u===f.lord&&view)return
 if(passiveTroops(u,dt,f))return
 let k=u.k,r=U[k][3],allies=k===5?f.units.filter(v=>v.hp>0&&v.invader===u.invader&&v!==u):[],enemies=k===4||k===12?f.units.filter(v=>v.hp>0&&v.invader!==u.invader):[]
 let best=Infinity,enemy
 for(let v of f.units)if(v.hp>0&&v.invader!==u.invader){let d=(u.x-v.x)**2+(u.y-v.y)**2;if(d<best){best=d;enemy=v}}
 if(!u.invader&&enemy&&u.guardPost&&best>64&&ds(u,u.guardPost)>2.1){advance(u,u.guardPost,dt,false);u.moving=true;return}
 let boost=f.boost>0&&u.invader!==f.defense,foe=enemy,t=null,heal=false
 if(k===5&&allies.some(v=>v.k!==5)){
 t=allies.filter(v=>v.hp<v.max).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0]||allies.find(v=>v.k!==5)
 heal=true
 }
 if(!u.invader&&intercept(u,dt,f,enemy,r))return
 if(!t&&foe&&(!u.invader||ds(u,foe)<=r+.5&&(r>2||!lineBlocked(u,foe))))t=foe
 if(!t&&u.invader){
 if(u.repath<=0||!u.target||u.target.hp<=0){route(u,f);u.repath=1.45+Math.random()*.35}
 t=u.target
 }
 if(!t)return
 let d=t.s?distB(u,t):ds(u,t),p=t.s?mid(t):t
 if(d>r+.08){
 if(t.s&&u.path?.length){
 while(u.path.length&&ds(u,u.path[0])<.09)u.path.shift()
 p=u.path[0]||p
 }
 u.moving=true;advance(u,p,dt,boost);return
 }
 if(u.wait>0)return
 u.yaw=Math.atan2(p.x-u.x,p.y-u.y)
 if(heal){
 if(t.hp<t.max){t.hp=Math.min(t.max,t.hp+u.dmg);effect('heal',u,t);u.wait=U[k][5]}
 else if(d>1.7)advance(u,t,dt,false)
 return
 }
 u.wait=U[k][5];u.attack=.26
 let dmg=u.dmg*(boost?1.55:1)*battleSpirit(u)
 if(k===4){
 for(let v of [...f.blocks,...enemies])if(v.hp>0&&(v.s?distB(u,v):ds(u,v))<1.9)hurt(v,dmg*(v.s&&v.k===8?2:1))
 hurt(u,1e5);effect('flame',u,null,2);chime(96,32,.3);return
 }
 if(k===9&&!t.s)dmg*=1.6
 if(k===11&&(t.k===8||gate(t))&&t.s)dmg*=4
 if(k===13&&t.s&&t.k>=4&&t.k<8)dmg*=1.55
 if(k===12)for(let v of [...f.blocks,...enemies])if(v!==t&&v.hp>0&&(v.s?distB(p,v):ds(p,v))<1.24)hurt(v,dmg*.45)
 if(k===2&&t.s&&(t.k===8||gate(t)))dmg*=3
 if(k===3&&u.first)dmg*=2
 u.first=false;hurt(t,dmg);effect(k===12?'stone':k===11?'smash':r>2?(k===7?'ice':'arrow'):'slash',u,p)
}
function defenseTick(b,dt,f){
 if(b.hp<=0)return
 b.hit-=dt;b.frost-=dt;b.wait-=dt
 let k=b.k,d=B[k],a=mid(b)
 if(!d[5]||b.frost>0||b.wait>0)return
 let weight=u=>ds(a,u)-([11,12,13].includes(u.k)?2.8:u.k===4?1.7:0)
 let targets=f.units.filter(u=>u.hp>0&&u.invader&&ds(a,u)<=(d[5]+.12*b.l)*(wet>.6?.91:1)&&(k!==6||ds(a,u)>=2)).sort((u,v)=>weight(u)-weight(v))
 if(!targets.length)return
 b.wait=d[7];b.attack=.2;let t=targets[0]
 let dmg=d[6]*(1+.32*(b.l-1))*(1+.026*f.rank)
 effect(k===5?'shell':k===6?'stone':k===7?'ice':'arrow',a,t,0,b.s)
 if(k===5||k===6)chime(93,30,.25,'triangle')
 for(let u of f.units)if(u.hp>0&&u.invader&&(u===t||ds(u,t)<({5:.98,6:1.56,7:1.4}[k]||0))){
 if(k===7)u.cold=1.9
 hurt(u,dmg*(u===t?1:.67)*(u.k===0?.75:u.k===11?.5:1))
 }
}
function percent(f){return Math.round(100*f.blocks.filter(b=>b.k!==8&&b.hp<=0).length/f.total)}
function simulate(dt){
 let f=fight
 if(!f.started||f.won!==null)return;strikeTick(dt)
 f.time+=dt;f.remaining-=dt;f.skill=Math.max(0,f.skill-dt);f.boost-=dt
 if(f.focus&&(f.focus.hp<=0||f.focusUntil<f.time))f.focus=null
 if(!f.guard){
 f.guard=true
 deployGuards(f)
 }
 while(f.reinforce.length&&f.reinforce[0].t<f.time){
 let q=f.reinforce.shift();summon(q.k,q.p,true,1+Math.floor(f.rank/3))
 }
 if(!f.grid||f.dirty){
 f.grid=new Array(N*N);f.dirty=false
 for(let b of f.blocks)if(b.hp>0&&!unblocked(b))for(let x=b.x;x<b.x+b.s;x++)for(let y=b.y;y<b.y+b.s;y++)f.grid[y*N+x]=b
 }
 mechanismsTick(dt,f);rallyDefenders(f);for(let b of f.blocks)defenseTick(b,dt,f)
 for(let u of f.units)unitTick(u,dt,f)
 separation(f,dt);f.units=f.units.filter(u=>u.hp>0)
 let done=f.home.hp<=0&&percent(f)===100,empty=!f.units.some(u=>u.invader&&u.k!==21&&!(u.flee>20))&&!f.reinforce.length&&(f.defense||!f.deploy.some(x=>x))
 if(done||empty||f.remaining<=0||(f.defense&&f.home.hp<=0))endFight()
}
function endFight(){
 let f=fight;if(!f||f.won!==null)return
 let n=percent(f),taken=f.home.hp<=0||n>=60
 f.won=f.defense?!taken:taken
 f.stars=+(n>=60)+ +(n===100)+ +(f.home.hp<=0)
 let gold=0,food=0
 if(f.defense){
 P.raid=360;P.enemy=(P.enemy+1)%5;P.count++
 if(f.won){gold=250;food=180;P.honor+=8}
 else{gold=-Math.min(330,Math.floor(P.gold*.12));food=-Math.min(220,Math.floor(P.food*.12))}
 }else{
 gold=Math.floor((200+f.rank*65)*(n/100+(f.won?.72:0)));food=Math.floor((260+f.rank*65)*(n/100+(f.won?.65:0)))
 if(f.won){
 P.honor+=10*f.stars
 if(f.kind==='map'){let plus=Math.max(0,f.stars-P.stars[f.index]);gold+=150*plus;P.stars[f.index]=Math.max(P.stars[f.index],f.stars)}
 else{P.wins[f.index]++;P.enemy=f.index;P.raid=Math.min(P.raid,125)}
 }
 for(let u of f.units)if(u.invader&&(u.k<6||u.k>=9&&u.k<14||u.k===21))P.army[armyId(u.k)]++
 }
 commanderyResult(f);rescue(f);f.gold=gold;f.food=food;P.gold+=gold;P.food+=food
 P.records.unshift({rescued:f.recovered,morale:P.morale,title:f.title,kind:f.kind,won:f.won,n,gold,food,index:f.index,date:new Date().toLocaleString('zh-CN')});P.records.length=Math.min(20,P.records.length)
 chime(f.won?320:200,f.won?880:58,.7);save();afterBattle()
}
function homeView(){exitWalk();finishAid();fight=null;fxs=[];clearSelect();paused=false;speed=1;resetView();closeModal();change()}





const marks={
 shield:'<path fill="#902e26" d="M6 3L20 1 34 3V20Q32 31 20 38Q8 31 6 20Z"/><path d="M10 7L20 5 30 7V20Q27 28 20 33Q13 28 10 20Z"/><path fill="#f6d58b" d="M20 10L23 14 29 11 26 19 23 19 20 26 17 19 14 19 11 11 17 14Z"/>',
 gold:'<ellipse fill="#aa6b23" cx="16" cy="28" rx="13" ry="6"/><ellipse fill="#ecb84b" cx="16" cy="23" rx="13" ry="6"/><ellipse fill="#af7923" cx="23" cy="18" rx="13" ry="6"/><ellipse fill="#f4ca62" cx="23" cy="13" rx="13" ry="6"/><path stroke="#84531f" d="M17 13h12"/>',
 food:'<path d="M6 37L31 5M12 30Q4 25 8 17Q15 21 12 30M18 23Q11 17 16 10Q23 14 18 23M24 16Q21 9 26 5M14 30Q22 33 28 25Q18 24 14 30M21 22Q30 26 34 17Q25 16 21 22M27 14Q37 12 35 3Q28 3 27 14Z" fill="#d3a756"/>',
 honor:'<path d="M10 5H30Q30 24 20 24Q10 24 10 5M10 9H4Q4 19 13 19M30 9H36Q36 19 27 19M20 25V32M10 35Q20 28 30 35"/>',
 build:'<path d="M4 34V17H9V9H14V16H19V9H25V16H31V9H36V34ZM17 34V26Q20 21 23 26V34M4 21H36"/>',
 edit:'<path d="M3 13L20 3 37 13 20 23ZM3 20L20 30 37 20M3 27L20 37 37 27M11 9L28 18M11 18L28 9"/>',
 army:'<path d="M7 34Q2 6 19 5Q37 6 33 34L24 28V22L30 17L22 18L20 29L18 18L10 17L16 22V28Z M8 14L20 10 32 14"/>',
 war:'<path d="M4 3L12 6 31 28 28 31 6 12ZM24 32L32 24M30 30L36 36M36 3L28 6 22 14 26 18 34 12ZM14 22L9 28 12 31 18 25M8 24L16 32M10 30L4 36"/>',
 report:'<path d="M8 5H32V32H12Q5 32 8 26H27M14 12H26M14 18H23M12 32V37L17 34L22 37V32"/>',
 settings:'<path d="M4 10H36M4 20H36M4 30H36"/><g fill="#172631"><circle cx="13" cy="10" r="4"/><circle cx="26" cy="20" r="4"/><circle cx="17" cy="30" r="4"/></g>',
 flag:'<path d="M9 37V4Q16 0 23 5T35 5V23Q29 26 22 22T9 22"/>',
 help:'<circle cx="20" cy="20" r="16"/><path d="M14 15Q14 10 20 10T26 16Q26 19 20 21V24M20 29V30"/>',
 heal:'<path d="M16 5H24V16H35V24H24V35H16V24H5V16H16Z"/>'
}
const icon=k=>'<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">'+marks[k]+'</svg>',img=i=>'<img src="'+art[i]+'">',btn=(t,fn,c='',disabled=false)=>'<button class="'+c+'" onclick="'+fn+'" '+(disabled?'disabled':'')+'>'+t+'</button>',row=s=>'<div class="row">'+s+'</div>',fmt=n=>Math.floor(n).toLocaleString('en-US'),clock=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0'),desc=(t,s)=>'<div><h3>'+t+'</h3><small>'+s+'</small></div>',tag=(k,n)=>'<div class="counter">'+icon(k)+fmt(n)+(k==='honor'?'':'<i><b style="width:'+Math.min(100,n/500)+'%"></b></i>')+'</div>'
function notify(t){clearTimeout(toastT);set('toast',t);toastT=setTimeout(()=>set('toast',''),2200)}
let audio
function chime(a,b,d,type='sine'){if(!P.sound||!audio)return;let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.type=type;o.frequency.value=a;o.frequency.exponentialRampToValueAtTime(b,t+d);g.gain.value=type==='triangle'?.12:.045;g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(audio.destination);o.start();o.stop(t+d+.02)}
document.addEventListener('pointerdown',e=>{try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume()}catch{}if(e.target.closest('button'))chime(320,190,.09)})
function dialog(k,title,body,w=900,closable=true){release();document.body.classList.remove('atlasMode');
 modal=k;set('veil','<section class="window" style="width:'+w+'px">'+(closable?btn('×','closeModal()','close'):'')+'<h1>'+title+'</h1>'+body+'</section>')
}
function closeModal(){document.body.classList.remove('atlasMode');cacheReady=false;clearKeys();modal='';set('veil','');lastUi=''}
function unselect(){clearSelect();ui()}
function selectHome(b){
 clearSelect();selected=b;animPick={b,t:elapsed}
 let p=mid(b)
 if(b.k===2||b.k===3)effect('harvest',p,null,b.k)
 else if(b.k>=4&&b.k<=7)effect(b.k===7?'frost':'build',p,null,1.6)
 else effect('spark',p)
 chime([193,230,660,420,285,110,156,750,130][b.k]||220,b.k===2?960:250,.23)
 lastUi='';ui()
}
function ui(){
 let f=fight;if(aid){for(let i of ['top','side','bar','bottom','threat','notice'])set(i,'');return}if(view)return walkUI();
 let key=[chooseLord,P.detachment,!!f,f?.lord?.hp>0,selected?.id,selected?.l,tool,edit,undo.length,Math.floor(P.gold),Math.floor(P.food),P.honor,P.hero,used(),P.queue.length,Math.floor(P.raid),P.auto,P.base.length,unitPick,speed,rallyMode,paused,f?.deploy.join(','),f?.hero?.hp>0,f?.cast,Math.ceil(f?.skill),Math.ceil(f?.remaining),f?.started,f&&percent(f)].join('/')
 if(key===lastUi)return;lastUi=key
 let top='',side='',bar='',bottom='',notice='',threat=''
 if(!f){
 top=btn(icon('shield')+'<div><h2>云州城</h2><small>太守府 '+tier()+' 级　·　铁关</small></div>','guide()','crest')+row(tag('gold',P.gold)+tag('food',P.food)+tag('honor',P.honor)+btn(icon('settings'),'settings()','sq'))
 if(!edit&&!selected&&tool===null){
 threat=btn(icon('flag')+(P.auto?'烽火预警　'+clock(Math.ceil(P.raid)):'休战中　·　防守演练'),'raidScreen()')
 side=btn('巡城','enterWalk()','gold')+btn(icon('edit')+'布阵','openEdit()')+btn(icon('report')+'战报','reports()')+btn(icon('help')+'指南','guide()')
 bottom=btn(img(9+P.hero)+'<div>'+U[P.hero][0]+'<br><small>选择出战英雄　›</small></div>','heroView()','heroBtn')+row(btn(icon('build')+'建造','shop()','action')+btn(icon('army')+'练兵 '+(used()-P.queue.reduce((a,v)=>a+U[troop(v.k)][7],0))+'/'+cap(),'trainView()','action')+btn(icon('war')+'出征','expedition()','action gold'))
 if(P.queue.length)notice='训练中　'+U[troop(P.queue[0].k)][0]+'　·　队列 '+P.queue.length
 }else if(tool!==null){
 let t=tool===-1?selected.k:tool
 bar='<div class="panel row">'+img(artB(t))+desc(B[t][0],tool===8?'按住拖动连续建墙 · 每段 12 铜钱':'点击绿色格放置，红色表示占用')+btn('撤销','revert()','',!undo.length)+btn('取消放置','unselect()','gold')+'</div>'
 }else if(selected){
 let b=selected,k=b.k
 let spec=gate(b)?'门扇 · 吊桥 · 暗闸':['英雄战力 +'+((tier()-1)*15.5)+'%','可容纳 '+cap()+' 人口','每分钟 +'+90*b.l+' 铜钱','每分钟 +'+120*b.l+' 粮草'][k]|| (k>=8?B[k][8].split('。')[0].slice(0,15):'伤害 '+Math.round(B[k][6]*(1+.32*(b.l-1)))+' · 射程 '+(B[k][5]+.12*b.l).toFixed(1))
 let options=''
 if(!edit){
 options+=btn('详览','viewBuilding()');if(b.l<limit(k))options+=btn('升级　'+icon('gold')+price(b),'upgrade()','green')
 else options+=btn(b.l===6||k===0?'已满级':'需升级太守府','','',true)
 if(k===1)options+=btn('练兵','trainView()','gold')
 if(k===0)options+=btn('英雄','heroView()','gold')
 if(k===8&&!gate(b))options+=btn('连续建墙','buildTool(8)')
 if(k===2||k===3)options+=btn('生产详情','incomeView()')
 if(mechanism(b))options+=btn('机括','controlPanel(selected)','green');if(k>=4&&k<8)options+=btn('火力详情','towerInfo()')
 }else if(k!==0&&(k!==1||sumLv(1)>b.l))options+=btn('拆除 +'+Math.floor(B[k][3]*.55),'scrap()','red')
 bar='<div class="panel row">'+img(artB(gate(b)?14:k))+desc((gate(b)?"城门":B[k][0])+' · '+b.l+' 级','耐久 '+maxHP(b)+'　'+spec)+options+btn('×','unselect()','sq')+'</div>'
 }else{
 notice='长按拖动建筑　·　松手落位'
 bar='<div class="panel row">'+btn('建造','shop()')+btn('铺设城墙','buildTool(8)')+btn('阵型存档','layouts()')+btn('撤销','revert()','',!undo.length)+btn('完成布阵','finishEdit()','gold')+'</div>'
 }
 }else{
 side=btn('亲征','enterWalk()','gold',!!f.lord&&f.lord.hp<=0)+btn('军令','guide()')+(f.defense?btn('机括','operations()','green'):'');top='<div class="panel fightHud">'+desc((f.defense?'守城 · ':'进攻 · ')+f.title,'摧毁 '+percent(f)+'%　　'+clock(Math.ceil(f.remaining))+'　　'+(f.home.hp>0?'主堡屹立':'主堡失守'))+'</div>'+row(btn(speed+'×','fast()','sq')+btn(paused?'继续':'暂停','togglePause()')+btn(!f.started?'撤回':'结束战斗','retreat()','red'))
 side+=btn('全域','zoom=.173;angle=0;cx=0;cy=4.2;elevation=1.26')+btn('归位','panToCenter()')
 if(!f.defense){side+=btn(['单兵','横队','雁行','方阵'][P.detachment]+' Z','cycleLine()','green');if(!f.lord)side+=btn(chooseLord?'取消':'选出阵点','chooseEntry()')}
 if(chooseLord)notice='点击红线外的空地，城主从此处参战'
 else if(paused)notice='战斗已暂停'
 else if(rallyMode)notice='选择要集火的建筑'
 else if(f.defense)notice=f.hero?'守住太守府，摧毁率低于 60%':'点击领地任意空地部署英雄'
 else if(!f.started)notice='红线外全域投兵 · 长按连放'
 else if(f.boost>0)notice='鹰眼令生效中'
 if(!f.defense)for(let i=0;i<12;i++)bar+=btn(img(troop(i)+9)+U[troop(i)][0]+'<strong>'+f.deploy[i]+'</strong>','selectUnit('+i+')','unit '+(unitPick===i?'active':''),!f.deploy[i])
 if(!f.hero)bar+=btn(img(9+P.hero)+U[P.hero][0],'selectUnit(12)','unit '+(unitPick===12?'active':''))
 else bar+=btn(img(9+P.hero)+(f.hero.hp<=0?'已阵亡':f.cast?'已施放':'绝技'),'castHero()','unit gold',f.cast||f.hero.hp<=0)
 if(!f.defense)bar+=btn(icon('flag')+(f.skill>0?Math.ceil(f.skill)+' 秒':'集火'),'toggleRally()',rallyMode?'green':'',f.skill>0||!f.started)
 bar='<div class="panel row" style="padding:10px 17px">'+bar+'</div>'
 }
 if(!f&&!edit&&!selected)side+=btn('武库','armory()');if(!f&&!edit&&!selected)side+=btn('机括','operations()');if(!f)side+=btn('＋','magnify(1.14)','sq')+btn('−','magnify(.87)','sq')+btn('归位','resetView()','sq')
 set('top',top);set('side',side);set('bottom',bottom);set('notice',notice);set('bar',bar);set('threat',threat)
}
function selectUnit(i){rallyMode=false;unitPick=i;inspect=null;ui()}
function toggleRally(){rallyMode=!rallyMode;ui()}
function fast(){speed=speed%3+1;ui()}
function togglePause(){paused=!paused;if(paused)release();else if(view)lockLook();ui()}
function magnify(z){zoom=clamp(zoom*z,.153,2.4);if(zoom<=.16){cx=0;cy=0}}
function towerInfo(){let b=selected;dialog('info',B[b.k][0],'<p>'+B[b.k][8]+'</p><p>攻击间隔 '+B[b.k][7]+' 秒　·　每次伤害 '+Math.round(B[b.k][6]*(1+.32*(b.l-1)))+'</p>',560)}
function incomeView(){dialog('income','领地生产','<p>全城每分钟自动入库</p>'+row(tag('gold',sumLv(2)*90+tribute()[0])+tag('food',sumLv(3)*120+tribute()[1]))+'<p>其中属城税粮　'+tribute()[0]+' 钱　'+tribute()[1]+' 粮</p>'+'<p class="muted">离线结算最多 1 小时，每种资源上限 50,000。</p>',540)}
function shop(){
 let h=row(btn('城建与火力','shopTab=0;shop()',shopTab?'':'gold')+btn('机括与坊市','shopTab=1;shop()',shopTab?'gold':''))+'<div class="grid">'
 for(let k=shopTab?9:1;k<(shopTab?15:9);k++){
 let d=B[k],n=P.base.filter(b=>b.k===k).length
 h+='<div class="card"><div class="line">'+img(artB(k))+'<div><h3>'+d[0]+'　<small>'+n+'/'+d[4]+'</small></h3>'+btn(icon('gold')+d[3]+' 建造','buildTool('+k+')','gold',n>=d[4]||P.gold<d[3])+'</div></div><p>'+d[8]+'</p></div>'
 }
 if(shopTab)h+='</div>';else h+='<div class="card"><h3>领地规划</h3><p>将建筑放在空地。进入布阵可移动、拆除和保存阵型。</p>'+btn('进入布阵','closeModal();openEdit()')+'</div></div>'
 dialog('shop','营建工坊　·　铜钱 '+fmt(P.gold),h,1150)
}
function layouts(){let h=''
 for(let i=0;i<3;i++)h+='<div class="line box">'+desc('阵型 '+(i+1),P.slots[i]?'已存 '+P.slots[i].length+' 座建筑':'空白')+row(btn(P.slots[i]?'覆盖保存':'保存当前','configuration('+i+',false)')+btn('应用','configuration('+i+',true)','gold',!P.slots[i]))+'</div>'
 dialog('layouts','阵型档案',h+'<small>记录建筑的位置。等级、兵力与资源不随阵型回退。</small>',650)}
function heroView(){dialog('heroes','点将台','<div class="grid">'+U.slice(6,9).map((d,i)=>'<div class="card" style="text-align:center"><img style="width:230px;height:250px" src="'+art[15+i]+'"><h3>'+d[0]+'</h3><p>'+d[9]+'</p><p>生命 '+Math.round(d[1]*(1+.155*(tier()-1)))+'　射程 '+d[3]+'</p>'+btn(i+6===P.hero?'当前出战':'任命出战','P.hero='+(i+6)+';closeModal();change()',i+6===P.hero?'green':'gold')+'</div>').join('')+'</div><small>英雄不占人口，随太守府升级。每场可部署一次，并可主动施放一次技能。</small>',1120)}
function queueLabel(){
 return P.queue.length?'训练中　'+U[P.queue[0].k][0]+'　'+Math.ceil(P.queue[0].t/(.75+.25*sumLv(1)))+' 秒　·　共 '+P.queue.length+' 人':'训练队列为空'
}
let barrackTab=0;function trainView(tab=barrackTab){barrackTab=tab;
 let h='<div class="line"><div id="training">粮草 '+fmt(P.food)+'　·　人口 '+used()+'/'+cap()+'</div>'+row(btn('步骑与医官','trainView(0)',tab?'':'green')+btn('器械与救护','trainView(1)',tab?'green':''))+btn('均衡补员','autoTrain()','gold')+'</div><div class="grid">'
 for(let i of (barrackTab?[6,7,8,9,10,11]:[0,1,2,3,4,5])){
 let d=U[troop(i)]
 h+='<div class="card"><div class="line">'+img(troop(i)+9)+'<div><h3>'+d[0]+'　<em id="qty'+i+'">×'+P.army[i]+'</em></h3><small>生命 '+d[1]+'　攻击 '+d[2]+'<br>人口 '+d[7]+'　基础 '+d[8]+' 秒</small></div></div><p>'+d[9]+'</p><div class="line">'+btn('遣散','retire('+i+')')+btn('招募 '+icon('food')+d[6],'train('+i+')','green')+btn('补满','train('+i+',true)')+'</div></div>'
 }
 h+='</div><div class="line box"><div id="queue">'+queueLabel()+'</div>'+row(btn('取消末位','cancelQueue(P.queue.length-1)')+btn('完成','closeModal()','gold'))+'</div><small>遣散返还一半粮草，取消训练全额返还。升级兵营可加速训练并扩充容量。</small>'
 dialog('train','兵营 · 军团整编',h,1180)}

function expedition(tab=0){if(!tab)return atlasOpen();
 expTab=tab;let h='<div class="tabs">'+row(btn('山河舆图','expedition(0)',tab?'':'gold')+btn('战役闯关','expedition(1)',tab?'gold':'')+btn('整编军队','trainView()'))+'</div><div class="grid">'
 for(let i=0;i<9;i++){
 let lock=i&&!P.stars[i-1]
 h+='<div class="card">'+desc('0'+(i+1)+'　'+names[i],lock?'通关前一关解锁':'<span class="stats">'+'★'.repeat(P.stars[i])+'☆'.repeat(3-P.stars[i])+'</span>')+btn(lock?'未解锁':'侦察与出征','launch(\'map\','+i+')','',lock)+'</div>'
 }
 h+='</div><small>摧毁太守府或拆除 60% 建筑即可获胜，全部摧毁获三星。城墙不计入摧毁率。<br>首个单位落地后开始计时，存活士兵归队。'+(tab?'首次获得每颗星奖励 150 铜钱。':'战胜邻城后，对方将增兵并伺机反攻。')+'</small>'
 dialog('expedition','远征军议　·　待命 '+P.army.reduce((a,b)=>a+b,0)+' 人',h,1110)
}
function raidScreen(){dialog('raid','敌军动向','<p>下一位进攻者　<em>'+rivals[P.enemy]+'</em></p><p>城防部队由兵营自动派驻。点击空地部署你的英雄，点击绝技反击。</p><p class="muted">来袭仅在主城自由浏览时倒计时。守城失败会损失少量资源，建筑会自动修复。若来袭方对应你的属城，守城失败将扣一级城治，一级失守会丢失该城。</p>'+row(btn(P.auto?'关闭定时袭击':'开启定时袭击','P.auto=!P.auto;save();raidScreen()')+btn('立即迎战','launch(\'def\',P.enemy)','red')),720)}
function reports(){
 dialog('reports','领地战报','<div class="scroll">'+(P.records.map(r=>'<div class="box line">'+desc((r.kind==='def'?'防守 · ':'进攻 · ')+r.title,r.date+"　救回 "+r.rescued)+'<em>'+(r.won?'胜利':'战败')+'　摧毁 '+r.n+'%</em><span>铜钱 '+r.gold+'　粮草 '+r.food+'</span>'+btn(r.kind==='def'?'反击':'再战','launch(\''+(r.kind==='map'?'map':'ai')+'\','+r.index+')')+'</div>').join('')||'<p>尚无战报。可通过出征挑战邻城。</p>')+'</div>'+btn('敌军动向','raidScreen()','gold'),990)
}
function retreat(){if(!fight.started)return homeView();dialog('retreat','结束战斗','<p>按当前摧毁率结算战果，未部署的士兵保留。</p>'+row(btn('继续作战','closeModal()')+btn('确认结算','endFight()','red')),550)}
function result(){
 let f=fight
 dialog('result',f.won?(f.defense?'守城成功':'攻城胜利'):(f.defense?'城防失守':'攻城失利'),
 '<p class="stage">'+f.title+'　·　摧毁 '+percent(f)+'%</p>'+(f.decree?'<p><em>'+f.decree+'</em></p>':'')+(f.defense?'<p>防线已修复，原有阵型已保留。</p>':'<p class="stats" style="font-size:42px;letter-spacing:12px">'+'★'.repeat(f.stars)+'☆'.repeat(3-f.stars)+'</p>')+'<div class="box">士气 '+P.morale+'　·　伤亡 '+f.loss[+f.defense]+'　·　后撤 '+f.retreats[+f.defense]+'　·　救回 '+f.recovered+' 人</div>'+row(tag('gold',f.gold)+tag('food',f.food))+'<p class="muted">'+(f.defense?'可在战报中对邻城发起反击。':'幸存与未部署士兵已归队，英雄已恢复。')+'</p>'+row(btn('返回领地','homeView()','gold')+btn('整编军队','homeView();trainView()')+(f.kind==='ai'||f.defense?btn('查看版图','chosen=fight.index;homeView();expedition(0)','green'):'')+(f.defense?btn('反击','homeView();launch(\'ai\','+f.index+')','red'):f.kind==='map'&&f.won&&f.index<8?btn('下一关','homeView();launch(\'map\','+(f.index+1)+')','green'):'')),730,false)
}
function settings(){dialog('settings','领地设置','<p>'+row(btn('音效　'+(P.sound?'开启':'关闭'),'P.sound=!P.sound;save();settings()')+btn('定时袭击　'+(P.auto?'开启':'关闭'),'P.auto=!P.auto;save();settings()'))+'</p><p class="muted">'+(canSave?'最近采样 '+ Math.round(fps) + ' FPS。当前浏览器自动保存领地和战斗。重新打开后，未结束的战斗将进入暂停状态。':'本机存档不可用，请勿关闭页面。')+'</p>'+row(btn('画质 · '+['流畅','均衡','精细'][P.quality],'quality();settings()')+btn('操控','inputPanel()')+btn('应用','appMenu()')+btn('全屏切换','fullscreen()')+btn('返回','closeModal()','gold')),845)}
function fullscreen(){(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>notify('浏览器未允许全屏'))}


function battleSave(){
 if(!fight||fight.won!==null||!fight.started)return null
 let {blocks,units,hero,lord,home,focus,grid,...rest}=fight
 return {...rest,blocks,units:units.map(({path,target,...u})=>({...u,repath:0})),lordIndex:units.indexOf(lord),lordLost:!!lord&&lord.hp<=0,heroIndex:units.indexOf(hero),heroLost:!!hero&&hero.hp<=0,focusIndex:blocks.indexOf(focus),unitPick}
}
function resume(){
 let b=P.battle;delete P.battle
 if(!b)return
 fight=b;b.home=b.blocks.find(v=>v.k===0);b.focus=b.blocks[b.focusIndex]||null
 b.lord=b.units[b.lordIndex]||(b.lordLost?{hp:0}:null);b.hero=b.units[b.heroIndex]||(b.heroLost?{hp:0}:null)
 paused=true;zoom=.5;unitPick=b.unitPick;notify('战局已恢复 · 点击继续')
}


const armyId=k=>k===21?11:k<6?k:k-3
const allied=u=>u.invader!==fight.defense
function initArmy(f){
 f.morale=[f.defense?74+f.rank:P.morale,f.defense?P.morale:74+f.rank]
 f.loss=[0,0];f.deployed=[0,0];f.bodies=[];f.recovered=0;f.uid=0;f.retreats=[0,0];f.sent=false
 for(let b of f.blocks){b.cool=0;b.lit=false;if(gate(b)){b.open=false;b.bridge=false;b.grate=false}}
}
const sideOf=u=>u.invader?0:1
function battleSpirit(u){let m=fight.morale[sideOf(u)];return clamp(.76+m*.004,.74,1.16)}
function casualty(u){
 let f=fight,j=sideOf(u)
 if(u.k>=11&&u.k<=13){f.morale[j]=Math.max(8,f.morale[j]-2);return}
 f.bodies.push({x:u.x,y:u.y,k:u.k,invader:u.invader,yaw:u.yaw||0,fallen:true,down:f.time,walk:u.walk,uid:u.uid})
 f.loss[j]++;f.morale[j]=clamp(f.morale[j]-(u.k>=6&&u.k<=8||u.k===14?9:clamp(88/Math.max(21,f.deployed[j]),1.35,3.8)),8,100)
 if(f.morale[j]<39){
 let group=f.units.filter(a=>sideOf(a)===j&&a.hp>0&&!a.flee&&!a.retreated&&[0,1,2,3,5,9,10,21].includes(a.k))
 for(let a of group.slice(0,Math.max(1,Math.ceil(group.length*.22)))){
 a.flee=f.morale[j]<23?12:3.4;a.retreated=true;f.retreats[j]++
 }
 }
}
function rescue(f){
 let mine=+f.defense,teams=f.units.filter(u=>allied(u)&&u.k===21&&u.hp>0).length
 if(f.defense)teams+=Math.min(6,P.army[11])
 let wounded=f.bodies.filter(u=>allied(u)&&u.k!==14&&u.k!==21&&(u.k<6||u.k===9||u.k===10))
 for(let u of wounded.slice(0,teams*2)){
 if(!f.defense)P.army[armyId(u.k)]++
 u.saved=true;f.recovered++
 }
 let change=f.won?(f.defense?13:10):-7
 P.morale=clamp(Math.round(.67*P.morale+.33*f.morale[mine])+change+Math.min(4,f.recovered),32,100)
 if(f.won)P.morale=Math.max(P.morale,Math.min(100,f.initialMorale+3))
}
function passiveTroops(u,dt,f){
 let j=sideOf(u)
 if(u.flee>0){
 let dest=u.invader?u.entry:mid(f.home)
 u.flee-=dt;u.moving=true;advance(u,dest,dt,true);if(ds(u,dest)<.47&&f.morale[j]<23)u.flee=99
 if(u.flee<=0)u.repath=0
 return true
 }
 if(u.k===21){
 let closest=null,best=100
 for(let a of f.units)if(a.k!==21&&a.invader===u.invader&&a.hp>0&&ds(a,u)<best){best=ds(a,u);closest=a}
 if(closest&&best>2.8){u.moving=true;advance(u,closest,dt,false)}
 return true
 }
 if(!u.invader&&!u.moving&&u.guardPost&&f.time<7&&ds(u,u.guardPost)>.45){
 u.moving=true;advance(u,u.guardPost,dt,false);return true
 }
 return false
}
function deployGuards(f){
 let count=f.defense?10+sumLv(1)*2:6+f.rank*2
 let pts=f.blocks.filter(b=>b.k===4||gate(b)||b.k===5).map(b=>mid(b));if(!pts.length)pts.push(mid(f.home))
 for(let i=0;i<count;i++){
 let p=pts[i%pts.length],q=safeSpot(pt(p.x+(40-p.x)*.17,p.y+(40-p.y)*.17),f.blocks)
 let u=summon([1,9,0,10,1,2,5,0][i%8],q,false,f.home.l)
 u.guardPost=q;u.yaw=Math.atan2(q.x-40,q.y-40)
 }
}
function unblocked(b){return gate(b)&&b.open&&b.grate&&b.bridge||b.k===11&&!b.spikes}
function toggleMachine(b,kind,auto=false){
 if(!b||b.hp<=0)return
 let f=fight
 if(f&&!f.defense&&!auto)return notify('只能操纵本城机关')
 if(kind==='open'||kind==='bridge'||kind==='grate'||kind==='spikes'){
 b[kind]=!b[kind];chime(123,63,.26,'triangle')
 if(f){f.dirty=true;f.units.forEach(u=>u.repath=0)}
 }else if(kind==='rocks'){
 if(b.cool>0)return notify('仍在装填')
 b.cool=f?14:4;effect('rocks',mid(b),null,2.85);chime(110,29,.41,'triangle')
 if(f)for(let u of f.units)if(u.invader&&ds(mid(b),u)<3.3){hurt(u,265+40*b.l);u.stun=.7}
 }else if(kind==='fire'){
 if(b.lit)return notify('烽火正在燃烧')
 b.lit=true;b.cool=f?90:35;effect('spark',mid(b))
 if(f){
 f.morale[1]=Math.min(100,f.morale[1]+12)
 for(let i=0;i<5;i++)summon([1,0,9,1,5][i],safeSpot(mid(b),f.blocks),false,f.home.l)
 }else P.honor+=1
 notify(f?'狼烟起，五名友军驰援':'烽火已燃，守军进入戒备')
 }
 if(!auto){save();if(modal==='machines')operations();else if(modal==='control')controlPanel(b);lastUi=''}
}
function controlsFor(b){
 let k=blockList().indexOf(b),control=(n,s)=>btn(n,'toggleMachine(blockList()['+k+'],\''+s+'\')','green')
 if(gate(b))return control(b.open?'关闭城门':'推开城门','open')+control(b.bridge?'升桥':'放桥','bridge')+control(b.grate?'落下暗闸':'抬起暗闸','grate')
 if(b.k===11)return control(b.spikes?'收起拒马':'展开拒马','spikes')
 if(b.k===10)return control(b.cool>0?'装填中':'释放落石','rocks')
 if(b.k===9)return control(b.lit?'烽火已燃':'点燃烽火','fire')
 return ''
}
const mechanism=b=>gate(b)||[9,10,11].includes(b.k)
function controlPanel(b){
 let k=blockList().indexOf(b)
 dialog('control',gate(b)?'城门绞盘':B[b.k][0],'<p>'+(gate(b)?'门扇开启、吊桥放下、暗闸抬起时可以通行。':B[b.k][8])+'</p>'+row(controlsFor(b))+'<p>'+btn('返回','closeModal()')+'</p>',660)
}
function operations(){
 let h=blockList().filter(b=>mechanism(b)&&!(b.hp<=0)).sort((a,b)=>Number(gate(b))-Number(gate(a))).map(b=>'<div class="line box"><span>'+(gate(b)?'城门':B[b.k][0])+'　'+b.x+' · '+b.y+'</span>'+row(controlsFor(b))+'</div>').join('')
 dialog('machines','城防机括','<small>城门、吊桥、暗闸均开启才可通行。落石打击周围 3.3 格，战时点烽火可召五名援军。</small><div class="scroll">'+(h||'无可用机关')+'</div>'+btn('返回','closeModal()','gold'),870)
}
function mechanismsTick(dt,f){
 for(let b of blockList()){
 if(b.cool>0){b.cool-=dt;if(b.cool<=0)b.lit=false}
 if(!f||!f.started||b.hp<=0)continue
 if(b.k===11&&b.spikes){
 for(let a of f.units)if(a.invader&&distB(a,b)<.6){a.cold=.7;if((a.stakes||0)<f.time){hurt(a,22);a.stakes=f.time+.8}}
 }
 if(!f.defense&&!(b.cool>0)){
 if(b.k===10&&f.units.some(u=>u.invader&&ds(u,mid(b))<2.6))toggleMachine(b,'rocks',true)
 if(b.k===9&&!f.sent&&(percent(f)>=13||f.time>28)){f.sent=true;toggleMachine(b,'fire',true)}
 }
 }
}
// Shared reverse distance field. Units following the same order use the same cost map.
let fields=new Map(),gridOwner=null
function route(u,f){
 if(gridOwner!==f.grid){gridOwner=f.grid;fields.clear()}
 const key=u.k+'_'+(f.focus?f.blocks.indexOf(f.focus):-1)
 let record=fields.get(key)
 if(!record){
 let cost=new Float64Array(N*N).fill(Infinity),prev=new Int16Array(N*N).fill(-1),dest=new Int16Array(N*N).fill(-1),queue=[],r=U[u.k][3],g=f.grid
 function add(i,n,v,b){
 if(n>=cost[i])return
 cost[i]=n;prev[i]=v;dest[i]=b;queue.push(i)
 }
 for(let i=0;i<f.blocks.length;i++){
 let b=f.blocks[i];if(b.hp<=0||b.k===8&&u.k!==4&&u.k!==11&&b!==f.focus||unblocked(b))continue
 let w=f.focus===b?-100:(u.k===4||u.k===11)&&b.k===8?-18:[3,1,13,10].includes(u.k)&&b.k>=4&&b.k<=7?-4:b.k===0?-1.5:0
 for(let z=Math.max(0,Math.floor(b.y-r));z<Math.min(N,b.y+b.s+r);z++)for(let x=Math.max(0,Math.floor(b.x-r));x<Math.min(N,b.x+b.s+r);x++){
 let j=z*N+x;if(!g[j]&&distB(pt(x+.5,z+.5),b)<r-.03)add(j,w,-1,i)
 }
 }
 let inq=new Uint8Array(N*N)
 for(let k=0;k<queue.length;k++){
 let j=queue[k],x=j%N;inq[j]=0
 for(let a of [x?j-1:-1,x<N-1?j+1:-1,j+N,j-N]){
 if(a<0||a>=N*N)continue
 let b=g[a];if(b&&b.k!==8&&!mechanism(b))continue
 let d=cost[j]+1+(b?Math.max(0,b.hp)/([2,11,4].includes(u.k)?170:70):0)
 if(d>=cost[a])continue
 cost[a]=d;prev[a]=j;dest[a]=dest[j]
 if(!inq[a]){inq[a]=1;queue.push(a)}
 }
 }
 fields.set(key,record={prev,dest})
 }
 let j=clamp(Math.floor(u.x),0,N-1)+N*clamp(Math.floor(u.y),0,N-1)
 u.path=[];u.target=f.blocks[record.dest[j]]
 if(!u.target){u.target=f.blocks.find(b=>b.hp>0&&distB(u,b)<1.3)||f.home;return}
 for(let n=0;n<100;n++){j=record.prev[j];if(j===-1)break;if(f.grid[j]){u.target=f.grid[j];break}
 u.path.push(pt(j%N+.5,(j/N|0)+.5))}
}
function separation(f,dt){
 let buckets=new Map()
 for(let u of f.units){
 let x=Math.floor(u.x*2),y=Math.floor(u.y*2)
 for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){
 let a=buckets.get((x+i)+(y+j)*200);if(!a)continue
 for(let b of a){
 let dx=u.x-b.x,dy=u.y-b.y,d=dx*dx+dy*dy
 if(d>.232||d<.000001)continue
 d=Math.sqrt(d);let m=(.48-d)*dt*4/d
 for(let s of [-1,1]){let o=s===1?u:b;if(o===f.lord&&view)continue
 let X=clamp(o.x+s*dx*m,.2,N-.2),Y=clamp(o.y+s*dy*m,.2,N-.2)
 if(!f.grid[Math.floor(Y)*N+Math.floor(X)]){o.x=X;o.y=Y}}
 }
 }
 let k=x+y*200;if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(u)
 }
}

// 城墙封闭时驻守哨位，出现缺口后沿共享距离场迎击。
let interception=null
function rallyDefenders(f){
 if(interception&&interception.grid===f.grid&&f.time<interception.next)return
 let steps=new Int16Array(N*N).fill(-1),source=new Int16Array(N*N).fill(-1),queue=[]
 for(let i=0;i<f.units.length;i++){
 let a=f.units[i];if(!a.invader||a.hp<=0||a.flee>0)continue
 let q=clamp(a.y|0,0,N-1)*N+clamp(a.x|0,0,N-1)
 if(f.grid[q]||source[q]>=0)continue
 queue.push(q);source[q]=i
 }
 for(let i=0;i<queue.length;i++){
 let q=queue[i]
 for(let x of [q+N,q-N,q%N?q-1:-1,q%N!==N-1?q+1:-1]){
 if(x<0||x>=N*N||f.grid[x]||source[x]>=0)continue
 source[x]=source[q];steps[x]=q;queue.push(x)
 }
 }
 interception={grid:f.grid,next:f.time+.31,steps,source}
}
function intercept(u,dt,f,enemy,r){
 if(!u.guardPost||!enemy||u.k===5||ds(u,enemy)<=r+.08&&(r>2||!lineBlocked(u,enemy))||u.flee>0)return false
 let c=(u.x|0)+N*(u.y|0),q=interception.steps[c]
 if(q<0)return true
 if(ds(u,enemy)>10&&ds(u,u.guardPost)<1.5)return true
 if(r>3&&ds(u,u.guardPost)>3&&ds(u,enemy)>7)return true
 advance(u,pt(q%N+.5,(q/N|0)+.5),dt,false);u.moving=true;return true
}
function lineBlocked(a,b){
 let n=Math.ceil(ds(a,b)*4)
 for(let i=1;i<n;i++){
 let q=fight.grid?.[Math.floor(a.x+(b.x-a.x)*i/n)+N*Math.floor(a.y+(b.y-a.y)*i/n)]
 if(q?.hp>0&&!unblocked(q))return true
 }
 return false
}
