// ===== world =====
const S={};
const ZP=[
 {sp:76,gap:94,drain:4.4,bub:0.48,pw:0.12},
 {sp:84,gap:86,drain:4.0,bub:0.44,pw:0.12},
 {sp:90,gap:80,drain:5.4,bub:0.42,pw:0.12},
 {sp:80,gap:92,drain:-5,bub:0.75,pw:0.08},
];
const LANE_T=166,LANE_B=210,LANE_C=188;
const inLane=()=>W.pw.bus>0&&W.laneLock;
const GRAV=1150,MAXV=420,TT_GOAL=25;
// difficulty 0..1.3: easy start, harder toward 80+ points
const diffOf=n=>Math.min(1.3,Math.max(0,n)/80);
function phys(){const d=Math.min(1,diffOf(W.score)),g=880+240*d;return{g,mv:320+110*d,flap:-Math.sqrt(2*g*41),rr:4.6+0.6*d}}
function speedOf(){const d=diffOf(W.score);return(70+28*Math.min(d,1)+26*Math.max(0,d-1))*(W.zone===3?0.92:1)*(W.mode==='time'?1.06:1)}
const PW_W=[[['n95',45],['cof',35],['pol',20]],[['n95',25],['cof',25],['bus',30],['pol',20]],[['n95',35],['cof',20],['bus',25],['pol',20]],[['cof',50],['pol',50]]];
const TOP_W=[[['fence',55],['mfence',45]],[['tl',1]],[['crane',65],['tl',35]],[['cliff',1]]];
const BOT_W=[[['chim',40],['fence',30],['coal',30]],[['bus',30],['prius',40],['tl',30]],[['prius',35],['barrier',35],['steam',30]],[['pine',60],['rock',40]]];
const PWNAME={n95:'N95 амны хаалт',pol:'Цагдаагийн эскорт',cof:'Аарц',bus:'Автобусны эгнээ'};
const SCORE_LINES=['Гүйцчихлээ шүү, bye!','За, зам тавь!','Та нар амжкууу!','Пүүжгээнүүд баяртай!','Би сэргэлэн л дээ, lol!','Дуугай урдахаа хар!','Уурлаад үлд дээ!','Пээс дээр тавь хөөе!'];
const O2_LINES=['Ёоох, цэвэр агаар!','Уушги баярлав!','Цэнгэг UB!','За, одоо дачна аа!'];
const CRASH_LINES=['Ёоё, юм авчлаа!','Даатгал дуудаач ээ!','Приуст чихүүлчихлээ!','Зүгээр ч нисгэхгүй юм аа!','Ажилдаа хоцорлоо, чөлөө алиээ!','За за, гацалт гацалт!'];
// said when the scenery changes: [back to ger district on a new lap, city centre, 100 ail, Zaisan]
const ZONE_LINES=[['Шинэ бүс, шинэ түгжрэл!','Утаа нь улам өтгөрөөд байна уу даа?!','За, дараагийн уулзвар!'],
 ['Хөөх, хотын төвд орчихлоо!','Энд бүр нам байна шүү!','Шинэ бүс, шинэ түгжрэл!','За, дараагийн уулзвар!'],
 ['100 айл эхэллээ, болгоомжтой!','Утаа нь улам өтгөрөөд байна уу даа?!','Шинэ бүс, шинэ түгжрэл!'],
 ['Утаанаас дээш гарлаа шүү!','Утаа арай багасчихавуу!']];
const ESCORT_LINES=['Өө муу төрийнхөн ийм шдээ!','Энэ одоо хотын даргын хамаатан уу?','Хөдлөөчээ!','Бип бип!','Бид ч бас яарч байна шдээ!','Дахиад л нэг дарга явлаа','Сирентэй бол болох нь уу?','Энгийн иргэд л түгжирнэ дээ'];
const HONKS=['Бип!','Бип-бип!','Хөдлөөч!','Яваач!','Ногоон шүү!','Зам тавь!','Өө, ёоё...','Хоцорлоо!'];
const CARSET=[['prius','prius','truck','suv','sedan'],['prius','prius','bus','suv','taxi','sedan','prius'],['prius','suv','truck','bus','prius','sedan']];
const LANEY=[29,57,85];
function zoneOfIdx(i){const m=((i%LAP)+LAP)%LAP;return m<15?0:m<35?1:m<50?2:3}
function carSprite(z){const k=pick(CARSET[Math.min(z,2)]);if(k==='prius')return pick(S.prius);if(k==='bus')return S.bus;if(k==='truck')return S.truck;if(k==='taxi')return S.taxi;if(k==='suv')return pick(S.suv);return pick(S.sedan)}

