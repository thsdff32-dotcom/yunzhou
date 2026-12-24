let walker={x:39.83,y:43.35,k:14,walk:0,yaw:pi,attack:0},keys={},holdStrike=false,focusObject=null,trainingDummy=0,runTime=0,skillTime=0,swingTime=0,stepping=0,lastAction=0
const people=[
 ['茶娘 · 许绾','春日新焙的云雾茶，给巡城的将士们也带些去吧。',8,13.9],
 ['铁匠 · 卢师傅','炉火正旺。陌刀破阵，长枪能隔着前排刺敌。',7.5,8.5],
 ['粮商 · 沈七','今日米价平稳。想买军粮，还是换些盘缠？',13.1,13.5],
 ['校尉 · 严朔','城头的弟兄正等着军令。要开营点兵吗？',8.6,10],
 ['驿使 · 阿芷','军报到了。西边哨所的情况，得请您亲自过目。',10.3,15.6],
 ['药师 · 青苓','草药能救急，带一包金疮药再出城吧。',14,9.5]
]
people.forEach(p=>{p[2]+=29;p[3]+=29});let npcs=people.map(([name,line,x,y],i)=>({name,line,x,y,k:15+i,id:i,walk:0,yaw:pi*.2,moving:false}))
const person=()=>fight?fight.lord:walker
const weapons=[['环首刀',115,1.52,.5,'近战横扫，最多击中三名敌人'],['龙胆枪',164,2.54,.74,'长距突刺，可贯穿沿线目标'],['角弓',137,19,.88,'远程射击，长射程高伤害'],['连弩',47,12,.24,'快速连射，按住左键持续射击']]
function clearKeys(){keys={};holdStrike=false;motion.block=false}
function release(){unlock()}
function exitWalk(){
 visited=null;
 if(view)transit();release();cancelTrial();view=0;field.style.cursor='default';lastUi='';focusObject=null;inspect=null;set('details','');set('cross','');set('vitals','');set('interact','');if(fight?.lord)fight.lord.repath=0
}
function enterWalk(mode=3){
 if(fight?.lord?.hp<=0)return notify('本场城主已撤离')
 if(fight&&!fight.lord){
 let pos=fight.defense?safeSpot(mid(fight.home)):safeSpot(fight.muster||pt(39.5,54))
 fight.lord=summon(14,pos,!fight.defense,tier());fight.lord.yaw=Math.atan2(40-pos.x,40-pos.y);fight.started=true
 }
 if(motion.owner!==person()){resetPose();swingTime=skillTime=0}if(motion.deck&&(!P.base.includes(motion.deck.obj)||distB(walker,motion.deck.obj)>1.3))resetPose();transit();
 if(!fight&&!motion.deck&&!motion.seat&&!canWalk(walker)){
 let q=safeSpot(walker)
 Object.assign(walker,q)
 }
 if(!view){yaw=person().yaw!==undefined?person().yaw-pi:0;pitch=-.045;speed=1}
 clearSelect();edit=false;field.style.cursor='crosshair';view=mode;lastUi='';paused=false;hold=null;clearKeys();ui();save();if(navigator.userActivation?.isActive)lockLook()
}
function toggleView(){if(view)enterWalk(view===3?1:3);else enterWalk()}
function canWalk(p,cityOnly=false){
 return p.x>=.1&&p.y>=.1&&p.x<=79.9&&p.y<=79.9&&!blockList().some(b=>!(b.hp<=0)&&distB(p,b)<.105&&!(unblocked(b)&&(!gate(b)||abs(p.x-b.x-.5)<.34)))
}
function locomotion(u,dx,dz){
 let a={x:u.x+dx,y:u.y},b={x:u.x,y:u.y+dz}
 if(canWalk(a))u.x=a.x
 b.x=u.x;if(canWalk(b))u.y=b.y
}
function town(dt){
 for(let u of npcs){
 if(u.job){daily(u,dt);continue}
 let i=u.id
 if(!canWalk(u)){Object.assign(u,safeSpot(u));u.dest=null}
 if(view&&ds(walker,u)<1.86){
 u.moving=false;u.yaw=Math.atan2(walker.x-u.x,walker.y-u.y);continue
 }
 if(!u.dest||elapsed>u.until){
 let p=people[i];u.dest=safeSpot(pt(p[2]+rand(-1.05,1.05),p[3]+rand(-1.1,1.1)));u.until=elapsed+rand(3,6)
 }
 let d=ds(u,u.dest);u.moving=d>.15&&u.until-elapsed>1.2
 if(u.moving){
 u.yaw=Math.atan2(u.dest.x-u.x,u.dest.y-u.y)
 let x=u.x,y=u.y;locomotion(u,sin(u.yaw)*dt*.77,cos(u.yaw)*dt*.77)
 if(x===u.x&&y===u.y){u.dest=null;u.moving=false}
 u.walk+=dt*6
 }
 }
}
let visited=null,visitUntil=0;function near(){
 let u=person(),best=2.1,obj=null
 if(motion.seat)return {name:"起身"};if(motion.deck)return {name:"休息 · 下楼"};if(fight)return fight.defense?fight.blocks.find(b=>mechanism(b)&&b.hp>0&&distB(u,b)<1.46):null;if(visited&&elapsed<visitUntil&&(visited.s?distB(u,visited):ds(visited,u))<2.5)return visited
 for(let a of [...street,...npcs,...P.base]){
 let p=a.s?mid(a):a,d=a.s?distB(u,a):ds(u,a)
 if(d>(a.s?1.55:1.87))continue
 let aim=((-sin(yaw))*(p.x-u.x)-cos(yaw)*(p.y-u.y))/(ds(p,u)||1)
 let score=d-aim*1.11+(a.s?.4:0)+(a.k===8?.43:0)
 if(score<best){obj=a;best=score}
 }
 return obj
}
function nearby(i){if(motion.seat)stand();if(motion.deck)stand();visited=npcs[i];visitUntil=elapsed+4;let p=people[i];Object.assign(walker,safeSpot(pt(npcs[i].x,npcs[i].y+1)));yaw=Math.atan2(walker.x-npcs[i].x,walker.y-npcs[i].y);pitch=-.08;closeModal()}
function npcMenu(){if(trial){notify("按 Tab 退出试射");return}
 dialog('npc','云州坊巷',btn('巡城路引 · 街巷与城防','touring()','gold')+'<div class="grid">'+people.map(([name],i)=>'<div class="card">'+img(i+24)+'<h3>'+name+'</h3>'+btn('前往拜访','nearby('+i+')','green')+'</div>').join('')+'</div>',890)
}
let dialogPerson=-1;function speak(u){dialogPerson=u.id;
 let i=u.id
 let actions=[
 btn('接下送茶委托','tea()','gold')+btn('品茶','gift(0)'),
 btn('挑选与锻造','armory()','gold')+btn('校场试射','closeModal();practice()'),
 btn('买粮 150 · 花费 95 钱','trade(0)','green')+btn('卖粮 150 · 得 75 钱','trade(1)'),
 btn('开营练兵','trainView()','gold')+(P.task===1?btn('送上热茶','tea()','green'):btn('守城部署','raidScreen()')),
 btn('查看战报','reports()')+btn('领取军饷','gift(4)','gold'),
 btn('领取金疮药','gift(5)','gold')+btn('补充医官','train(5)')
 ]
 u.salute=elapsed+1;u.attack=.26;chime(490+i*35,330,.19)
 dialog('talk',u.name,'<div class="row"><img style="width:165px;height:195px" src="'+art[u.k+9]+'"><div style="max-width:380px;text-align:left"><p>'+u.line+'</p><small>民望 '+P.bond+'　'+(P.task===1?'委托 · 送茶给严朔':'')+'</small></div></div>'+row(actions[i]||btn("好，你且忙去","closeModal()","gold")),700)
}
function tea(){
 if(!P.task){P.task=1;notify('请将茶送给校尉严朔 · 按 M 寻人')}
 else if(P.task===1&&dialogPerson===3){P.task=2;P.bond+=5;P.gold+=320;P.honor+=5;notify('委托完成　铜钱 +320　声望 +5')}
 else notify(P.task===1?'严朔在兵营附近等你':'将士们都喝过热茶了')
 closeModal();change()
}
function gift(i){
 if(P.gifts[i]&&Date.now()-P.gifts[i]<180000)return notify('已领取过，请三分钟后再来')
 P.gifts[i]=Date.now();P.bond++
 if(i===0){P.food+=95;notify('茶香满袖　粮草 +95')}
 if(i===4){P.gold+=165;notify('军饷入库　铜钱 +165')}
 if(i===5){P.medicine=(P.medicine||0)+1;notify('金疮药 +1 · 战场按 H 使用')}
 closeModal();change()
}
function trade(i){if(i?P.food<150:P.gold<95)return notify('资源不足')
 P.food+=i?-150:150;P.gold+=i?75:-95;change();notify('交易完成　铜钱 '+fmt(P.gold)+'　粮草 '+fmt(P.food))}
function useBuilding(b){
 let k=gate(b)?14:b.k;let choices=[btn('点将','heroView()')+btn('远征','leaveExp()'),btn('训练军队','trainView()'),btn('锻造兵器','armory()'),btn('购粮','trade(0)'),btn('登楼瞭望','lookout()'),btn('试射','testShot(5)'),btn('试射','testShot(6)'),btn('引动寒潮','testShot(7)'),btn('巡视城防','raidScreen()')][k]||"";choices+=extraActions(b)
 dialog('use',(gate(b)?"城门":B[k][0])+' · '+b.l+' 级','<div class="row"><img style="width:175px;height:170px" src="'+art[artB(gate(b)?14:k)]+'"><div>'+B[k][8]+'<p>耐久 '+maxHP(b)+'</p></div></div>'+row(choices+btn('升级 '+price(b)+' 钱','walkUpgrade()','green',b.l>=limit(k))),720)
}
function leaveExp(){exitWalk();expedition()}
function lookout(){closeModal();exitWalk();elevation=1.18;zoom=.88;notify('俯瞰全城 · 按 V 回到巡城视角')}
function testShot(k){closeModal();let p=mid(focusObject);effect(k===7?'frost':k===6?'stone':'shell',p,pt(p.x,p.y+4),3,2);chime(142,32,.44,'triangle')}
function walkUpgrade(){let b=focusObject;closeModal();selected=b;upgrade();clearSelect()}
function armory(){
 dialog('armory','铸兵阁','<div class="grid" style="grid-template-columns:1fr 1fr">'+weapons.map(([n,d,r,t,note],i)=>'<div class="card"><h3>'+n+'　·　锻 '+P.forge[i]+' 阶</h3><p>'+note+'<br>伤害 '+Math.round(d*(1+.13*P.forge[i]))+'　射程 '+r+'　间隔 '+t+' 秒</p>'+row(btn(P.weapon===i?'已装备':'装备','equip('+i+');armory()','green')+btn(P.forge[i]<5?'锻造 '+((P.forge[i]+1)*210)+' 钱':'已满阶','forge('+i+')','gold',P.forge[i]===5))+'</div>').join('')+'</div><small>铜钱 '+fmt(P.gold)+'　·　亲征时按数字键 1–4 即时切换</small>',875)
}
function equip(i){P.weapon=i;lastUi='';chime(530,880,.125);save()}
function forge(i){let c=210*(P.forge[i]+1);if(P.gold<c)return notify('铜钱不足');P.gold-=c;P.forge[i]++;chime(990,220,.3);armory();save()}
function aimTargets(u,r,wide=false){
 if(!fight)return []
 let f=fight
 return [...f.units.filter(v=>v.invader!==u.invader),...(u.invader?f.blocks:[])].filter(v=>{
 if(v.hp<=0)return false
 let p=v.s?mid(v):v,d=v.s?distB(u,v):ds(u,v)
 if(d>r||!v.s&&r<3&&lineBlocked(u,v))return false
 let dot=((u.x-p.x)*sin(yaw)+(u.y-p.y)*cos(yaw))/(ds(u,p)||1)
 return wide||dot>(r>3?.922:.31)-(v.s?.14:0)
 }).sort((a,b)=>ds(u,a.s?mid(a):a)-ds(u,b.s?mid(b):b))
}
function special(){if(trial)return
 let u=person();if(!u||u.hp<=0||skillTime>0||paused)return
 skillTime=9;for(let a of aimTargets(u,3.2,true))hurt(a,205+tier()*12)
 effect('flame',u,null,3.2);chime(175,24,.62,'triangle');u.attack=.26
}
function med(){
 if(!fight||!fight.lord||fight.lord.hp<=0)return
 if(!P.medicine)return notify('暂无金疮药 · 巡城时拜访药师')
 P.medicine--;let u=fight.lord;u.hp=Math.min(u.max,u.hp+420);effect('heal',u,u);save()
}
function reinforce(){
 let f=fight,u=person()
 if(!view||!f||f.defense||paused)return
 let p=nearestFront(u)
 let first=unitPick,n=0
 for(let j=0;j<3;j++){
 let i=f.deploy.findIndex(v=>v>0);if(i<0)break
 unitPick=i
 let q=safeSpot(abs(p.x-40)>abs(p.y-40)?pt(p.x,p.y+(j-1)*.68):pt(p.x+(j-1)*.68,p.y))
 if(!border(q))continue
 deploy(q);n++
 }
 unitPick=f.deploy[first]?first:f.deploy.findIndex(v=>v>0)
 notify(n?'近侧城外增援 '+n+' 名部下':'暂无援军或附近城外被占用')
}
function runPlayer(dt){
 swingTime=Math.max(0,swingTime-dt);skillTime=Math.max(0,skillTime-dt);eyeShake=Math.max(0,eyeShake-dt)
 if(!view)return
 let u=person()
 if(!u||u.hp<=0){notify('城主负伤，返回指挥视角');exitWalk();return}
 motionTick(dt,u);if(u.stun>0||motion.stagger||motion.dodge||motion.seat||motion.deck?.arriving){u.moving=false;return}
 let turn=(+!!keys.ArrowLeft)-(+!!keys.ArrowRight)
 yaw+=turn*dt*2.4
 let forward=(+!!(keys.KeyW||keys.ArrowUp))-(+!!(keys.KeyS||keys.ArrowDown)),side=(+!!keys.KeyD)-(+!!keys.KeyA),len=Math.hypot(forward,side)
 let sp=(keys.ShiftLeft?4.66:1.96)*dt/(len||1)
 u.yaw=pi+yaw;u.moving=len>0
 if(motion.block)sp*=.47;if(motion.deck&&len){let x=u.x+(-sin(yaw)*forward+cos(yaw)*side)*sp,y=u.y+(-cos(yaw)*forward-sin(yaw)*side)*sp;if(P.base.some(b=>b.k===motion.deck.obj.k&&!gate(b)&&x>b.x&&x<b.x+b.s&&y>b.y&&y<b.y+b.s)){u.x=x;u.y=y;u.walk+=sp*5}}else if(len){locomotion(u,(-sin(yaw)*forward+cos(yaw)*side)*sp,(-cos(yaw)*forward-sin(yaw)*side)*sp);u.walk+=sp*5}
 if(holdStrike)strike()
}
function walkUI(){
 let f=fight,u=person()
 if(!u)return
 let key='walk'+[view,P.weapon,!!f,paused,Math.ceil(f?.remaining),Math.ceil(skillTime),P.medicine,P.task].join('/')
 if(lastUi===key)return;lastUi=key
 set('top',btn(view===1?'第一人称　V':'第三人称　V','toggleView()')+row((f?btn(clock(Math.ceil(f.remaining))+(paused?'　继续':'　暂停'),'togglePause()'):btn('路引','touring()')+btn('访民录　M','npcMenu()'))+btn('武库','armory()')+btn('俯视指挥　Tab','exitWalk();ui()','gold')))
 set('bar','');set('side','');set('details','');set('threat','');set('notice',paused?'战斗暂停':!f&&P.task===1?'委托 · 将茶送给严朔':'')
 set('cross','<i></i>')
 set('bottom','<div class="panel walkHelp">WASD 移动　Shift 跑步　Alt 切换鼠标　I 灵敏度<br>空格跳跃　左攻右挡　C 闪避　'+(f?(f.defense?'F 机括 T 箭雨 H 药 ×':'R 增援 F 集火 T 箭雨 H 药 ×')+(P.medicine||0):'F 互动　M 寻人')+'　V 换视角</div>'+row(weapons.map((a,i)=>btn((i+1)+' '+a[0],'equip('+i+')',i===P.weapon?'green':'')).join('')+btn('Q '+(skillTime>0?Math.ceil(skillTime)+' 秒':'破军'),'special()','red')))
}
function guide(){dialog('guide','云州城 · 行军录','<div style="text-align:left;line-height:1.78"><p><em>经营与布阵</em>　点建筑查看详情。直接长按任意建筑约 0.3 秒，拖到绿色区域松手。布阵可连铺城墙、拆除、撤销和保存三套方案。滚轮缩放，右键旋转，空地拖动平移。</p><p><em>巡城</em>　按 V 进入城主视角。WASD 移动，Shift 跑步。点击后自由环视，Alt 释放或锁定鼠标，I 调灵敏度，滚轮调节第三人称距离。空格跳跃，F 与附近人物、建筑互动，M 拜访六位居民或打开巡城路引。</p><p><em>出征</em>　红线外自由投兵，Z 切换队形，长按连续部署。集火指定建筑。摧毁太守府或 60% 的建筑获胜，全部摧毁获三星。敌军定时来袭，可在设置中关闭。</p><p><em>亲征</em>　点击亲征或按 V 直接加入。V 切换第一与第三人称，Tab 返回指挥并交给电脑接管。准星指到哪就打哪。T 召唤箭雨，R 增援三名部下，F 集火，1–4 切换武器，按住左键攻击，右键格挡，C 闪避，Q 破军，H 用药。P 暂停。</p></div>'+btn('继续','closeModal()','gold'),870)}