let W=null;
function newWorld(mode){
  const sk=skinOf(P.skin),day=today(),menu=mode==='menu';
  const seed=mode==='daily'?hashStr('tugjrel-'+day):(Math.random()*4294967296)>>>0;
  W={mode,day,seed,rng:rng32(seed),skin:sk.id,state:menu?'attract':'ready',t:0,dist:0,speed:menu?34:70,spdMul:1,
    idx:0,score:0,coins:0,o2got:0,maxIdx:0,
    bird:{x:BX,y:170,vy:0,rot:0,fi:0,ft:0,inv:0,flaps:0,coughT:2},
    obs:[],picks:[],haz:[],fx:[],cars:[],snow:[],smog:[],
    o2max:sk.id==='rich'?200:100,o2:0,suff:0,
    pw:{n95:0,pol:0,cof:0,bus:0},pol:{x:-60,y:170,leave:0},
    zone:menu?1:0,lap:0,zv:{a:menu?1:0,b:menu?1:0,t:1},tint:0,banner:null,bonusLap:-1,bonusLeft:0,bonusK:0,
    nextGap:170,spawnX:LW+40,tt:60,pen:0,penKind:'',dyT:0,cause:'',honkT:1.5,
    st:{lights:0,prius:0,cough:0,cars:0,power:0,police:0},cmpT:0,cmpI:0,lastL:{},lastSayT:-99,sayQ:null,nextSay:4+((Math.random()*3)|0),laneLock:false,shake:0,flash:0,lowT:0,sayB:null,texts:[],lastTick:60};
  W.o2=W.o2max;
  for(let i=0;i<46;i++)W.snow.push({x:Math.random()*LW,y:Math.random()*(GROUND+TOP)-TOP,v:10+Math.random()*22,s:Math.random()<.25?2:1});
  for(let i=0;i<9;i++)W.smog.push({x:Math.random()*(LW+60),y:20+Math.random()*(GROUND-40),k:(Math.random()*3)|0,v:6+Math.random()*10});
  for(let ln=0;ln<3;ln++){let x=-10-Math.random()*30;while(x<LW+30){const cv=carSprite(W.zone);W.cars.push({x,ln,cv,f:.15+Math.random()*.3,say:'',sayT:0});x+=cv.width+6+Math.random()*16}}
  MUS.bpm=menu?120:(mode==='time'?138:126);MUS.bright=0;
}
function topEdge(o){let e=o.gy-o.gap/2;if(o.mv)e+=o.mv.a*(0.5+0.5*Math.sin(W.t*o.mv.sp+o.mv.ph));if(o.lane>0)e=lerp(e,Math.min(e,LANE_T-14),o.lane);return e-o.part*(e+TOP+60)}
function botEdge(o){let e=o.gy+o.gap/2;if(o.mv2)e-=o.mv2.a*(0.5+0.5*Math.sin(W.t*o.mv2.sp+o.mv2.ph));if(o.lane>0)e=lerp(e,Math.max(e,LANE_B+14),o.lane);return e+o.part*(GROUND+14-e)}
function makeTop(t,h,r){switch(t){case 'tl':return T_tl(h,r);case 'fence':return T_fence(h,r,0);case 'mfence':return T_fence(h,r,1);case 'crane':return T_crane(h,r);default:return T_cliff(h,r)}}
function makeBot(t,h,r,z){switch(t){case 'chim':return B_chim(h,r);case 'fence':return B_fence(h,r,0);case 'coal':return B_coal(h,r);case 'bus':return B_bus(h,r);case 'prius':return B_prius(h,r,z===2);case 'tl':return B_tl(h,r);case 'barrier':return B_barrier(h,r);case 'steam':return B_steam(h,r);case 'pine':return B_pine(h,r);default:return B_rock(h,r)}}
function addPick(x,y,k){W.picks.push({x,y,k,ph:Math.random()*TAU,taken:0})}
function spawnSlot(){
  const i=W.idx,z=zoneOfIdx(i),lap=Math.floor(i/LAP),r=W.rng,di=diffOf(i),sp=Math.round(Math.max(104,126-18*Math.min(1,di)));
  if(z===3&&W.bonusLap!==lap){W.bonusLap=lap;W.bonusLeft=3;W.bonusK=0}
  if(W.bonusLeft>0){for(let j=0;j<6;j++)addPick(W.spawnX+j*20,180+Math.sin((W.bonusK*6+j)*0.55)*58,j===5?'gold':'o2');W.bonusLeft--;W.bonusK++;W.spawnX+=sp;return}
  const zp=ZP[z],gap=Math.max(70,106-30*di)+(z===3?8:0),gy=W.nextGap,lo=48+gap/2,hi=GROUND-16-gap/2;
  W.nextGap=clamp(gy+(r()*2-1)*(48+30*Math.min(1,di)),lo,hi);const ng=W.nextGap;
  const o={i,x:W.spawnX,w:26,gy,gap,z,passed:0,part:0,partOn:0,lane:0,laneOn:0,green:0,mv:null,mv2:null,smT:r()*1.5};
  const topE=gy-gap/2,botE=gy+gap/2,hb=GROUND+10-botE,tt=pickW(r,TOP_W[z]);let bt=pickW(r,BOT_W[z]);
  if(bt==='chim'&&hb<62)bt='fence';if(bt==='bus'&&hb<64)bt='prius';if(tt==='crane'&&bt==='steam')bt='barrier';
  o.top=makeTop(tt,topE+40,r);o.bot=makeBot(bt,hb,r,z);
  if(tt==='crane')o.mv={a:6+r()*6,ph:r()*TAU,sp:1.6+r()*0.8};
  if(bt==='steam')o.mv2={a:8+r()*6,ph:r()*TAU,sp:2.2+r()*0.8};
  if(W.pw.bus>1.2)o.laneOn=1;
  W.obs.push(o);
  const px=o.x+13+sp/2,py=(gy+ng)/2+(r()*2-1)*10,r1=r(),r2=r(),r3=r();
  if(i>=3&&r1<zp.pw)addPick(px,py,pickW(()=>r2,PW_W[z]));else if(r1<zp.pw+zp.bub)addPick(px,py,r3<(z===3?0.22:0.05)?'gold':'o2');
  const r4=r(),r5=r(),r6=r();
  if((z===0||z===2)&&r4<0.3)W.haz.push({x:px+(r6*2-1)*14,y:clamp(py+(r5<.5?-1:1)*(30+r6*14),40,GROUND-22),r:9,vy:-4,life:99,hit:0,ph:r6*TAU});
  W.idx++;W.spawnX+=sp;
}
function rectsOf(o,out){
  const te=topEdge(o),be=botEdge(o);
  if(o.part<0.5)for(const q of o.top.rects){const y1=te-q.a,y0=q.b>=1e3?-TOP-200:te-q.b;out.push([o.x+q.x,y0,q.w,y1-y0])}
  if(o.part<0.35)for(const q of o.bot.rects){if(q.g!==undefined)out.push([o.x+q.x,GROUND-q.g,q.w,q.g+20]);else{const y0=be+q.a,y1=q.b>=1e3?GROUND+20:be+q.b;out.push([o.x+q.x,y0,q.w,y1-y0])}}
}
function hitCR(cx,cy,r,x,y,w,h){const nx=clamp(cx,x,x+w),ny=clamp(cy,y,y+h),dx=cx-nx,dy=cy-ny;return dx*dx+dy*dy<r*r}
function popText(s,x,y,c,sc){W.fx.push({k:'txt',s,x,y,vy:-22,life:1,max:1,c,sc:sc||1})}
function ring(x,y,c){W.fx.push({k:'ring',x,y,life:.35,max:.35,c,w:1})}
function burst(x,y,c,n,k){for(let i=0;i<n;i++)W.fx.push({k:k||'spark',x,y,vx:rnd(-90,90),vy:rnd(-140,40),life:rnd(.4,.9),max:.9,c,g:1,rot:Math.random()*6})}
function say(s,voice){W.sayB={s,t:0};W.lastSayT=W.t;if(voice!==0)AU.voice(s,{police:280,rich:300,prius:520,taxi:380}[W.skin]||440)}
function lineFrom(list,key){let i=(Math.random()*list.length)|0;if(list.length>1&&i===W.lastL[key])i=(i+1)%list.length;W.lastL[key]=i;return list[i]}
// O2 gains: in Zaisan they only fill up to half of the tank
function addO2(v){const cap=W.zone===3?W.o2max*0.5:W.o2max;if(W.o2<cap)W.o2=Math.min(cap,W.o2+v)}
function cough(){const b=W.bird;AU.cough();W.st.cough++;for(let i=0;i<4;i++)W.fx.push({k:'puff',x:b.x+10,y:b.y+2,vx:rnd(20,50),vy:rnd(-25,8),life:.6,max:.6,r:2+Math.random()*2,c:'rgba(60,60,60,0.55)'})}
function flap(){
  const b=W.bird;
  if(W.state==='ready'){W.state='play';if(W.skin==='taxi')say('Хаашаа явах уу?');if(W.mode==='time')AU.tick()}
  if(W.state!=='play'||W.pw.pol>0)return;
  let f=phys().flap;if(W.pw.cof>0)f*=0.86;if(W.o2<=0)f*=0.58;if(inLane(b.y))f=-150;
  b.vy=f;b.rot=-0.42;b.fi=0;b.ft=0;b.flaps++;
  if(W.o2/W.o2max<0.35&&W.skin!=='prius'&&Math.random()<0.3)cough();else AU.flap(W.skin,b.flaps);
  W.fx.push({k:'puff',x:b.x-6,y:b.y+5,vx:-30,vy:12,life:.35,max:.35,r:2,c:'rgba(255,255,255,0.45)',w:1});
}
function hit(kind){
  const b=W.bird;
  if(W.pw.n95>0){W.pw.n95=0;b.inv=1.3;b.vy=phys().flap*0.75;AU.shield();burst(b.x+6,b.y+2,'#f4f5f3',12);popText('N95 аварлаа!',b.x+8,b.y-24,'#ffffff');say(lineFrom(CRASH_LINES,'crash'));W.flash=0.5;return}
  if(W.mode==='time'){penalty('crash');return}
  die(kind==='ground'?'ground':'crash');
}
function die(cause){
  const b=W.bird;W.state='dying';W.cause=cause;W.dyT=0;W.shake=0.45;W.flash=1;b.vy=cause==='o2'?40:-170;
  if(cause==='o2')AU.cough();else{AU.crash();if(W.skin==='police')AU.whistle();burst(b.x,b.y,'#8b5a2f',8,'feather');burst(b.x+8,b.y,'#d8f3ff',10)}
  try{navigator.vibrate&&navigator.vibrate(cause==='o2'?[60,40,60]:120)}catch(e){}
  const line=cause==='o2'?'Хүчилтөрөгч дууслаа...':lineFrom(CRASH_LINES,'crash');
  W.sayB={s:line,t:0};W.lastSayT=W.t;setTimeout(()=>AU.voice(line,440),cause==='o2'?150:700);
}
function penalty(kind){W.state='pen';W.pen=3;W.penKind=kind;W.shake=0.3;W.flash=0.8;W.bird.vy=0;say(kind==='o2'?'Хүчилтөрөгч дууслаа...':lineFrom(CRASH_LINES,'crash'));
  if(kind==='o2')AU.cough();else{AU.crash();if(W.skin==='police')AU.whistle();burst(W.bird.x+8,W.bird.y,'#d8f3ff',8)}}
function endPenalty(){const b=W.bird;W.state='play';b.y=170;b.vy=0;b.rot=0;b.inv=1.5;if(W.penKind==='o2')W.o2=W.o2max*0.6;for(const o of W.obs)if(o.x<b.x+60&&o.x+o.w>b.x-40)o.partOn=1}
function take(p){
  const b=W.bird;
  if(p.k==='o2'||p.k==='gold'){const g=p.k==='gold';addO2(g?30:14);if(!W.sayB&&W.score>=W.nextSay-2&&W.t-W.lastSayT>5){W.nextSay=W.score+6+((Math.random()*4)|0);say(lineFrom(O2_LINES,'o2'))}W.coins+=g?5:1;W.o2got+=g?5:1;g?AU.gold():AU.o2();popText(g?'+5 O₂':'+O₂',p.x,p.y-8,g?'#ffe066':'#9fe8ff');ring(p.x,p.y,g?'#ffd23f':'#7fe3ff');return}
  W.st.power++;AU.power();popText(PWNAME[p.k],p.x,p.y-10,'#ffffff');ring(p.x,p.y,'#ffffff');
  if(p.k==='n95')W.pw.n95=12;
  if(p.k==='cof'){W.pw.cof=8;addO2(15);say('Аарц уугаад сэргэлээ!',0)}
  if(p.k==='bus'){W.pw.bus=W.skin==='taxi'?10:7;for(const o of W.obs)if(o.x>b.x+14)o.laneOn=1;say('Шар эгнээ рүү!',0)}
  if(p.k==='pol'){W.pw.pol=W.skin==='police'?7:5;W.st.police++;W.pol.x=b.x-50;W.pol.y=b.y;W.pol.leave=0;W.cmpT=0.35;W.cmpI=(Math.random()*ESCORT_LINES.length)|0;AU.siren(W.pw.pol);say('Зам тавь!',0)}
}
function pwEnd(k){const b=W.bird;
  if(k==='pol'){W.pol.leave=1.4;b.inv=Math.max(b.inv,1.4);for(const o of W.obs)if(o.x<LW+10)o.partOn=1;b.vy=-60}
}
function scorePoint(o){
  W.score++;W.maxIdx=Math.max(W.maxIdx,W.score);AU.point();
  if(o.top.t==='tl'||o.bot.t==='tl'){o.green=1;W.st.lights++}
  if(o.bot.t==='prius')W.st.prius++;
  W.st.cars+=2+((Math.random()*3)|0);
  popText('+1',W.bird.x+4,W.bird.y-16,'#ffe066');
  if(W.score>=W.nextSay&&!W.sayB&&W.t-W.lastSayT>5){W.nextSay=W.score+6+((Math.random()*4)|0);say(lineFrom(SCORE_LINES,'score'))}
  checkZone();
}
function checkZone(){const z=zoneOfIdx(W.score),lap=Math.floor(W.score/LAP);
  if(z===W.zone&&lap===W.lap)return;
  const prev=W.zone;W.zone=z;W.lap=lap;W.zv={a:prev,b:z,t:0};W.banner={z,lap,t:0};
  if(z===3)AU.fanfare(1);
  if(z>0||lap>0)W.sayQ={s:lineFrom(ZONE_LINES[z],'zone'),at:W.t+0.4};
  MUS.bpm=[126,134,142,116][z]+(W.mode==='time'?12:0)+lap*4;MUS.bright=z===3?1:0;
}
function o2Update(dt){
  let dr=ZP[W.zone].drain;
  if(dr>0){dr*=1+0.15*W.lap;if(W.skin==='prius')dr*=0.6;if(W.pw.n95>0)dr=0}
  if(dr<0)addO2(-dr*dt);else W.o2=clamp(W.o2-dr*dt,0,W.o2max);
  const fr=W.o2/W.o2max,b=W.bird;
  if(fr<0.33){b.coughT-=dt;if(b.coughT<=0){cough();b.coughT=W.o2<=0?rnd(0.5,0.9):rnd(1.4,2.8)}}
  if(fr<0.25){W.lowT-=dt;if(W.lowT<=0){AU.heart();W.lowT=0.9}}
  if(W.o2<=0){if(W.mode==='time'){penalty('o2');return}W.suff+=dt;if(W.suff>4)die('o2')}else W.suff=0;
}
function update(dt){
  if(!W)return;
  W.t+=dt;const b=W.bird,st=W.state;
  if(W.zv.t<1)W.zv.t=Math.min(1,W.zv.t+dt/1.4);
  W.tint+=(Math.min(2,W.lap)-W.tint)*Math.min(1,dt*0.7);
  W.shake=Math.max(0,W.shake-dt);W.flash=Math.max(0,W.flash-dt*3);
  if(W.banner){W.banner.t+=dt;if(W.banner.t>3.2)W.banner=null}
  if(W.sayB){W.sayB.t+=dt;if(W.sayB.t>2.2)W.sayB=null}
  if(W.sayQ&&W.t>=W.sayQ.at){if(W.state==='play')say(W.sayQ.s);W.sayQ=null}
  if(W.mode==='time'&&(st==='play'||st==='pen')){W.tt-=dt;const s=Math.ceil(W.tt);if(s<=10&&s<W.lastTick&&s>0){W.lastTick=s;AU.tick()}if(W.tt<=0){W.tt=0;endRun();return}}
  if(st==='pen'){W.pen-=dt;if(W.pen<=0)endPenalty();ambient(dt,0);fxUpdate(dt,0);return}
  let sp=0;
  if(st==='ready'||st==='play'||st==='attract'){
    let target=speedOf();if(st==='attract')target=34;
    let mul=1;if(W.pw.pol>0)mul=1.8;else if(inLane(b.y))mul=1.45;if(W.o2<=0&&st==='play')mul*=0.75;
    W.spdMul+=(mul-W.spdMul)*Math.min(1,dt*3);W.speed+=(target-W.speed)*Math.min(1,dt*1.5);sp=W.speed*W.spdMul;
  }else if(st==='dying')sp=W.speed*0.2*Math.max(0,1-W.dyT*2);
  W.dist+=sp*dt;
  for(const o of W.obs)o.x-=sp*dt;for(const p of W.picks)p.x-=sp*dt;for(const h of W.haz)h.x-=sp*dt;
  if(st==='play'){W.spawnX-=sp*dt;let guard=0;while(W.spawnX<LW+60&&guard++<4)spawnSlot()}
  W.obs=W.obs.filter(o=>o.x>-70);W.picks=W.picks.filter(p=>p.x>-20&&!(p.taken));W.haz=W.haz.filter(h=>h.x>-30&&h.life>0&&!(h.hit&&h.hitT>0.4));
  for(const o of W.obs){if(o.partOn&&o.part<1)o.part=Math.min(1,o.part+dt*3.5);if(o.laneOn&&o.x<LW+10&&o.lane<1)o.lane=Math.min(1,o.lane+dt*2.5);
    if(o.bot.smoke&&o.x<LW+20&&o.x>-20&&o.part<0.5&&st!=='attract'){o.smT-=dt;if(o.smT<=0){o.smT=1.1+Math.random()*0.5;W.haz.push({x:o.x+o.bot.smoke.x,y:botEdge(o)+o.bot.smoke.y,r:5,vy:-16,life:3.2,hit:0,ph:Math.random()*TAU,small:1})}}}
  for(const h of W.haz){h.y+=h.vy*dt;h.x-=(h.small?4:2)*dt;h.life-=dt;if(h.small&&h.r<8)h.r+=dt*1.6;if(h.hit)h.hitT=(h.hitT||0)+dt}
  if(st==='ready'){b.y=170+Math.sin(W.t*3)*5;b.rot=0;b.ft+=dt;if(b.ft>0.1){b.ft=0;b.fi=(b.fi+1)%4}}
  if(st==='play'){
    for(const k in W.pw)if(W.pw[k]>0){W.pw[k]-=dt;if(W.pw[k]<=0){W.pw[k]=0;pwEnd(k)}}
    b.inv=Math.max(0,b.inv-dt);
    const pc=W.pol;
    if(W.pw.pol>0){pc.x+=(b.x+42-pc.x)*Math.min(1,dt*4);const ty=150+Math.sin(W.t*1.3)*30;pc.y+=(ty-pc.y)*Math.min(1,dt*2.2);b.y+=(pc.y+2-b.y)*Math.min(1,dt*4);b.vy=0;b.rot*=0.9;
      for(const o of W.obs)if(o.x<pc.x+80&&o.x+o.w>b.x-30)o.partOn=1;
      for(const p of W.picks){if(!p.taken&&p.x<b.x+70&&p.x>b.x-10){p.x+=(b.x-p.x)*Math.min(1,dt*6);p.y+=(b.y-p.y)*Math.min(1,dt*6)}}}
    else{
      const ph=phys();let g=ph.g,mv=ph.mv;if(W.pw.cof>0){g*=0.72;mv*=0.7}if(W.o2<=0)g*=1.15;
      if(W.pw.bus>0){if(!W.laneLock&&b.y>LANE_T&&b.y<LANE_B){W.laneLock=true;popText('Эгнээнд орлоо!',b.x+12,b.y-14,'#ffd21f')}}else W.laneLock=false;
      if(W.laneLock){b.vy+=((LANE_C-b.y)*4-b.vy)*Math.min(1,dt*14);b.y+=b.vy*dt;if(b.y<LANE_T+5){b.y=LANE_T+5;if(b.vy<0)b.vy=0}if(b.y>LANE_B-5){b.y=LANE_B-5;if(b.vy>0)b.vy=0}}
      else{b.vy=Math.min(mv,b.vy+g*dt);b.y+=b.vy*dt}
      const ceil=-TOP+6;if(b.y<ceil){b.y=ceil;if(b.vy<0)b.vy=0}
      const tr=b.vy<0?-0.42:clamp(b.vy/MAXV*1.5,-0.42,1.35);b.rot+=(tr-b.rot)*Math.min(1,dt*(b.vy<0?14:4.5));
    }
    if(pc.leave>0){pc.leave-=dt;pc.x+=dt*280;for(const o of W.obs)if(o.x<pc.x+60)o.partOn=1}
    b.ft+=dt;if(b.ft>0.075){b.ft=0;b.fi=(b.fi+1)%4}
    o2Update(dt);
    if(W.state==='play'){
      const cx=b.x+1,cy=b.y+1,rr=phys().rr;
      if(b.inv<=0&&W.pw.pol<=0){
        if(cy+rr>GROUND)hit('ground');
        else{const rs=[];for(const o of W.obs){if(o.x-12>cx+rr||o.x+46<cx-rr)continue;rs.length=0;rectsOf(o,rs);let hh=0;for(const q of rs)if(hitCR(cx,cy,rr,q[0],q[1],q[2],q[3])){hh=1;break}if(hh){hit('obs');break}}}
      }else if(W.pw.pol<=0&&cy+rr>GROUND){b.y=GROUND-8;b.vy=phys().flap*0.6}
    }
    if(W.state==='play'){
      for(const p of W.picks){if(p.taken)continue;const dx=p.x-(b.x+1),dy=p.y-(b.y+1);if(dx*dx+dy*dy<144){p.taken=1;take(p)}}
      for(const h of W.haz){if(h.hit)continue;const dx=h.x-(b.x+1),dy=h.y-(b.y+1),rr2=h.r+4;if(dx*dx+dy*dy<rr2*rr2){h.hit=1;if(W.pw.n95<=0&&W.pw.pol<=0){W.o2=Math.max(0,W.o2-9);cough();W.flash=Math.max(W.flash,0.25);popText('-O₂',b.x+8,b.y-12,'#ff8a65')}}}
      for(const o of W.obs)if(!o.passed&&b.x>o.x+o.w){o.passed=1;scorePoint(o)}
    }
  }
  if(st==='dying'){W.dyT+=dt;b.vy=Math.min(MAXV,b.vy+GRAV*dt);b.y+=b.vy*dt;b.rot=Math.min(1.55,b.rot+dt*5);if(b.y>GROUND-7){b.y=GROUND-7;b.vy=0}if(W.dyT>1.5)endRun()}
  ambient(dt,sp);fxUpdate(dt,sp);
}
function ambient(dt,sp){
  const z=W.zv.t>=1?W.zv.b:W.zv.a;
  for(const c of W.cars)c.x-=Math.max(4,sp*(1-c.f))*dt;
  W.cars=W.cars.filter(c=>c.x+c.cv.width>-12);
  if(z!==3||W.zv.t<1){for(let ln=0;ln<3;ln++){let last=null;for(const c of W.cars)if(c.ln===ln&&(!last||c.x>last.x))last=c;
    if(!last||last.x+last.cv.width<LW+24){const cv=carSprite(W.zone);W.cars.push({x:last?Math.max(LW+16,last.x+last.cv.width+5+Math.random()*16):LW+16,ln,cv,f:.15+Math.random()*.3,say:'',sayT:0})}}}
  for(const c of W.cars)if(c.sayT>0)c.sayT-=dt;
  if(W.pw.pol>0&&W.state==='play'){W.cmpT-=dt;if(W.cmpT<=0){W.cmpT=rnd(0.6,0.9);const vis=W.cars.filter(c=>c.x>64&&c.x<LW-34&&c.ln<2&&c.sayT<=0);if(vis.length){const c=pick(vis);c.say=ESCORT_LINES[(W.cmpI++)%ESCORT_LINES.length];c.sayT=c.sayM=2.1;AU.honk()}}}
  else{W.honkT-=dt;if(W.honkT<=0){W.honkT=rnd(2.4,5);const vis=W.cars.filter(c=>c.x>8&&c.x<LW-50&&c.ln<2);if(vis.length&&z!==3){const c=pick(vis);c.say=pick(HONKS);c.sayT=c.sayM=1.8;if(W.state==='play'||Math.random()<.4)AU.honk()}}}
  const H=GROUND+TOP;
  for(const f of W.snow){f.y+=f.v*dt;f.x-=(sp*0.25+6)*dt;if(f.y>GROUND+BOT+60){f.y=-TOP-4;f.x=Math.random()*LW}if(f.x<-2)f.x+=LW+4}
  for(const s of W.smog){s.x-=(sp*0.5+s.v)*dt;if(s.x<-60){s.x=LW+20+Math.random()*40;s.y=10+Math.random()*(GROUND-30);s.k=(Math.random()*3)|0}}
  void H;
}
function fxUpdate(dt,sp){
  for(const p of W.fx){p.life-=dt;if(p.vx!==undefined)p.x+=p.vx*dt;if(p.vy!==undefined)p.y+=p.vy*dt;if(p.g)p.vy+=380*dt;if(p.w)p.x-=sp*dt;if(p.rot!==undefined)p.rot+=dt*8}
  W.fx=W.fx.filter(p=>p.life>0);
}