let trial=null
const dummy=new T.Group()
scene.add(dummy);dummy.visible=false
model(bake('testpost',()=>{
 box(wood,0,.26,0,.043,.52,.044)
 for(let j of [-1,1])rod(walnut,[0,.24,0],[j*.156,.008,.114],.018)
 for(let i=0;i<5;i++)tube([wood,white,ver,sand,red][i],0,.46,.009*i,.245-.047*i,.026,.245-.047*i,24,pi/2)
}),dummy)
function nextDummy(){
 let u=walker
 for(let i=0;i<24;i++){
 let a=yaw+(i===0&&!trial.score?0:rand(-.69,.69)),r=rand(2.3,3.95)
 let p=pt(u.x-sin(a)*r,u.y-cos(a)*r)
 if(canWalk(p)&&!npcs.some(n=>ds(p,n)<.45)){trial.target=p;break}
 }
 if(!trial.target)trial.target=safeSpot(pt(u.x-sin(yaw)*2,u.y-cos(yaw)*2))
 dummy.position.set(trial.target.x,0,trial.target.y);dummy.rotation.y=Math.atan2(u.x-trial.target.x,u.y-trial.target.y)
 dummy.visible=true
}
function practice(){
 if(fight)return
 enterWalk(1);resetPose()
 Object.assign(walker,safeSpot(pt(39.5,49.9)));yaw=0;pitch=-.055
 trial={score:0,t:30,left:0,target:null,weapon:P.weapon}
 equip(2);nextDummy();notify('校场试射 · 30 秒内命中 6 靶　移动鼠标瞄准，左键射击')
}
function aimScore(){
 if(!trial||!trial.target||!dummy.visible)return
 let p=trial.target,u=walker,d=ds(p,u),dev=Math.abs(Math.atan2(sin(yaw-dummy.rotation.y),cos(yaw-dummy.rotation.y)))
 let w=P.weapon
 if(d<=weapons[w][2]&&dev<Math.atan2(.32,d)&&abs(pitch+Math.atan2(.16,d))<(view===3?.25:.17)){
 trial.score++;trial.left=.52
 effect('spark',p);effect('arrow',u,p);chime(430,1080,.2)
 dummy.visible=false;trial.target=null
 }
}
function trialTick(dt){
 if(!trial)return
 trial.t-=dt;trial.left-=dt
 if(trial.t<=0||trial.score>=6){
 let n=trial.score;cancelTrial()
 let win=n>=6&&(!P.gifts.range||Date.now()-P.gifts.range>180000)
 if(win){P.gold+=220;P.honor+=6;P.gifts.range=Date.now();save()}
 dialog('range','校场试射','<h2>命中 '+n+' / 6</h2><p>'+(win?'校尉赏赐　铜钱 +220　声望 +6':n===6?'百步穿杨！每三分钟可领一次赏赐。':'试着移动鼠标调整方向，等准星对准靶心再射击。')+'</p>'+row(btn('再来一次','closeModal();practice()')+btn('继续巡城','closeModal()','green')),680);return
 }
 if(!trial.target&&trial.left<=0)nextDummy()
}
function cancelTrial(){if(!trial)return;dummy.visible=false;let k=trial.weapon;trial=null;equip(k);set('notice','');lastUi=''}
function trialUI(){
 if(!trial)return
 let p=trial.target&&project(trial.target,.85)
 if(p)caption(p,'靶心')
 let t='校场试武　'+Math.ceil(trial.t)+' 秒　·　命中 '+trial.score+' / 6'
 if($('notice').textContent!==t)$('notice').textContent=t
}



const motion={block:false,dodge:0,energy:100,stagger:0,cd:0,jump:0,vy:0,seat:null,deck:null,height:0,flash:0,owner:null}
let follow=1.43,armLength=1.43,freeLook=false,transition=null
const glideCam=new T.PerspectiveCamera()
function transit(){
 if(!stamp)return
 transition={time:elapsed,from:cam.position.clone(),rot:cam.quaternion.clone(),projection:cam.projectionMatrix.clone(),ortho:cam===ortho}
}
function smoothView(){
 if(!transition)return
 let a=transition,t=clamp((elapsed-a.time)/.47,0,1)
 if(t===1){transition=null;return}
 let v=t*t*(3-2*t)
 glideCam.position.lerpVectors(a.from,cam.position,v)
 glideCam.quaternion.slerpQuaternions(a.rot,cam.quaternion,v)
 let m=glideCam.projectionMatrix.elements,b=cam.projectionMatrix.elements
 for(let i=0;i<16;i++)m[i]=a.projection.elements[i]*(1-v)*(a.ortho?16:1)+v*b[i]*(cam===ortho?16:1)
 glideCam.projectionMatrixInverse.copy(glideCam.projectionMatrix).invert();cam=glideCam
}
document.addEventListener('mouseup',e=>{if(!e.button)holdStrike=false;if(e.button===2)motion.block=false})
function resetPose(){
 Object.assign(motion,{owner:person(),block:false,dodge:0,stagger:0,jump:0,vy:0,deck:null,seat:null,height:0,energy:100,cd:0})
}
function jump(){
 if(paused||motion.jump>0||motion.vy>0||motion.dodge>0)return
 if(motion.seat)return stand()
 motion.vy=3.08;chime(105,44,.115,'triangle')
}
function evade(){
 if(paused||motion.energy<25||motion.cd>0||motion.jump||motion.seat||motion.deck)return
 motion.energy-=25;motion.cd=.75;motion.dodge=.33;motion.block=false
 let x=+!!keys.KeyD- +!!keys.KeyA,z=+!!keys.KeyS- +!!keys.KeyW
 motion.angle=yaw+Math.atan2(x,z);chime(130,51,.18)
}
function motionTick(dt,u){
 let m=motion;adjustHero(u)
 for(let k of ['stagger','dodge','flash','cd'])m[k]=Math.max(0,m[k]-dt)
 if(!m.block&&!m.dodge)m.energy=Math.min(100,m.energy+dt*19)
 if(m.energy<2)m.block=false
 if(m.jump||m.vy>0){m.vy-=8.7*dt;m.jump=Math.max(0,m.jump+m.vy*dt);if(!m.jump){m.vy=0;chime(105,42,.083,'triangle')}}
 let seat=m.seat,deck=m.deck,base=seat?seat.level:deck?deck.level:0
 m.height+=(base-m.height)*(1-Math.exp(-dt*7))
 u.alt=m.height+m.jump
 if(seat||deck?.arriving){
 let target=seat||deck,f=1-Math.exp(-dt*6)
 u.x+=(target.x-u.x)*f;u.y+=(target.y-u.y)*f
 if(deck&&ds(u,target)<.04)deck.arriving=false
 }
 if(m.dodge>0)locomotion(u,dt*4.38*sin(m.angle),dt*4.38*cos(m.angle))
}
function climb(){
 let b=focusObject,q=mid(b)
 if(b.k===4){q.x+=.15;q.y-=.33;pitch=-.25;yaw=0}motion.deck={...q,level:(b.k===4?.98:1.14)*(1+.034*(b.l-1)),obj:b,arriving:true,returnTo:pt(walker.x,walker.y)}
 closeModal();notify('已登高 · F 坐下或下楼')
}
function sit(a=focusObject){
 let p=a.s?mid(a):a,k=a.s?a.k:-1,d=motion.deck
 motion.seat={elevation:k===12||k===13?.192:k===0?.16:.084,x:d?walker.x:p.x+(k===13?.79:0),y:d?walker.y:p.y+(k===12?.34:k===13?1.245:k===0?1.59:0),level:d?d.level-.063:k===12||k===13?.037:-.058,returnTo:pt(walker.x,walker.y)}
 yaw=pi;pitch=-.06;closeModal()
}
function stand(){
 if(motion.seat){Object.assign(walker,motion.seat.returnTo);motion.seat=null}
 else if(motion.deck){Object.assign(walker,safeSpot(walker));motion.deck=null}
 closeModal()
}
function extraActions(a){
 let k=a.k
 return (mechanism(a)?btn('操控机括','controlPanel(focusObject)','green'):'')+([4,8].includes(k)&&!gate(a)?btn('登上'+B[k][0],'climb()','gold'):'')+([0,12,13].includes(k)?btn(k===0?'坐在石阶':'入座休息','sit()','gold'):'')+(k===13?btn('犒军 · 150 粮','feast()'):'')
}
function feast(){
 if(P.food<150||P.morale>=100)return notify('粮草不足或士气已满')
 P.food-=150;P.morale=Math.min(100,P.morale+8);closeModal();change();notify('犒赏三军 · 士气 '+P.morale)
}
function interact(){
 if(trial)return
 if(motion.seat)return stand()
 if(motion.deck)return dialog('deck','城头瞭望',row(btn('坐下休憩','sit(motion.deck.obj)')+btn('沿梯而下','stand()','gold')),540)
 let a=near();if(!a)return notify('靠近人物或建筑按 F，按 M 寻访')
 focusObject=a
 if(fight)return controlPanel(a)
 if(a.prop===0)return sit(a)
 if(a.prop===1)return dialog('bulletin','城防告示','<p>今日值守　'+(10+sumLv(1)*2)+' 人　·　士气 '+P.morale+'</p><p>斥候回报，'+rivals[P.enemy]+' 正在边境集结。<br>入夜后请合拢城门，守城时点燃烽火可召来援军。</p>'+row(btn('检查机括','operations()')+btn('查看敌情','raidScreen()','gold')),650)
 if(a.prop===2){motion.energy=100;effect('spark',a);return notify('掬一捧井水，体力恢复')}
 a.s?useBuilding(a):speak(a)
}
const customs=[
 ['坊正 · 陈伯',18,'talk',16.53,21.48,'今早南市开了，盐车已过了城门。'],
 ['织娘 · 筱云',17,'talk',16.56,22.14,'陈伯说今年要修城，我也能帮忙缝些护腕。'],
 ['守门卒 · 薛正',0,'lean',17.49,24.81,'落闸前记得看看城外还有没有自己人。'],
 ['脚夫 · 小五',16,'carry',19.43,21.62,'还剩三箱铁镞，赶在天黑前送到营里。'],
 ['井边人 · 沅娘',15,'water',21.56,16.91,'深井水甘，正好给将士们煮茶。'],
 ['更夫 · 丁九',19,'sweep',19.68,23.73,'落叶又多了，雨天小心石板。'],
 ['琴师 · 怀素',20,'sit',10,15.69,'高亭一曲，城头的更鼓也能入调。'],
 ['巡卒 · 彭七',1,'patrol',22.47,19.6,'弓弦最怕沾雨，得好好护着。'],
 ['小二 · 阿成',16,'carry',15.3,11.48,'迎客的酒温好了，城主可要犒军？'],
 ['看客 · 长庚',18,'sit',13.71,10.74,'坐在这里能望见整条长街。']
]
for(let [name,k,job,x,y,line] of customs){x+=21;y+=21;npcs.push({name,line,k,job,x,y,home:pt(x,y),id:npcs.length,walk:0,yaw:0,moving:false,until:0})}
function daily(u,dt){
 let j=u.job,o=u.home
 if(j==='sit'){
 let b=P.base.find(b=>b.k===(u.id===12?12:13))
 if(b){let p=mid(b);u.x=p.x-(b.k===13?.79:0);u.y=p.y+(b.k===13?1.245:-.31);u.alt=.045;u.yaw=0;u.task=j;return}
 j='patrol'
 }
 u.alt=0
 if(j==='water'&&street[2])o=pt(street[2].x,street[2].y+.52)
 if(j==='lean'){let wall=P.base.find(b=>b.k===8&&!gate(b)&&b.y===46&&b.x===38)||P.base.find(b=>b.k===8);if(wall)o=pt(wall.x+.5,wall.y-.2)}
 if(!u.dest||elapsed>u.until){
 let roam=['carry','patrol','sweep'].includes(j)||j!=='talk'&&!u.rested
 u.rested=roam;u.until=elapsed+rand(5,11)
 u.dest=safeSpot(roam?pt(o.x+rand(-1.3,1.3),o.y+rand(-.67,.67)):o)
 if(!canWalk(u))Object.assign(u,safeSpot(o))
 }
 let d=ds(u,u.dest)
 u.moving=d>.08&&elapsed<u.until-1.45&&(!view||ds(u,walker)>.89)
 u.task=u.moving&&j!=='carry'?'':j
 if(u.moving){
 u.yaw=Math.atan2(u.dest.x-u.x,u.dest.y-u.y)
 locomotion(u,sin(u.yaw)*dt*.56,cos(u.yaw)*dt*.56);u.walk+=dt*5
 }else u.yaw=j==='talk'?(u.id===6?0:pi):j==='sweep'?.74:pi
 if(view&&ds(u,walker)<1.26)u.yaw=Math.atan2(walker.x-u.x,walker.y-u.y)
}
function tour(i){
 if(motion.seat)stand();if(motion.deck)stand()
 let a=street[i]||P.base.find(b=>i===3?gate(b):b.k===[12,13,4,9,10,11,8,0][i-4])
 if(!a)return notify('城内尚未修建')
 let p=a.s?mid(a):a;visited=a;visitUntil=elapsed+4
 Object.assign(walker,safeSpot(pt(p.x,p.y+(a.s?a.s/2:0)+.54)));yaw=Math.atan2(walker.x-p.x,walker.y-p.y);pitch=-.21;closeModal()
}
function touring(){
 dialog('tour','巡城路引','<div class="grid">'+['长凳','告示','井台','城门','六角亭','酒楼','箭楼','烽火台','落石台','拒马','城墙','石阶'].map((s,i)=>btn(s,'tour('+i+')')).join('')+'</div><p>抵达后按 F 互动</p>'+btn('访民录','npcMenu()','gold'),670)
}
function pose(u,g,leg,shin,arm,sword,a){
 let t=elapsed*3+u.x,hero=u===person(),j=u.task
 g.rotation.x=g.rotation.z=0
 if(hero){
 let m=motion
 if(sword){sword.rotation.z=0;sword.rotation.x=P.weapon>1?1.33:1.61;arm[0].position.z=0}
 if(m.block){arm[0].rotation.x=-1.39;arm[0].rotation.z=-.77;arm[1].rotation.x=-1.32;g.rotation.y=-.46;if(sword)sword.rotation.z=.74}
 else if(sword&&P.weapon<2){
 let q=1-(u.attack||0)/.26,slash=sin(pi*q),reach=sin(pi*clamp(q*1.3-.15,0,1)),side=u.combo?-1:1
 g.rotation.y=.08+.72*sin(q*tau)*side;g.rotation.x=reach*.17
 arm[0].rotation.z=-.11-.9*sin(q*tau)*side;arm[0].rotation.x=-.49-1.19*slash
 arm[1].rotation.x=-.4-.59*reach
 sword.rotation.x=P.weapon?1.53+reach*1.26:1.65+reach*1.26
 sword.rotation.z=P.weapon?.08:side*1.23*sin(q*tau)
 arm[0].position.z=.14*reach
 }
 if(m.dodge){let dip=sin(pi*m.dodge/.33);g.rotation.x=.45*dip;g.rotation.z=-.43*dip*cos(yaw-m.angle);g.position.y-=.094*dip;leg[0].rotation.x-=.57*dip;shin[0].rotation.x+=1.02*dip}
 if(m.jump){leg[0].rotation.x-=.83;shin[0].rotation.x+=1.07;leg[1].rotation.x+=.34}
 if(m.stagger)g.rotation.x=-.21
 }
 if(j==='sit'||hero&&motion.seat){leg.forEach(o=>o.rotation.x=-1.41);shin.forEach(o=>o.rotation.x=1.38);arm.forEach(o=>o.rotation.x=-.83)}
 if(j==='lean')g.rotation.x=-.19
 if(j==='sweep'){g.rotation.x=.24;arm[0].rotation.x=-.74+.28*sin(t);arm[1].rotation.x=-.61;g.rotation.y=.43*sin(t)}
 if(j==='water'){g.rotation.x=.12+.47*(1+sin(t*.54))*.5;arm[0].rotation.x=-.83-.6*sin(t*.54)}
 if(j==='talk')arm[0].rotation.x=-.64+.52*sin(t)
 if(j==='carry')arm.forEach(o=>o.rotation.x=-1.14)
}
function propFor(u,o){
 let j=u.job;if(!['carry','sweep','water'].includes(j))return
 let v=model(bake(j,()=>{
 if(j==='carry'){box(wood,0,.39,.197,.31,.204,.211);for(let i of [-1,1])box(black,i*.107,.39,.197,.018,.21,.221)}
 if(j==='water'){tube(walnut,0,.138,.24,.077,.148,.092);for(let i of [-1,1])tube(bronze,0,.14+i*.042,.24,.092,.012)}
 if(j==='sweep'){rod(wood,[-.1,.63,-.03],[-.1,.083,.34],.012);tube(0xa68354,-.1,.077,.34,.087,.15,.026,8)}
 }),o.userData.parts.g,0,0,0,false);o.userData.prop=v
}

// 关外军令
let forming=false,chooseLord=false,handPan=null,edgeX=0,edgeY=0,loose=false,lockTicket=0,lastLook='',scaleMix=0,walkingScale=1,arrowOrder=null,bookTime=0,glide=0
const encirclement=()=>fight?.rank>=5?12:11
const lines=new T.Group()
markers.add(lines)
for(let j of [11,12,40]){
 let path=[[-j,-j],[j,-j],[j,j],[-j,j]].map(([x,z])=>new V(40+x,.052,40+z))
 let m=new T.LineLoop(new T.BufferGeometry().setFromPoints(path),new T.LineBasicMaterial({color:j===40?0xf2c675:0xff6446}))
 m.userData.r=j;lines.add(m)
 for(let i=0;i<4;i++){
 let n=single(new T.PlaneGeometry(j*2,j===40?.14:.23),lightMat(j===40?0xc8a875:0x922f19,.57),lines)
 n.rotation.x=-pi/2;n.rotation.z=i*pi/2;n.position.set(40+j*sin(i*pi/2),.028,40+j*cos(i*pi/2));n.userData.r=j
 }
}
let pMarker=single(new T.RingGeometry(.68,.78,36),lightMat(0xf2cd78,.91),markers)
pMarker.rotation.x=-pi/2
const preview=new T.InstancedMesh(new T.RingGeometry(.185,.235,14).rotateX(-pi/2),lightMat(0xfece75,.95),12)
preview.frustumCulled=false;markers.add(preview)
function nearestFront(u){
 let x=clamp(u.x,.6,N-.6),y=clamp(u.y,.6,N-.6),r=encirclement()+.65
 if(abs(x-40)>abs(y-40))x=40+Math.sign(x-40)*Math.max(r,abs(x-40))
 else y=40+(y<40?-1:1)*Math.max(r,abs(y-40))
 return pt(x,y)
}
function positions(p){
 let n=Math.min(fight.deploy[unitPick]||0,[1,5,7,12][P.detachment]),res=[]
 let z=Math.atan2(p.x-40,p.y-40)
 for(let i=0;i<n;i++){
 let a=P.detachment===2?(i%2?1:-1)*Math.ceil(i/2):P.detachment===3?i%4-1.5:i-(n-1)*.5
 let b=P.detachment===2?abs(a):P.detachment===3?Math.floor(i/4):0
 let q=pt(clamp(p.x+(cos(z)*a+sin(z)*b)*.62,.24,N-.24),clamp(p.y+(-sin(z)*a+cos(z)*b)*.62,.24,N-.24))
 if(border(q))res.push(q)
 }
 return res.length?res:[p]
}
function sendOrder(p){
 if(!border(p))return notify('红线以内是敌军控制区')
 forming=true
 let k=unitPick
 for(let q of positions(p)){if(unitPick!==k||!fight.deploy[k])break;deploy(q)}
 forming=false;chime(169,61,.14,'triangle');save()
}
function cycleLine(){P.detachment=(P.detachment+1)%4;lastUi='';ui();save()}
function chooseEntry(){chooseLord=!chooseLord;rallyMode=false;lastUi='';ui()}
function battleOverlay(){
 let open=!!fight&&!fight.defense&&!view&&!aid
 lines.visible=!view
 for(let o of lines.children)o.visible=o.userData.r===40||open&&o.userData.r===encirclement()
 pMarker.visible=open&&!fight.lord
 if(pMarker.visible){let v=fight.muster||pt(39.5,54);pMarker.position.set(v.x,.06,v.y)}
 preview.count=0
 if(open&&currentCell&&border(currentCell)&&!rallyMode&&unitPick>=0&&currentCell.x<N){
 for(let q of chooseLord?[currentCell]:positions(currentCell))preview.setMatrixAt(preview.count++,mat.makeTranslation(q.x,.058,q.y))
 preview.instanceMatrix.needsUpdate=true
 }
}
function inputPanel(){
 dialog('mouse','视角与操控','<p>鼠标灵敏度　<em id="sn">'+P.sensitivity.toFixed(1)+' 倍</em></p><input style="width:85%;accent-color:#d4ad6c" type="range" min=".3" max="3.2" step=".1" value="'+P.sensitivity+'" oninput="P.sensitivity=+this.value;set(\'sn\',P.sensitivity.toFixed(1)+\' 倍\');save()"><p>点击画面或按 L 锁定视角。按 Alt 释放光标，再按一次回到战场。<br>浏览器不支持锁定时，把鼠标移到画面边缘可持续转向。<br>按住鼠标中键随时拖动俯视地图，Z 切换阵型。</p>'+row(btn('恢复默认','P.sensitivity=1;save();inputPanel()')+btn('完成','closeModal()','gold')),720)
}
function unlock(){
 lockTicket++;freeLook=false;edgeX=edgeY=0;loose=true
 if(document.pointerLockElement)document.exitPointerLock()
 clearKeys();field.style.cursor='default'
}
function lockLook(){
 if(!view||modal||paused||document.pointerLockElement||touchDevice)return
 let ticket=++lockTicket
 loose=false;freeLook=true;edgeX=edgeY=0;field.style.cursor='crosshair'
 if(field.requestPointerLock)try{field.requestPointerLock()?.catch(()=>{if(ticket===lockTicket)freeLook=!!view&&!modal&&!loose})}catch{}
}
function mouseLook(e){
 if(!view||modal||paused||!(document.pointerLockElement||freeLook))return
 let dx=e.movementX,dy=e.movementY
 if(freeLook&&!document.pointerLockElement){
 let b=field.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height
 edgeX=clamp((x-.94)/.06,0,1)-clamp((.06-x)/.06,0,1)
 edgeY=clamp((y-.94)/.06,0,1)-clamp((.06-y)/.06,0,1)
 }
 yaw-=clamp(dx,-330,330)*.0075*P.sensitivity;pitch=clamp(pitch-clamp(dy,-265,265)*.0056*P.sensitivity,-1.32,1.29)
}
document.addEventListener('mousemove',mouseLook)
document.addEventListener('pointerlockchange',()=>{
 freeLook=false;edgeX=edgeY=0;loose=!document.pointerLockElement
 if(loose){clearKeys();field.style.cursor='default'}
 else if(!view||modal)unlock()
})
document.addEventListener('pointerlockerror',()=>{freeLook=!!view&&!modal&&!loose})
function handleLook(dt){
 if(view&&freeLook&&!document.pointerLockElement){
 yaw-=edgeX*dt*3.85*P.sensitivity;pitch=clamp(pitch-edgeY*dt*2.56*P.sensitivity,-1.32,1.29)
 }
 if(!view&&fight&&!paused){
 let a=(+!!keys.KeyD)-(+!!keys.KeyA),b=(+!!keys.KeyS)-(+!!keys.KeyW),d=dt*6/zoom
 cx=clamp(cx+(a*cos(angle)+b*sin(angle))*d,-40,40);cy=clamp(cy+(b*cos(angle)-a*sin(angle))*d,-40,40)
 }
 if(view){
 let state=document.pointerLockElement?'自由环视 · Alt 释放鼠标':freeLook?'边缘转向 · Alt 恢复光标':'点击画面继续环视'
 if(state!==lastLook){set('modeHint',state);lastLook=state}
 }else if(lastLook){lastLook='';set('modeHint','')}
}
// 城防比例只在进入城主视角时渐变
function scaleWorld(dt){
 let prev=scaleMix
 scaleMix=clamp(scaleMix+(view?1:-1)*dt*2.5,0,1)
 walkingScale=1-.46*scaleMix
 if(prev!==scaleMix||scaleStamp!==stampMap||scaleFirst!==blockList()[0]){
 scaleStamp=stampMap;scaleFirst=blockList()[0]
 for(let [b,o] of built){
 if(o.walls){o.walls.scale.y=1+.74*scaleMix;continue}
 if(b.k===11)continue
 o.scale.y=(1+.034*(b.l-1))*(1+scaleMix*(gate(b)?.59:b.k===4||b.k===9?.47:b.k===10?0:.24))
 }
 for(let o of devices)if(o.grate)o.g.scale.y=1+scaleMix*.59
 renderer.shadowMap.needsUpdate=true
 city.updateMatrixWorld(true)
 }
}
let scaleStamp='',scaleFirst=null
function adjustHero(u){
 if(!view||!u)return
 if(motion.deck)motion.deck.level=(motion.deck.obj.k===4?1.44:1.99)*(1+.034*(motion.deck.obj.l-1))
 if(motion.seat)motion.seat.level=motion.deck?motion.deck.level-.036:motion.seat.elevation
}
function panToCenter(){cx=cy=0;zoom=fight?.476:1.14;angle=.51;elevation=.75}
function tacticalMap(){
 if(!fight||modal||aid)return
 let d=156,l=34,t=170,r=d/N
 hud.fillStyle='#160f0ed1';hud.fillRect(l,t,d,d);hud.strokeStyle='#c3a373';hud.strokeRect(l,t,d,d)
 for(let b of fight.blocks)if(b.hp>0){hud.fillStyle=b.k===0?'#ecbd67':'#96846b';hud.fillRect(l+b.x*r,t+b.y*r,Math.max(2,b.s*r),Math.max(2,b.s*r))}
 for(let u of fight.units){hud.fillStyle=allied(u)?'#80baa3':'#ed6850';hud.fillRect(l+u.x*r-1,t+u.y*r-1,3,3)}
 let a=view?person():pt(40+cx,40+cy),x=l+a.x*r,y=t+a.y*r
 hud.beginPath();hud.arc(x,y,4,0,tau);hud.fillStyle='#f7e2a6';hud.fill()
 if(view){hud.beginPath();hud.moveTo(x,y);hud.lineTo(x-16*sin(yaw),y-16*cos(yaw));hud.strokeStyle='#fbe8c1';hud.stroke()}
 else if(!fight.defense){let w=encirclement()*r;hud.strokeStyle='#ca5345';hud.strokeRect(l+d/2-w,t+d/2-w,w*2,w*2)}
}
function hitMap(e){
 if(!fight||view)return false
 let b=field.getBoundingClientRect(),x=((e.clientX-b.left)*1600/b.width-34)/156,y=((e.clientY-b.top)*900/b.height-170)/156
 if(x<0||x>1||y<0||y>1)return false
 cx=N*x-40;cy=N*y-40;zoom=Math.max(.5,zoom);return true
}