// ===== missions & run end =====
const MPOOL=[
 {k:'o2',f:n=>n+' O₂ бөмбөлөг цуглуул',ns:[20,35,50],rw:[20,30,45]},
 {k:'score',f:n=>'Нэг тоглолтод '+n+' оноо ав',ns:[12,20,30],rw:[20,35,50],max:1},
 {k:'lights',f:n=>n+' гэрлэн дохио гатал',ns:[8,15,25],rw:[20,30,45]},
 {k:'power',f:n=>n+' удаа хэрэгсэл ав',ns:[2,4,6],rw:[20,30,40]},
 {k:'police',f:()=>'Цагдаагийн эскорт ав',ns:[1],rw:[30]},
 {k:'z3',f:()=>'100 айлд хүр (35 оноо)',ns:[1],rw:[50],max:1},
 {k:'z4',f:()=>'Зайсанд хүр (50 оноо)',ns:[1],rw:[80],max:1},
 {k:'tt',f:n=>'60 секундэд '+n+'+ уулзвар',ns:[15,20,25],rw:[25,35,50],max:1},
 {k:'daily',f:()=>'Өдрийн сорилд оролц',ns:[1],rw:[20]},
 {k:'runs',f:n=>n+' удаа тогло',ns:[3,5],rw:[15,25]},
 {k:'cough',f:n=>n+' удаа ханиа',ns:[10,20],rw:[15,25]},
 {k:'prius',f:n=>n+' Prius овоолго дав',ns:[5,10],rw:[20,30]},
];
function genMissions(d){const r=rng32(hashStr('m'+d)),pool=MPOOL.slice(),list=[];while(list.length<3&&pool.length){const m=pool.splice((r()*pool.length)|0,1)[0],ti=(r()*m.ns.length)|0;list.push({k:m.k,n:m.ns[ti],rw:m.rw[ti],p:0,done:0})}return list}
function missionsCheck(){const d=today();if(P.ms.date!==d||!Array.isArray(P.ms.list)||!P.ms.list.length){P.ms={date:d,list:genMissions(d),done:[]};save()}}
function mText(m){const d=MPOOL.find(x=>x.k===m.k);return d?d.f(m.n):''}
function missionsRun(ev){missionsCheck();const out=[];for(const m of P.ms.list){if(m.done)continue;const d=MPOOL.find(x=>x.k===m.k),v=ev[m.k]||0;if(d&&d.max)m.p=Math.max(m.p,v);else m.p+=v;if(m.p>=m.n){m.p=m.n;m.done=1;P.coins+=m.rw;out.push(m)}}return out}
const RANKS=[[65,'Улаанбаатарын домог'],[50,'Цэвэр агаарын эзэн'],[35,'100 айлын амьд үлдэгч'],[15,'Төвийн түгжрэлийн баатар'],[5,'Гэр хорооллын шувуу'],[0,'Шинэ жолооч']];
const TIPS=['Зөвлөгөө: Prius 20 шувуу хүчилтөрөгч 40% бага зарцуулна.','Зөвлөгөө: N95 амны хаалт нэг удаа мөргөхөөс хамгаална.','Зөвлөгөө: Автобусны шар эгнээ дэлгэцийн дунд гарна. Дотор нь саадгүй, хурдан.','Зөвлөгөө: Цагдаагийн эскорт бүх саадыг 5 секунд нээнэ. Доорх машинууд гомдоллоно.','Зөвлөгөө: Яндангийн хар утаанд орвол O₂ 9-өөр хасагдана.','Мэдээ: Зайсанд O₂ хагас хүртэл нөхөгдөнө. Тэнд 50 оноогоор хүрнэ.','Зөвлөгөө: Аарц уувал сэргэж, удирдлага хөнгөрнө, O₂ нэмэгдэнэ.','Мэдээ: Өдрийн сорил өнөөдөр бүх хүнд ижил зам өгнө.'];
let OVER=null;
function endRun(){
  if(!W||W.state==='over')return;
  const sc=W.score,mode=W.mode;W.state='over';
  const bonus=Math.floor(sc/5),earned=W.coins+bonus;P.coins+=earned;
  let best=0,isNew=false;
  if(mode==='daily'){if(P.daily.date!==W.day)P.daily={date:W.day,best:0,tries:0};P.daily.tries++;if(sc>P.daily.best){P.daily.best=sc;isNew=sc>0}best=P.daily.best}
  else{if(sc>(P.best[mode]||0)){P.best[mode]=sc;isNew=sc>0}best=P.best[mode]}
  const zr=sc>=50?3:sc>=35?2:sc>=15?1:0;
  P.st.runs++;P.st.o2+=W.o2got;P.st.pts+=sc;P.st.cough+=W.st.cough;P.st.lights+=W.st.lights;P.st.maxz=Math.max(P.st.maxz,zr);if(sc>=50)P.st.zaisan++;
  const done=missionsRun({o2:W.o2got,score:mode!=='time'?sc:0,lights:W.st.lights,power:W.st.power,police:W.st.police,z3:sc>=35?1:0,z4:sc>=50?1:0,tt:mode==='time'?sc:0,daily:mode==='daily'?1:0,runs:1,cough:W.st.cough,prius:W.st.prius});
  save();
  const win=mode==='time'&&sc>=TT_GOAL;
  OVER={score:sc,best,isNew,earned,bonus,bubbles:W.coins,cause:mode==='time'?(win?'win':'late'):W.cause,mode,zr,lap:Math.floor(sc/LAP),rank:(RANKS.find(r=>sc>=r[0])||RANKS[5])[1],
    medal:sc>=50?3:sc>=35?2:sc>=20?1:sc>=10?0:-1,tip:pick(TIPS),cough:W.st.cough,cars:W.st.cars,lights:W.st.lights,t:0,day:W.day,tries:P.daily.tries};
  for(const m of done)toast('Даалгавар биеллээ! +'+m.rw+' O₂');
  if(mode==='time')AU.fanfare(win);
  rankRun(OVER);
  setScreen('over');
}