// 准星沿相机射线取首个接触面，伤害在箭矢实际抵达后计算
const sight=new T.Raycaster(),sightSphere=new T.Sphere(),originVec=new V(),crossV=new T.Vector2(0,0)
function aimPoint(range=44){
 let u=person()
 sight.setFromCamera(crossV,persp)
 let ray=sight.ray,start=new V(u.x,.31+(u.alt||0),u.y)
 let h=ray.intersectPlane(plane,new V()),end=h||ray.at(range+follow,new V()),dist=ray.origin.distanceTo(end),object=null
 if(fight){
 sight.far=range+follow+2
 for(let hit of sight.intersectObjects(pickables,false)){
 let a=hit.object.userData.b||hit.object.userData.list?.[hit.instanceId]
 if(!a||a.hp<=0||unblocked(a))continue
 if(hit.distance<dist){end=hit.point;dist=hit.distance;object=a}break
 }
 for(let v of fight.units){
 if(v.invader===u.invader||v.hp<=0)continue
 let size=v.k>=11&&v.k<=13?.32:.123
 for(let j of [.118,.25,.365]){
 sightSphere.center.set(v.x,j+(v.k===3?.116:0),v.y);sightSphere.radius=size
 let p=ray.intersectSphere(sightSphere,new V())
 if(p&&ray.origin.distanceTo(p)<dist){end=p;dist=ray.origin.distanceTo(p);object=v}
 }
 }
 }
 let reach=start.distanceTo(end)
 if(reach>range+.08){end.sub(start).setLength(range).add(start);object=null}
 if(object?.s&&fight.defense)object=null
 return {start,end,object,reach}
}
const shafts=[],traces=[],dust=[]
const arrowGeo=bake('ironbolt',()=>{rod(walnut,[0,0,-.25],[0,0,.12],.008);tube(steel,0,0,.15,.019,.08,0,6,pi/2);for(let i of [-1,1])box(white,i*.014,0,-.22,.018,.005,.091)})
const arrowMesh=new T.InstancedMesh(arrowGeo,material,140);arrowMesh.frustumCulled=false;arrowMesh.count=0;actors.add(arrowMesh)
const soot=canvasTexture(128,128,(c,w,h)=>{
 for(let j=0;j<165;j++){
 let x=rand(24,104),y=rand(24,104),r=rand(7,24),g=c.createRadialGradient(x,y,0,x,y,r)
 let a=.1*clamp(1-Math.hypot(x-64,y-64)/58,0,1)
 g.addColorStop(0,'rgba(255,248,224,'+a+')');g.addColorStop(1,'rgba(156,135,115,0)')
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
})
const smoke=Array.from({length:52},()=>{let a=new T.Sprite(new T.SpriteMaterial({map:soot,transparent:true,depthWrite:false}));actors.add(a);a.visible=false;return a})
function plume(p,r=1,c=0xbca688){
 if(dust.length>=52)dust.shift()
 dust.push({p:p.clone(),r,c,t:0,d:rand(.8,1.72),x:rand(-.49,.49)})
}
function splash(p,heavy=false){
 let n=heavy?34:9
 for(let i=0;i<n;i++)traces.push({p:p.clone(),v:new V(rand(-1.5,1.5),rand(.2,2.5),rand(-1.5,1.5)),r:rand(.008,.033)*(heavy?2.4:1),life:rand(.16,.6),c:i%3?0x655247:0xfad688})
 if(traces.length>540)traces.splice(0,traces.length-540)
 plume(p,heavy?1.9:.62)
}
function shoot(start,end,kind,object=null,d=0){
 if(shafts.length>135)shafts.shift()
 shafts.push({start,end,kind,target:object,damage:d,t:0,dur:clamp(start.distanceTo(end)/(kind===2?30:42),.079,1.2),height:kind===5?2.8:kind===2?.21:.047,context:fight})
}
function harmPoint(t,d,p){
 if(!t||!fight||t.hp<=0||!d)return
 hurt(t,d*battleSpirit(person()));motion.flash=.145
 if(t.s||d>95)splash(p,!!t.s&&t.hp<=0)
}
function strike(){
 let u=person()
 if(!view||!u||u.hp<=0||swingTime>0||u.stun>0||paused||modal||motion.dodge||motion.block||motion.stagger||motion.seat||fight?.won!=null)return
 let k=P.weapon,[n,d,r,t]=weapons[k],a=aimPoint(r)
 u.combo=!u.combo;u.attack=.26;swingTime=t;eyeShake=.066
 let dmg=d*(1+.13*P.forge[k])*(fight?.boost>0?1.55:1)
 if(trial)aimScore()
 if(k>1){shoot(a.start,a.end,k,a.object,dmg);chime(640,104,.14,'triangle')}
 else{
 let target=a.object
 if(target)harmPoint(target,dmg,a.end)
 if(fight){
 let count=target?1:0
 for(let v of fight.units){
 if(count>=(k===0?3:4)||v===target||v.invader===u.invader||v.hp<=0||ds(v,u)>r||lineBlocked(u,v))continue
 let dot=((u.x-v.x)*sin(yaw)+(u.y-v.y)*cos(yaw))/(ds(u,v)||1)
 if(dot>(k?.95:.63)&&abs(pitch)<.97){harmPoint(v,dmg*.81,new V(v.x,.24,v.y));count++}
 }
 }
 if(!target&&a.end.y<.12)splash(a.end)
 chime(186,51,.12,'triangle')
 }
}
function barrage(){
 if(!fight||!view||paused||modal||fight.won!==null)return
 if(fight.barrage>0)return notify('箭阵整备中 · '+Math.ceil(fight.barrage)+' 秒')
 let {end}=aimPoint(22)
 if(end.y>5||end.x<0||end.z<0||end.x>N||end.z>N)return notify('请将准星对向战场')
 fight.barrage=18;arrowOrder={x:end.x,y:end.z,t:0,h:end.y,sent:0,f:fight}
 notify('引弓齐射 · 压制目标区域')
}
function strikeTick(dt){
 let a=arrowOrder
 fight.barrage=Math.max(0,(fight.barrage||0)-dt)
 if(!a||a.f!==fight)return
 a.t+=dt
 while(a.sent<42&&a.sent<a.t*29){
 let v=a.sent++,r=Math.sqrt(rng())*2.34,x=a.x+r*sin(2.4*v),z=a.y+r*cos(2.4*v)
 shoot(new V(x-4,6,z+4),new V(x,.02,z),5)
 }
 if(a.t>1.35&&!a.hit){
 a.hit=true
 for(let v of [...fight.units,...(fight.defense?[]:fight.blocks)]){
 if(v.hp<=0||!v.s&&allied(v)||(v.s?distB(a,v):ds(a,v))>2.4)continue
 hurt(v,v.s?106:154)
 }
 }
 if(a.t>2.2)arrowOrder=null
}
function warArt(dt){
 let k=0
 for(let a of shafts){
 if(a.context!==fight){a.t=99;continue}
 a.t+=dt;let t=clamp(a.t/a.dur,0,1),v=a.end.clone().sub(a.start)
 let p=a.start.clone().lerp(a.end,t);p.y+=sin(t*pi)*a.height
 v.y+=cos(t*pi)*pi*a.height
 quat.setFromUnitVectors(originVec.set(0,0,1),v.normalize())
 arrowMesh.setMatrixAt(k++,mat.makeRotationFromQuaternion(quat).setPosition(p))
 if(t>=1){
 if(a.damage>0){if(a.target&&(a.target.s||ds(a.target,pt(p.x,p.z))<.55))harmPoint(a.target,a.damage,p)
 if(a.target||p.y<.2)splash(p)}
 if(a.kind===5&&rng()<.5)plume(p,.53)
 }
 }
 arrowMesh.count=k;arrowMesh.instanceMatrix.needsUpdate=true
 for(let i=shafts.length-1;i>=0;i--)if(shafts[i].t>=shafts[i].dur)shafts.splice(i,1)
 let j=0
 for(let i=dust.length-1;i>=0;i--){
 let a=dust[i];a.t+=dt;let t=a.t/a.d
 if(t>=1){dust.splice(i,1);continue}
 let s=smoke[j++];s.visible=true;s.position.copy(a.p);s.position.y+=t*a.r*.7;s.position.x+=(a.x+.47)*t;s.scale.setScalar(a.r*(.64+1.15*t));s.material.opacity=(1-t)*.91;s.material.color.set(a.c)
 }
 for(;j<smoke.length;j++)smoke[j].visible=false
}
function debris(dt,dot){
 for(let i=traces.length-1;i>=0;i--){
 let a=traces[i];a.p.addScaledVector(a.v,dt);a.v.y-=dt*7.6
 if((a.life-=dt)<0||a.p.y<0){traces.splice(i,1);continue}
 dot(a.p.x,a.p.y,a.p.z,a.r,a.c)
 }
}

let ready=false,stamp=0,lastHud=0,clicking=false
let overlay=$('overlay')
const particles=[],fxGeo=new T.SphereGeometry(1,6,4),fxRing=new T.RingGeometry(.92,1,42),sparkMesh=new T.InstancedMesh(fxGeo,new T.MeshBasicMaterial(),512)
sparkMesh.frustumCulled=false;scene.add(sparkMesh)
let rings=Array.from({length:16},()=>{let m=single(fxRing,lightMat(0xffbb35));m.visible=false;m.rotation.x=-pi/2;return m})
function effect(k,p,q=null,r=1,s=0){
 if(k==='arrow'&&q){shoot(new V(p.x,s?1.51:.41*walkingScale,p.y),new V(q.x,.35*walkingScale,q.y),3);return}
 if(k==='ruin'||k==='smash'||k==='flame')splash(new V(p.x,.35,p.y),true)
 if(k==='shell'||k==='stone')plume(new V(p.x,s?1.08:.56,p.y),.9)
 let dur={rocks:.87,shell:.32,stone:.49,arrow:.203,ice:.32,slash:.19,flame:.78,frost:.88,rally:.73,ruin:.84,fall:.42,smash:.46,spawn:.44,heal:.49}[k]||.55
 let c=['ice','frost'].includes(k)?0x72eaff:k==='heal'?0x4df9a0:k==='flame'||k==='ruin'?0xff7117:0xffdc71
 if(k==='ruin'||k==='flame')eyeShake=.28
 fxs.push({k,x:p.x,y:p.y,ex:q?.x,ey:q?.y,r,s,t:0,dur,c})
 if(fxs.length>90)fxs.shift()
}
function effects(dt){
 let j=0,h=0
 function dot(x,y,z,r,c){if(j>=512)return;sparkMesh.setMatrixAt(j,mat.makeScale(r,r,r).setPosition(x,y,z));sparkMesh.setColorAt(j++,tint.set(c))}
 for(let e of fxs){
 let t=Math.min(1,(e.t+=dt)/e.dur),{k,x,y,ex,ey,r,s,c}=e
 if(k==='rocks'){for(let i=0;i<9;i++){let d=t*(1.21+i*.213);dot(x+d*cos(i*2.4),.16+.79*(1-t)*(1-t)+.34*abs(sin(t*6)),y+d*sin(i*2.4),.178*(1-t*.39),i%2?0x504841:0x796e59)}continue}
 if(ex!==undefined&&k!=='slash'){
 let a=Math.min(1,t*1.4),b=s?1.54:.45
 for(let i=0;i<7;i++){
 let z=clamp(a-i*.027,0,1)
 dot(x+(ex-x)*z,b+(.38-b)*z+sin(z*pi)*(k==='stone'?1.86:k==='shell'?.64:.18),y+(ey-y)*z,(k==='stone'||k==='shell'?.115:.052)*(1-i*.124),!i&&k==='stone'?0x262322:c)
 }
 if(a<1)continue;x=ex;y=ey;r=k==='stone'?1.22:k==='shell'?.82:.35
 }else if(k==='slash'){for(let i=0;i<7;i++){let a=Math.atan2(ex-x,ey-y)+t*2.5-1.25-i*.067;dot(x+sin(a)*.59,.57-i*.018,y+cos(a)*.59,.027*(1-t),0xcebb9c)}continue}
 let z=k==='ruin'?r*.68:k==='spawn'?.52:k==='harvest'?.43:r
 if(h<rings.length&&z&&["frost","rally","heal","build"].includes(k)){
 let a=rings[h++];a.visible=true;a.position.set(x,.062,y);a.material.color.set(c);a.material.opacity=.35*(1-t);a.scale.setScalar(z*Math.sqrt(t))
 }
 for(let i=0;i<(k==='flame'||k==='ruin'?34:13);i++){
 let w=z*t*(.55+.48*cos(i*9))
 dot(x+cos(i*2.4)*w,.12+sin(t*pi)*(.4+.26*sin(i*6))*(k==='flame'||k==='ruin'?2.4:1),y+sin(i*2.4)*w,(1-t)*(k==='ruin'?.18:.079),k==='ruin'&&i%3?0x6e5242:i%2?c:0xfff9d7)
 }
 }
 fxs=fxs.filter(e=>e.t<e.dur)
 for(;h<rings.length;h++)rings[h].visible=false
 for(let b of blockList())if(b.k===2&&!(b.hp<=0)){
 for(let i=0;i<5;i++){let t=(elapsed*.56+.2*i)%1;dot(b.x+.45+t*.24,1.87+t*1.26,b.y+.65,.065+t*.077,0xc5bca8)}
 }
 for(let a=0;a<54;a++){
 let t=(elapsed*.13+a*.173)%1,x=(a*13.33+elapsed*.32)%80,y=(a*31.56+cos(elapsed*.9+a)*.29)%80
 dot(x,3.6-3.52*t,y,.021,fight?.rank>5?0xfcffff:0xaf844a)
 }
 if(lanternFlux.value>.25)for(let b of blockList()){
 if((b.hp<=0)||![0,1,3,13].includes(b.k))continue
 let p=mid(b),s=1+.034*(b.l-1)
 for(let i of [-1,1])dot(p.x+i*(b.k===0?1.24:b.k===13?.956:.888),(b.k===0?1.39:.81)*s,p.y+(b.k===0?1.144:b.k===13?.98:.919),.064,0xffbd69)
 }
 for(let b of blockList())if(b.lit&&!(b.hp<=0))for(let i=0;i<21;i++){let t=(elapsed*.34+i*.057)%1;dot(b.x+1+t*.59+.09*sin(i),1.78+t*3.18,b.y+1+.1*cos(i),.119+t*.117,t<.19?0xf09832:0x615646)}
 debris(dt,dot);sparkMesh.count=j;sparkMesh.instanceMatrix.needsUpdate=true;if(sparkMesh.instanceColor)sparkMesh.instanceColor.needsUpdate=true
}
function caption(p,t,c='#ffdd94'){
 let w=hud.measureText(t).width+19
 hud.fillStyle='#102226dc';hud.fillRect(p.x-w/2,p.y-13,w,26);hud.fillStyle=c;hud.fillText(t,p.x,p.y)
}
function hudFrame(){
 hud.clearRect(0,0,1600,900);hud.font='bold 16px Microsoft YaHei';hud.textAlign='center';hud.textBaseline='middle';tacticalMap()
 if(fight){
 for(let a of [...fight.blocks,...fight.units]){
 if(!a.s&&a.k!==14&&(a.hp===a.max||fight.units.length>65&&a.hit<=0||view&&ds(a,person())>7))continue;if(a.hp<=0||a.s&&a.k!==0&&a.hp===a.max||view&&a===fight.lord)continue
 let v=a.s?mid(a):a,p=project(v,a.s?(a.k===8?1.31*(1+.74*scaleMix):houseGeo(a.k).boundingBox.max.y*(1+.24*scaleMix)+.15):a.k===12?1.43:.93*walkingScale)
 if(!p||p.x<0||p.x>1600)continue
 let w=a.s?53:a.k===14?74:36
 hud.fillStyle='#10161c';hud.fillRect(p.x-w/2-1,p.y-2,w+2,8);hud.fillStyle=a.cold>0||a.frost>0||a.stun>0?'#78daff':(a.s?fight.defense:a.invader!==fight.defense)?'#79e9ad':'#fe7452';hud.fillRect(p.x-w/2,p.y,w*a.hp/a.max,4)
 if(a===fight.focus)caption(pt(p.x,p.y-17),'集火')
 }
 if(fight.defense&&fight.reinforce.length&&!view)for(let a of fight.gates){let p=project(a,.3);if(p)caption(p,'敌袭 ▼','#ff855b')}
 }else if(!edit)for(let u of npcs){
 if(view&&ds(u,walker)>3.8||u.job&&ds(u,walker)>1.7)continue
 let p=project(u,.97*walkingScale+(u.alt||0))
 if(p&&!trial&&(view||hover===u))caption(p,u.name)
 }
 if(view){
 let a=trial?null:near(),u=person(),s=a?'F　'+(a.s?gate(a)?'城门':B[a.k][0]:a.name):''
 if(fight){hud.font='16px Microsoft YaHei';hud.fillStyle='#fcdfad';hud.fillText('T  箭雨　'+(fight.barrage>0?Math.ceil(fight.barrage)+' 秒':'就绪'),112,350)}
 if(fight&&!a){let v=aimPoint(weapons[P.weapon][2]).object;if(v)s=(v.s?gate(v)?'城门':B[v.k][0]:U[v.k][0])+'　'+Math.ceil(v.hp)+' / '+Math.ceil(v.max)}
 if($('interact').textContent!==s)$('interact').textContent=s
 if(fight){hud.fillStyle='#101b25e0';hud.fillRect(589,739,422,36);hud.fillStyle='#297c60';hud.fillRect(592,742,416*clamp(u.hp/u.max,0,1),30);hud.fillStyle='#fff6d5';hud.fillText('城主　'+Math.ceil(u.hp)+' / '+Math.ceil(u.max),800,757)}
 hud.fillStyle='#132327b3';hud.fillRect(690,793,220,6);hud.fillStyle='#d2b377';hud.fillRect(690,793,2.2*motion.energy,6)
 if(motion.flash){hud.strokeStyle='#efdabe';hud.lineWidth=2;hud.beginPath();for(let a of [-1,1])for(let b of [-1,1]){hud.moveTo(800+a*8,450+b*8);hud.lineTo(800+a*16,450+b*16)}hud.stroke()}
 if(view===1&&firstWeapon){
 let a=sin((u.attack||0)*pi/.26);firstWeapon.rotation.y=(held===0?.6*sin((u.attack||0)*tau/.26):0)
 firstWeapon.rotation.x=(held===1?-.45:.12)+a*.68;firstWeapon.rotation.z=(motion.block?1.22:.13)+a*.69;firstWeapon.position.set(.23-.17*a,-.262+(motion.block?.164:0)+.109*a+.013*sin(u.walk),-.49)
 }
 }
 if(!view&&hover?.s&&!edit&&!selected&&!fight){let p=project(mid(hover),houseGeo(hover.k).boundingBox.max.y+.16);if(p)caption(p,(gate(hover)?'城门':B[hover.k][0])+' · '+hover.l+' 级')}
}
let firstWeapon=null,held=-1
scene.add(persp)
function arms(){
 if(held!==P.weapon){
 if(firstWeapon)persp.remove(firstWeapon)
 held=P.weapon;firstWeapon=new T.Group();persp.add(firstWeapon)
 let w=model(blade(held),firstWeapon);w.rotation.y=pi;w.scale.setScalar(held===1?.68:.82)
 model(bake('hand',()=>{ball(0x8d532d,0,-.025,0,.046,.071,.05);tube(gilt,0,-.08,0,.055,.042);tube(red,0,-.17,0,.073,.16,.057)}),firstWeapon)
 }
 firstWeapon.visible=view===1
}
function fit(){$('world').style.transform='translate(-50%,-50%) scale('+Math.min(innerWidth/1600,innerHeight/900)+')'}
function placement(p){
 let b=tool===-1?selected:make(tool,0,0)
 return {...b,x:Math.round(p.x-b.s/2),y:Math.round(p.y-b.s/2)}
}
function lay(p){let b=placement(p);if(valid(b,P.base))place(b.x,b.y)}
function unitHit(e){
 let b=field.getBoundingClientRect(),x=(e.clientX-b.left)*1600/b.width,y=(e.clientY-b.top)*900/b.height
 return (fight?fight.units:npcs).find(u=>{let p=project(u,.39);return p&&Math.hypot(x-p.x,y-p.y)<22})
}
function dragStart(){
 if(!press||press.active||!press.b||fight||view||modal||tool!==null)return
 selected=press.b;press.active=true;tool=-1;currentCell=mid(selected);hover=null;lastUi=''
 chime(390,630,.145)
}
function tap(p,o){
 if(fight){
 if(paused)return
 if(chooseLord){if(!border(p))return notify("请选择红线外的出阵位置");fight.muster=pt(p.x,p.y);chooseLord=false;lastUi="";enterWalk();return}
 if(rallyMode){commandPoint(p);return}
 if(o&&(o.s||fight.defense||!border(p)||unitPick<0)){
 inspect=o;freezeUI=3;set('details',desc(o.s?B[o.k][0]:U[o.k][0],'耐久 '+Math.ceil(o.hp)+' / '+Math.ceil(o.max)));return
 }
 if(fight.deploy[unitPick]>0){let k=unitPick;if(fight.defense)deploy(p);else sendOrder(p);if(!fight.defense&&k===unitPick&&border(p))hold={z:p,unit:k,next:elapsed+.32}}
 return
 }
 if(tool!==null){let b=placement(p);place(b.x,b.y);return}
 if(o?.s)selectHome(o);else if(o?.name)speak(o);else unselect()
}
field.onpointerdown=e=>{
 if(!ready||modal||aid||transition&&!view)return
 if(view){if(e.pointerType==="touch"){touchOrbit(e);return}if(e.button===0){lockLook();holdStrike=true;strike()}if(e.button===2&&motion.energy>2)motion.block=true;return}
 if(hitMap(e))return;field.setPointerCapture(e.pointerId);if(e.button===1){handPan=mouseRay(e);return}
 let p=mouseRay(e),o=unitHit(e)||hitModel()
 if(!p)return
 currentCell=p
 if(e.button===2||e.button===1){camGrab={rotate:true};return}
 if(tool===8){lay(p);wallStart=p;return}
 if(fight||tool!==null){tap(p,o);return}
 press={x:e.clientX,y:e.clientY,p,o,b:o?.s?o:null,active:false}
 if(o?.s)press.timer=setTimeout(dragStart,270)
}
field.onpointermove=e=>{
 if(!ready||modal)return
 if(view){if(e.pointerType==="touch")touchDrag(e);return}
 if(handPan){let p=mouseRay(e);if(p){cx=clamp(cx+handPan.x-p.x,-40,40);cy=clamp(cy+handPan.y-p.y,-40,40);camera();handPan=mouseRay(e)}return}
 if(camGrab?.rotate){angle+=e.movementX*.006;elevation=clamp(elevation+e.movementY*.004,.39,1.44);return}
 let p=mouseRay(e);if(!p)return
 if(wallStart&&tool===8){
 let start=wallStart,n=Math.ceil(ds(start,p)*2);for(let i=1;i<=n;i++)lay(pt(start.x+(p.x-start.x)*i/n,start.y+(p.y-start.y)*i/n))
 wallStart=p;return
 }
 if(hold)hold.z=p
 if(press&&!press.active&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>7){
 if(press.b)dragStart()
 else if(!press.o){press.pan=true;cx=clamp(cx+press.p.x-p.x,-40,40);cy=clamp(cy+press.p.y-p.y,-40,40);camera();press.p=mouseRay(e);return}
 }
 if(press?.active){let m=mid(selected);p=pt(m.x+p.x-press.p.x,m.y+p.y-press.p.y)}
 currentCell=p;hover=tool===null?(unitHit(e)||hitModel()):null
 field.style.cursor=tool!==null?'grabbing':hover?'pointer':'grab'
}
function stopPress(){handPan=null;if(press)clearTimeout(press.timer);press=hold=wallStart=camGrab=null;holdStrike=false}
field.onpointerup=e=>{
 if(view&&e.pointerType==="touch"){touchId=null;return}
 if(press){
 if(press.active){
 let b=placement(currentCell);if(valid(b,P.base,selected))place(b.x,b.y);else{notify('位置被占用，已回到原处');unselect()}
 }else if(!press.pan)tap(press.p,press.o)
 }
 stopPress()
}
field.onpointercancel=()=>{if(press?.active)unselect();stopPress()}
field.onwheel=e=>{e.preventDefault();if(view===3)follow=clamp(follow+Math.sign(e.deltaY)*.34,.98,5.9);if(!view)magnify(e.deltaY<0?1.1:1/1.1)}
document.oncontextmenu=e=>e.preventDefault()
document.addEventListener('pointerdown',e=>clicking=!!e.target.closest('button'),true)
document.addEventListener('pointerup',()=>clicking=false,true)
document.onkeyup=e=>{keys[e.code]=false}
document.onkeydown=e=>{
 if(e.code==='Tab'||e.code==='Space')e.preventDefault()
 if(e.repeat||aid)return
 let k=e.code
 if(modal){if(k==='Escape'&&modal!=='result')closeModal();return}
 if(k==='KeyI'){inputPanel();return}
 if(k==='KeyZ'&&fight&&!fight.defense&&!view){cycleLine();return}
 if(k==='KeyT'&&view){barrage();return}
 if(view&&(k==='AltLeft'||k==='AltRight'||k==='KeyL')){e.preventDefault();if(document.pointerLockElement||freeLook)unlock();else lockLook();return}
 keys[k]=true
 if(k==='Escape'||k==='Tab'){
 if(view){exitWalk();ui()}
 else if(fight){if(rallyMode)toggleRally();else togglePause()}
 else if(tool!==null||selected)unselect()
 else if(edit)finishEdit()
 else settings()
 return
 }
 if(k==='KeyV'){toggleView();return}
 if(fight&&k==='KeyP'){togglePause();return}
 if(view){
 if(trial&&(k==='KeyE'||k==='KeyM')){notify('按 Tab 退出试射');return}
 if(k==='Space')jump();if(k==='KeyC')evade();if(k==='KeyF'&&(!fight||fight.defense)||k==='KeyE'&&!fight)interact()
 if(k==='KeyM'&&!fight)npcMenu()
 
 if(k==='KeyQ')special()
 if(k==='KeyH')med()
 if(k==='KeyR')reinforce()
 if(k==='KeyF'&&fight&&!fight.defense&&!paused){
 if(fight.skill>0)notify('集火冷却 '+Math.ceil(fight.skill)+' 秒')
 else{let t=aimPoint(32).object;if(t?.s)commandPoint(mid(t));else notify('请面朝目标建筑')}
 }
 if(+e.key>=1&&+e.key<=4)equip(+e.key-1)
 }
 else if(fight&&+e.key>=1&&fight.deploy[+e.key-1])selectUnit(+e.key-1)
}
window.onresize=()=>{fit();res=targetScale();size()}
window.onblur=()=>{unlock();stopPress();clicking=false;if(fight?.started&&!modal&&!aid){paused=true;ui()}}
window.onpagehide=()=>{if(ready)save()}
function frame(t){
 let dt=clamp((t-stamp)/1000,0,.105);stamp=t
 economy(dt)
 if(modal==='atlas')drawAtlas(dt)
 if(!modal&&!paused){
 elapsed+=dt;glide=dt;handleLook(dt)
 if(!view&&!fight&&P.auto&&!edit&&!selected&&!press&&tool===null){
 P.raid-=dt;if(P.raid<=0){P.raid=360;launch('def',P.enemy)}
 }
 if(hold&&fight&&elapsed>=hold.next){
 if(unitPick===hold.unit&&border(hold.z))sendOrder(hold.z);else hold=null
 if(hold)hold.next=elapsed+.145
 }
 if(fight)for(let d=dt*speed;d>0&&fight.won===null;d-=1/30){
 let sub=Math.min(d,1/30);simulate(sub)
 for(let u of fight.units)if(u.attack>0)u.attack=Math.max(0,u.attack-sub)
 }
 if(!fight){mechanismsTick(dt,null);town(dt);walker.attack=Math.max(0,walker.attack-dt)}
 if(!aid){for(let d=dt;d>0;d-=1/120)runPlayer(Math.min(1/120,d))}else updateAid(dt);trialTick(dt)
 if(inspect&&(inspect.hp<=0||(freezeUI-=dt)<=0)){inspect=null;set('details','')}
 syncMap();scaleWorld(dt);machinery(dt);outfit();signals();syncUnits(fight?fight.units:edit?[]:view?[...npcs,walker]:npcs)
 camera();warArt(dt);skyTick(dt);arms();effects(dt*Math.sqrt(speed));hudFrame();trialUI()
 renderWorld()
 frameCount++
 if(t-lastFps>1600){
 fps=frameCount*1000/(t-lastFps);lastFps=t;frameCount=0
 if(P.quality===1&&t-adjusted>2600&&elapsed>2.6){let z=clamp(res+(fps<32?-.06:fps>53?.06:0),Math.min(1.25,Math.max(1,nativeScale()*.93)),targetScale());if(abs(z-res)>.02){res=z;size()}adjusted=t}
 }
 }
 if(!clicking&&t-lastHud>135){appHud();statusUI();ui();lastHud=t}
 if(modal==='train'){
 $('training').textContent='铜钱 '+fmt(P.gold)+'　粮草 '+fmt(P.food)+'　人口 '+used()+'/'+cap();$('queue').textContent=queueLabel()
 for(let i=0;i<12;i++)if($('qty'+i))$('qty'+i).textContent='×'+P.army[i]
 }
 if(t-lastSave>2500){lastSave=t;save()}
 requestAnimationFrame(frame)
}
fit();garden();thumbnails();resume();ready=true;ui();stamp=lastFps=performance.now();requestAnimationFrame(frame)
startApp();if(!canSave)notify('浏览器无法保存进度')
else if(offline>60)notify('离线生产已入库 · '+Math.floor(offline/60)+' 分钟')


