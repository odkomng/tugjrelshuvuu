// ===== UI (immediate-mode, drawn on the canvas) =====
const UI={down:null,cur:null,clicks:[],keys:[],block:false};
const BTN={yellow:['#ffd23f','#fff1a6','#c48d12','#3a2600'],blue:['#3b8ee0','#9fd0ff','#22579a','#ffffff'],green:['#4ccf6a','#b5f5c2','#2a8a45','#0f2a17'],grey:['#56657a','#8a9ab0','#36414f','#e9eef5'],red:['#e8543b','#ffab9a','#9c2c1c','#ffffff']};
let SCR='menu',scrT=0,POPUP=null;const TOASTS=[];const SHOP={i:0};
function hitClick(x,y,w,h){for(let i=0;i<UI.clicks.length;i++){const c=UI.clicks[i];if(inR(c.d,x,y,w,h)&&inR(c.u,x,y,w,h)){UI.clicks.splice(i,1);return true}}return false}
function hitKey(k){if(!k)return false;const i=UI.keys.indexOf(k);if(i>=0){UI.keys.splice(i,1);return true}return false}
function btn(id,x,y,w,h,label,o){o=o||{};const pal=BTN[o.c||'yellow'],dis=!!o.dis;
  const pr=!dis&&!UI.block&&UI.down&&inR(UI.down,x,y,w,h)&&inR(UI.cur,x,y,w,h),dy=pr?2:0;
  rect('#0a0d12',x-1,y-1,w+2,h+2);rect(dis?'#2f3742':pal[2],x,y,w,h);rect(dis?'#4a5462':pal[0],x,y+dy,w,h-3);rect(dis?'#5d6876':pal[1],x,y+dy,w,1);
  if(label){const s=o.s||1;text(label,x+w/2,Math.round(y+dy+(h-3-7*s)/2),{c:dis?'#9aa5b3':pal[3],a:'c',s})}
  if(dis||UI.block)return false;
  if(hitClick(x,y,w,h)||hitKey(o.key)){AU.click();return true}
  return false}
function panel(x,y,w,h,col){rect('#0a0d12',x-1,y-1,w+2,h+2);rect(col||'rgba(18,30,46,0.94)',x,y,w,h);rect('rgba(255,255,255,0.13)',x,y,w,1)}
function dim(a){rect('rgba(8,12,18,'+a+')',0,0,LW,LH)}
function coinChip(x,y){const s=String(P.coins),w=tw(s)+22;chip(x,y,w,16);ctx.drawImage(S.icons.o2,x,y);text(s,x+17,y+5,{c:'#ffffff'});return w}
function iconBtn(x,y,kind,on){const r=btn('i'+kind,x,y,17,17,'',{c:'grey'}),ix=x+3,iy=y+3,c='#e9eef5';
  if(kind==='snd'){rect(c,ix,iy+3,3,5);rect(c,ix+3,iy+1,2,9);rect(c,ix+5,iy,1,11);if(on){rect(c,ix+7,iy+3,1,5);rect(c,ix+9,iy+1,1,9)}else for(let i=0;i<4;i++){rect('#ff8a65',ix+7+i,iy+3+i,1,1);rect('#ff8a65',ix+10-i,iy+3+i,1,1)}}
  else if(kind==='mus'){rect(c,ix+3,iy,7,2);rect(c,ix+3,iy,1,8);rect(c,ix+9,iy,1,7);rect(c,ix+1,iy+7,3,3);rect(c,ix+7,iy+6,3,3);if(!on)for(let i=0;i<11;i++)rect('#ff8a65',ix+i,iy+i,1,1)}
  else text('?',x+9,y+4,{c,a:'c'});
  return r}
function toast(s){TOASTS.push({s,t:0})}
function drawToasts(dt){if(!TOASTS.length)return;const t=TOASTS[0];t.t+=dt;const yb=LH-46,y=Math.round(t.t<0.25?lerp(LH+4,yb,t.t/0.25):t.t>2.4?lerp(yb,LH+4,Math.min(1,(t.t-2.4)/0.25)):yb),w=Math.min(LW-6,tw(t.s)+14);
  rect('#0a0d12',LW/2-w/2-1,y-1,w+2,15);rect('#2a8a45',LW/2-w/2,y,w,13);rect('#6fe08a',LW/2-w/2,y,w,1);text(t.s,LW/2,y+3,{c:'#ffffff',a:'c'});if(t.t>2.7)TOASTS.shift()}
function setScreen(s){SCR=s;scrT=0;UI.clicks.length=0;if(['menu','modes','shop','missions','about'].includes(s)&&(!W||W.mode!=='menu'))newWorld('menu')}
function startGame(m){newWorld(m);setScreen('game');if(P.music)MUS.start()}
function goMenu(){newWorld('menu');setScreen('menu')}
function menuTL(){if(S.menuTL&&S.menuTLk===TOP)return S.menuTL;S.menuTL=T_tl(TOP+122,rng32(7));S.menuTLk=TOP;return S.menuTL}

function drawMenu(){
  const tl=menuTL(),tx=168,te=122+TOP;ctx.drawImage(tl.cv,tx+tl.ox,te+tl.oy);lamps({i:0,green:0},tx+11,te-31);
  const sg=streetSign(LW/2-8,Math.round(16+TOP*0.55),[['Түгжрэл',3],['шувуу',3,'#ffd23f']]);
  rect('#2a2f36',sg.x+sg.w+1,sg.y+8,tx+9-(sg.x+sg.w+1),3);rect('#2a2f36',sg.x+sg.w+1,sg.y+sg.h-11,tx+9-(sg.x+sg.w+1),3);
  text('Traffic bird',sg.x+sg.w/2,sg.y+sg.h+5,{c:'#e9eef5',o:'#0a0d12',a:'c'});
  const by0=158+TOP,bob=Math.sin(T*2.6)*5;
  for(let i=0;i<3;i++){ctx.globalAlpha=0.5-i*0.14;cdisc(58-i*9,by0+bob+4+i,2-(i>1?1:0),'#ffffff')}ctx.globalAlpha=1;
  drawBirdAt(P.skin,0,80,by0+bob,-0.12,[0,1,2,1][Math.floor(T*9)%4],1);
  ctx.drawImage(S.icons.o2,112,snap(by0+4+Math.sin(T*3)*2));ctx.drawImage(S.icons.o2,136,snap(by0+22+Math.sin(T*3+1)*2));
  const by=Math.round(206+TOP*0.9);
  if(btn('play',46,by,124,30,'Тоглох',{s:2,key:'Enter'})){if(!P.name&&!P.nskip)openName(()=>setScreen('modes'));else setScreen('modes')}
  if(btn('shop',12,by+38,94,22,'Дүрүүд',{c:'blue',s:1.5}))setScreen('shop');
  if(btn('ms',110,by+38,94,22,'Даалгавар',{c:'blue',s:1.5}))setScreen('missions');
  const md=P.ms.list.filter(m=>m.done).length;rect('#0a0d12',190,by+31,20,11);rect(md>=3?'#4ccf6a':'#e8432f',191,by+32,18,9);text(md+'/3',200,by+33,{c:'#ffffff',a:'c'});
  if(btn('rank',12,by+66,192,20,'Ранкинг',{c:'green',s:1.5}))openRank('endless','menu');
  if(btn('about',12,by+92,192,20,'Тоглоомын тухай',{c:'grey',s:1.5}))openAbout();
  coinChip(4,4);
  if(iconBtn(LW-21,4,'snd',P.sound)){P.sound=P.sound?0:1;save()}
  if(iconBtn(LW-41,4,'mus',P.music)){P.music=P.music?0:1;save();if(P.music){MUS.want=true;MUS.start()}else MUS.stop()}
  if(iconBtn(LW-61,4,'help'))openAbout();
}
const MODES=[
 {m:'endless',ic:'light',name:'Оргил цаг',sub:'Өглөөний · төгсгөлгүй',desc:'Оноо ахих тусам түгжрэл ширүүсэж, утаа өтгөрнө.'},
 {m:'time',ic:'clock',name:'Хоцорлоо!',sub:'Ажилдаа 60 секундэд',desc:TT_GOAL+' уулзвар гатал. Мөргөвөл 3 сек гацна.'},
 {m:'daily',ic:'cal',name:'Өдрийн сорил',sub:'1-р эгнээний уралдаан',desc:'Бүх хүнд яг ижил зам. Найзуудаа гүйцээрэй!'},
];
function drawModes(){dim(0.5);streetSign(LW/2,Math.round(10+TOP*0.4),[['Горим сонгох',2]]);
  const y0=Math.round(50+TOP*0.6);
  MODES.forEach((d,i)=>{const x=8,y=y0+i*82,w=200,h=76,pr=!UI.block&&UI.down&&inR(UI.down,x,y,w,h)&&inR(UI.cur,x,y,w,h),dy=pr?2:0;
    rect('#0a0d12',x-1,y-1,w+2,h+2);rect('#0f1a29',x,y,w,h);rect(pr?'#16263b':'#1d3150',x,y+dy,w,h-3);rect('#4a6c96',x,y+dy,w,1);
    const ic=S.icons[d.ic];ctx.drawImage(ic,x+6+Math.round((24-ic.width*2)/2),y+dy+8,ic.width*2,ic.height*2);
    text(d.name,x+36,y+dy+8,{s:2,c:'#ffe066',o:'#0a0d12'});text('>',x+w-8,y+dy+12,{s:1.5,c:'#9fd0ff',a:'r'});
    text(d.sub,x+36,y+dy+26,{c:'#9fd0ff'});para(d.desc,x+8,y+dy+38,w-16,{c:'#dfe8f2'});
    const best=d.m==='daily'?(P.daily.date===today()?'Өнөөдөр: '+P.daily.best+' · '+P.daily.tries+' оролдлого':'Өнөөдөр: оролдоогүй'):'Дээд: '+(P.best[d.m]||0);
    text(best,x+w-8,y+dy+h-14,{c:'#ffd23f',a:'r'});
    if(!UI.block&&(hitClick(x,y,w,h)||hitKey(String(i+1)))){AU.click();startGame(d.m)}});
  if(btn('back',8,LH-30,84,22,'< Буцах',{c:'grey',key:'Escape'}))setScreen('menu');
}
function drawShop(){dim(0.55);streetSign(LW/2,Math.round(10+TOP*0.4),[['Дүрүүд',2]]);coinChip(4,Math.round(10+TOP*0.4)+28);
  const sk=SKINS[SHOP.i],own=!!P.owned[sk.id],sel=P.skin===sk.id,cy=Math.round(124+TOP*0.6);
  for(let j=-3;j<=3;j++){const w=Math.round(30*Math.sqrt(1-(j/3.6)**2));rect('rgba(0,0,0,0.4)',LW/2-w,cy+48+j,w*2,1)}
  drawBirdAt(sk.id,0,LW/2,cy+Math.sin(T*2.4)*3,0,[0,1,2,1][Math.floor(T*8)%4],4);
  if(!own){ctx.drawImage(S.icons.lock,LW/2+36,cy-46,14,18)}
  if(btn('l',6,cy-18,26,34,'<',{c:'grey',s:2,key:'ArrowLeft'}))SHOP.i=(SHOP.i+SKINS.length-1)%SKINS.length;
  if(btn('r',LW-32,cy-18,26,34,'>',{c:'grey',s:2,key:'ArrowRight'}))SHOP.i=(SHOP.i+1)%SKINS.length;
  for(let i=0;i<SKINS.length;i++)rect(i===SHOP.i?'#ffd23f':'#56657a',LW/2-24+i*10,cy+60,6,6);
  text(sk.name,LW/2,cy+72,{s:1.5,c:'#ffffff',o:'#0a0d12',a:'c'});
  const lh=para(sk.desc,12,cy+90,LW-24,{c:'#dfe8f2',o:'#0a0d12'});
  text('Чадвар: '+sk.perk,LW/2,cy+92+lh,{c:'#7fe3ff',o:'#0a0d12',a:'c'});
  const ay=cy+108+lh;
  if(sel){rect('#0a0d12',37,ay-1,142,28);rect('#2a8a45',38,ay,140,26);rect('#6fe08a',38,ay,140,1);text('Сонгосон ✓',LW/2,ay+8,{s:1.5,c:'#ffffff',a:'c'})}
  else if(own){if(btn('a',38,ay,140,26,'Сонгох',{c:'blue',s:1.5,key:'Enter'})){P.skin=sk.id;save()}}
  else{const can=P.coins>=sk.price;if(btn('a',38,ay,140,26,(can?'Авах · ':'Дутуу · ')+sk.price+' O₂',{s:1.5,dis:!can,key:'Enter'})){P.coins-=sk.price;P.owned[sk.id]=1;P.skin=sk.id;save();AU.gold();toast(sk.name+' нээгдлээ!')}}
  if(btn('back',8,LH-30,84,22,'< Буцах',{c:'grey',key:'Escape'}))setScreen('menu');
}
function drawMissions(){dim(0.55);streetSign(LW/2,Math.round(10+TOP*0.4),[['Даалгавар',2]]);missionsCheck();
  let y=Math.round(48+TOP*0.5);text(dots(P.ms.date)+' · маргааш шинэчлэгдэнэ',LW/2,y,{c:'#cfe3f5',o:'#0a0d12',a:'c'});y+=14;
  for(const m of P.ms.list){panel(8,y,200,46);const d=m.done,f=Math.min(1,m.p/m.n);
    para(mText(m),14,y+6,140,{c:d?'#9fe8b0':'#ffffff'});text('+'+m.rw+' O₂',202,y+6,{c:'#ffd23f',a:'r'});
    rect('#0b141d',14,y+32,140,7);rect(d?'#4ccf6a':'#4cc6ee',14,y+32,Math.round(140*f),7);rect('rgba(255,255,255,0.3)',14,y+32,Math.round(140*f),1);
    text(d?'✓ Авсан':m.p+'/'+m.n,202,y+32,{c:d?'#6cf08a':'#dfe8f2',a:'r'});y+=52}
  panel(8,y,200,32,'rgba(31,95,174,0.95)');text('Өдрийн бонус',14,y+6,{c:'#ffffff'});text(P.streak+' өдөр дараалан',202,y+6,{c:'#ffe066',a:'r'});text('Маргааш орж ирвэл: +'+(10+5*Math.min(P.streak+1,7))+' O₂',14,y+19,{c:'#cfe3f5'});y+=38;
  panel(8,y,200,46);const c='#dfe8f2';
  text('Тоглолт: '+P.st.runs,14,y+6,{c});text('Нийт O₂: '+P.st.o2,112,y+6,{c});
  text('Ханиалга: '+P.st.cough,14,y+19,{c});text('Зайсан: '+P.st.zaisan+' удаа',112,y+19,{c});
  text('Дээд: '+P.best.endless,14,y+32,{c:'#ffd23f'});text('60 сек: '+P.best.time,112,y+32,{c:'#ffd23f'});
  if(btn('back',8,LH-30,84,22,'< Буцах',{c:'grey',key:'Escape'}))setScreen('menu');
}
const ABOUT={p:0},ABOUT_N=3;
const POWER_INFO=[['n95','N95 амны хаалт','12 сек утаанд хордохгүй, нэг удаа мөргөхөд хамгаална.'],['police','Цагдаагийн эскорт','5 сек урд нь цагдаа явж, бүх саадыг нээнэ. Доорх машинууд гомдоллоно.'],['aarts','Аарц','8 сек сэргэж, удирдлага хөнгөрнө. Нэмэлт +15 O₂.'],['bus','Автобусны эгнээ','Дэлгэцийн дунд шар эгнээ гарна. Дотор нь саадгүй, хурдан нисэнэ.']];
const ZONE_INFO=['0-14 оноо · Гэр хороолол: хар утаа, хашаа, яндан','15-34 · Энхтайвны өргөн чөлөө: гэрлэн дохио, автобусны буудал','35-49 · 100 айл, Нарантуул: кран, уурын нүх, өтгөн манан','50+ · Зайсан, Богд уул: утаанаас дээш, O₂ 50% хүртэл нөхөгдөнө','65 давбал оройн, дараа нь шөнийн тойрог эхэлж хүндэрнэ.'];
const MODE_INFO=['Оргил цаг: төгсгөлгүй, хамгийн өндөр оноо ав.','Хоцорлоо!: 60 секундэд '+TT_GOAL+' уулзвар гатал.','Өдрийн сорил: өдөр бүр бүх хүнд ижил зам.'];
function openAbout(){ABOUT.p=0;setScreen('about')}
function aHead(s,y){text(s,10,y,{c:'#ffd23f'});rect('rgba(255,210,63,0.4)',10,y+9,196,1);return 14}
function aBullet(s,y){rect('#7fe3ff',11,y+2,3,3);return para(s,18,y,188,{c:'#e9eef5'})+3}
function drawAbout(){dim(0.8);streetSign(LW/2,Math.round(8+TOP*0.3),[['Тоглоомын тухай',2]]);
  let y=Math.round(42+TOP*0.4);const p=ABOUT.p;
  if(p===0){
    y+=para('Энэ тоглоом нь өнөөгийн нийгмийг ёгтолсон Flappy Bird-ийн нэг загвар бөгөөд ямар нэг стрессгүй тоглоно уу.',10,y,196,{c:'#ffffff'})+8;
    y+=aHead('Тоглоомын механизм',y);
    for(const s of ['Дэлгэц дээр дарж (эсвэл Space) нис. Саадын завсраар гарах бүрт +1 оноо.','O₂ (амьдрал) утаатай бүсэд байнга багасна. Яндангийн хар утаанд орвол шууд хасагдана.','O₂ бөмбөлөг цуглуулж амьсгалаа нөх. Бөмбөлөг бүр дүр авах мөнгө, алтан нь +5.','O₂ дуусвал шувуу ханиалгаж удааширна. 4 секундэд бөмбөлөг олохгүй бол унана.'])y+=aBullet(s,y);
  }else if(p===1){
    y+=aHead('Power-up',y)+2;
    for(const it of POWER_INFO){const ic=S.icons[it[0]];ctx.drawImage(ic,10+Math.round((18-ic.width)/2),y+1);text(it[1],32,y,{c:'#ffe066'});y+=10+para(it[2],32,y+10,176,{c:'#cfe3f5'})+6}
    y+=aHead('Дүрийн чадвар',y);
    for(const s of ['Такси: эгнээ 10 сек. Цагдаа: эскорт 7 сек.','Prius 20: O₂ 40% бага. Баян шувуу: O₂ нөөц 2 дахин.'])y+=aBullet(s,y);
  }else{
    y+=aHead('Бүсүүд',y);for(const s of ZONE_INFO)y+=aBullet(s,y);
    y+=4;y+=aHead('Горимууд',y);for(const s of MODE_INFO)y+=aBullet(s,y);
    y+=4;y+=aBullet('Өдөр бүр 3 даалгавар, дараалан орох тусам өсөх өдрийн бонус.',y);
  }
  for(let i=0;i<ABOUT_N;i++)rect(i===p?'#ffd23f':'#56657a',LW/2-16+i*10,LH-22,6,6);
  if(btn('aprev',LW-66,LH-30,26,22,'<',{c:'grey',s:1.5,key:'ArrowLeft',dis:p===0}))ABOUT.p--;
  if(btn('anext',LW-34,LH-30,26,22,'>',{c:'blue',s:1.5,key:'ArrowRight',dis:p===ABOUT_N-1}))ABOUT.p++;
  if(btn('back',8,LH-30,84,22,'< Буцах',{c:'grey',key:'Escape'}))setScreen('menu');
}
function drawPause(){dim(0.6);streetSign(LW/2,Math.round(80+TOP),[['Зогсоосон',2]]);const y=Math.round(130+TOP);
  if(btn('res',38,y,140,28,'Үргэлжлүүлэх',{s:1.5,key:'Escape'})){SCR='game';UI.keys.length=0}
  if(btn('rst',38,y+38,140,24,'Дахин эхлэх',{c:'blue',s:1.5}))startGame(W.mode);
  if(btn('menu',38,y+72,140,24,'Цэс',{c:'grey',s:1.5}))goMenu();
  if(iconBtn(LW/2-20,y+108,'snd',P.sound)){P.sound=P.sound?0:1;save()}
  if(iconBtn(LW/2+3,y+108,'mus',P.music)){P.music=P.music?0:1;save();if(P.music){MUS.want=true;MUS.start()}else MUS.stop()}
}
function medal(x,y,m){if(m<0){cdisc(x+14,y+16,12,'#0a0d12');cdisc(x+14,y+16,11,'#2a3646');text('?',x+14,y+11,{c:'#6b7a8c',a:'c',s:1.5});return}
  const C=[['#cd7f32','#f0b07a','#8a4f1a'],['#c0c7cf','#f2f5f7','#7d8791'],['#ffd23f','#fff1a6','#b98a10'],['#8fe9ff','#e6fdff','#3fa9c9']][m];
  rect('#0a0d12',x+5,y-3,8,12);rect('#0a0d12',x+15,y-3,8,12);rect('#c9302c',x+6,y-2,6,10);rect('#2f6fb8',x+16,y-2,6,10);
  cdisc(x+14,y+16,12,'#0a0d12');cdisc(x+14,y+16,11,C[2]);cdisc(x+14,y+16,10,C[0]);cdisc(x+13,y+15,7,C[1]);cdisc(x+14,y+16,6,C[0]);ctx.drawImage(S.icons.n95,x+6,y+11)}
const ZSHORT=['Гэр хороолол','Төв','100 айл','Зайсан'];
function drawOver(dt){const o=OVER;if(!o)return;o.t+=dt;dim(Math.min(0.55,o.t*2));
  const tl=o.mode==='time'?(o.cause==='win'?['Ажилдаа','амжлаа!']:['Ажлаасаа','хоцорлоо!']):o.cause==='o2'?['Хүчилтөрөгч','дууслаа!']:['Түгжирчихлээ','шүү дээ!'];
  const good=o.cause==='win',tc={s:2,c:good?'#a6f7b6':'#ffe066',g:good?'#3fcf6a':'#ff8a3c',o:'#1a0e05',d:1,a:'c'},ty=Math.round(lerp(-60,18+TOP*0.5,Math.min(1,o.t*3)));
  text(tl[0],LW/2,ty,tc);text(tl[1],LW/2,ty+20,tc);
  const py=Math.round(lerp(LH,62+TOP*0.6,Math.min(1,Math.max(0,o.t*3-0.3))));
  panel(10,py,196,118,'rgba(16,26,40,0.96)');medal(18,py+10,o.medal);
  if(o.isNew&&Math.floor(o.t*4)%2===0){rect('#0a0d12',13,py+44,68,13);rect('#e8432f',14,py+45,66,11);text('Шинэ дээд!',47,py+47,{c:'#ffffff',a:'c'})}
  text(o.mode==='time'?'Уулзвар':'Оноо',198,py+8,{c:'#9fb4cc',a:'r'});text(String(o.score),198,py+18,{s:3,c:'#ffffff',o:'#0a0d12',a:'r'});
  text((o.mode==='daily'?'Өнөөдрийн дээд ':'Дээд ')+o.best,198,py+44,{c:'#ffd23f',a:'r'});
  rect('rgba(255,255,255,0.1)',16,py+60,184,1);text(o.rank,LW/2,py+66,{c:'#ffe066',a:'c'});
  const c='#dfe8f2';text('O₂: +'+o.earned,18,py+82,{c});text('Ханиалга: '+o.cough,198,py+82,{c,a:'r'});
  text(o.mode==='time'?'Зорилго: '+TT_GOAL+' уулзвар':'Хүрсэн бүс: '+ZSHORT[o.zr]+(o.lap>0?' ('+(o.lap+1)+'-р тойрог)':''),LW/2,py+98,{c,a:'c'});
  const by=py+128;
  if(btn('again',38,by,140,28,'Дахин',{s:2,key:'Enter'}))startGame(o.mode);
  if(btn('share',12,by+36,94,22,'Хуваалцах',{c:'blue',s:1.5}))openShare();
  if(btn('menu',110,by+36,94,22,'Цэс',{c:'grey',s:1.5,key:'Escape'}))goMenu();
  if(btn('orank',12,by+64,192,22,o.grank>0?'Ранкинг · #'+o.grank:o.grank===0?'Ранкинг · ...':'Ранкинг',{c:'green',s:1.5}))openRank(o.mode,'over');
  para(o.tip,12,by+94,192,{c:'#dfe8f2',o:'#0a0d12'});
}
function drawPopup(){if(!POPUP)return;UI.block=false;dim(0.6);const y=Math.round(110+TOP*0.6);
  panel(20,y,176,118,'rgba(16,26,40,0.97)');streetSign(LW/2,y-12,[[POPUP.title,1.5]]);
  ctx.drawImage(S.icons.gold,LW/2-8,y+22);text(POPUP.big,LW/2,y+42,{s:2,c:'#ffe066',o:'#0a0d12',a:'c'});
  text(POPUP.sub,LW/2,y+62,{c:'#ffffff',a:'c'});text(POPUP.next,LW/2,y+74,{c:'#9fd0ff',a:'c'});
  if(btn('pok',58,y+88,100,22,'Авах',{s:1.5,key:'Enter'})){POPUP=null;AU.gold()}}
function dailyCheck(){const d=today();if(P.last===d)return;const diff=P.last?ddiff(P.last,d):99;P.streak=diff===1?P.streak+1:1;P.last=d;const bonus=10+5*Math.min(P.streak,7);P.coins+=bonus;save();
  POPUP={title:'Өдрийн бонус',big:'+'+bonus+' O₂',sub:P.streak+' өдөр дараалан тоглосон',next:'Маргааш: +'+(10+5*Math.min(P.streak+1,7))+' O₂'}}

// ===== share card =====
const shareEl=document.getElementById('share'),shareImg=document.getElementById('shareImg'),shareDl=document.getElementById('shareDl'),shareCopy=document.getElementById('shareCopy'),shareClose=document.getElementById('shareClose'),shareMsg=document.getElementById('shareMsg');
let DL=null,shareBlob=null,shareText='';
const STANDALONE=!(window.claude&&typeof window.claude.use==='function');
function canShareFile(b){try{return !!(b&&navigator.canShare&&navigator.share&&navigator.canShare({files:[new File([b],'tugjrel.png',{type:'image/png'})]}))}catch(e){return false}}
function shareCard(){const o=OVER,SC=5,Wd=216,Hd=270,gy=222,[c,x]=mk(Wd*SC,Hd*SC),sv=ctx,svSK=SK;ctx=x;SK=SC;x.setTransform(SC,0,0,SC,0,0);x.imageSmoothingEnabled=false;
  try{const z=Math.min(3,o.zr),sky=S.sky[z];x.drawImage(sky,0,0,LW,sky.height,0,0,Wd,gy);
    const L=S.bg[z];for(const cv of [L.far,L.mid,L.near])x.drawImage(cv,0,0,Wd,cv.height,0,gy-cv.height,Wd,cv.height);
    if(z<3){x.globalAlpha=ZHAZE[z][1];rect(ZHAZE[z][0],0,0,Wd,gy);x.globalAlpha=1}
    const g=z===3?S.sea:S.road[z];x.drawImage(g,0,0,Wd,Hd-gy,0,gy,Wd,Hd-gy);
    if(z<3){x.drawImage(S.bus,6,gy+29-S.bus.height);x.drawImage(S.prius[0],96,gy+29-S.prius[0].height);x.drawImage(S.prius[3],150,gy+29-S.prius[3].height);x.drawImage(S.taxi,30,gy+57-S.taxi.height);x.drawImage(S.suv[1],120,gy+57-S.suv[1].height)}
    rect('rgba(8,12,18,0.32)',0,0,Wd,Hd);
    streetSign(Wd/2,10,[['Түгжрэл шувуу',2]]);
    const md={endless:'Өглөөний оргил цаг',time:'Ажлаасаа хоцорлоо!',daily:'Өдрийн сорил · '+dots(o.day)}[o.mode];
    text(md,Wd/2,44,{c:'#ffe066',o:'#0a0d12',a:'c'});
    drawBirdAt(P.skin,0,58,122,-0.15,1,3);
    text(o.mode==='time'?'Уулзвар':'Оноо',156,70,{c:'#cfe3f5',o:'#0a0d12',a:'c'});text(String(o.score),156,84,{s:4,c:'#ffffff',g:'#ffe066',o:'#0a0d12',a:'c'});
    text(o.rank,Wd/2,166,{c:'#ffe066',o:'#0a0d12',a:'c'});text('Хүрсэн бүс: '+ZNAME[o.zr],Wd/2,178,{c:'#ffffff',o:'#0a0d12',a:'c'});
    text('Чи намайг гүйцэж чадах уу?',Wd/2,198,{c:'#ffd23f',o:'#0a0d12',d:1,a:'c'});
  }finally{ctx=sv;SK=svSK}
  return c}
function shareTextOf(o){return shareTextBase(o)+(STANDALONE&&/^https?:/.test(location.href)?' '+location.href.split('#')[0]:'')}
function shareTextBase(o){if(o.mode==='time')return 'ТҮГЖРЭЛ ШУВУУ: 60 секундэд '+o.score+' уулзвар гатлаад ажилдаа '+(o.cause==='win'?'амжлаа':'хоцорлоо')+'! Чи намайг гүйцэж чадах уу?';
  return 'ТҮГЖРЭЛ ШУВУУ: '+(o.mode==='daily'?'Өдрийн сорил ('+dots(o.day)+'), ':'')+o.score+' оноо авч "'+ZNAME[o.zr]+'" бүсэд хүрлээ! Цол: '+o.rank+'. Чи намайг гүйцэж чадах уу?'}
function openShare(){if(!OVER)return;let cv;try{cv=shareCard()}catch(e){toast('Зураг үүсгэж чадсангүй');return}
  shareImg.src=cv.toDataURL('image/png');shareBlob=null;try{cv.toBlob(b=>{shareBlob=b;if(STANDALONE)shareDl.textContent=canShareFile(b)?'Хуваалцах':'Зураг татах'},'image/png')}catch(e){}
  shareMsg.textContent='';shareDl.hidden=!(DL||STANDALONE);shareText=shareTextOf(OVER);shareEl.classList.add('on');setTimeout(()=>{try{shareClose.focus()}catch(e){}},60)}
shareClose.addEventListener('click',()=>{shareEl.classList.remove('on');try{cvs.focus()}catch(e){}});
shareCopy.addEventListener('click',()=>{const t=shareText,ok=()=>{shareMsg.textContent='Хууллаа! Найзууддаа илгээгээрэй.'},bad=()=>{shareMsg.textContent=t};try{navigator.clipboard.writeText(t).then(ok,bad)}catch(e){bad()}});
shareDl.addEventListener('click',async()=>{if(!DL&&STANDALONE){if(!shareBlob){shareMsg.textContent='Түр хүлээгээд дахин дарна уу.';return}const fn='tugjrel-shuvuu-'+OVER.score+'.png';
  if(canShareFile(shareBlob)){try{await navigator.share({files:[new File([shareBlob],fn,{type:'image/png'})],text:shareText,title:'Түгжрэл шувуу'})}catch(e){if(!e||e.name!=='AbortError')shareMsg.textContent='Хуваалцаж чадсангүй. Зургийг удаан дарж хадгална уу.'}return}
  try{const u=URL.createObjectURL(shareBlob),a=document.createElement('a');a.href=u;a.download=fn;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);shareMsg.textContent='Зураг татагдлаа!'}catch(e){shareMsg.textContent='Зургийг удаан дарж хадгална уу.'}return}
  if(!DL){shareDl.hidden=true;return}if(!shareBlob){shareMsg.textContent='Түр хүлээгээд дахин дарна уу.';return}
  try{const r=await DL.save({filename:'tugjrel-shuvuu-'+OVER.score+'.png',data:shareBlob});if(!r||r.status!=='delivered')shareMsg.textContent='Хадгаллаа!'}
  catch(e){const k=e&&e.code;if(k==='declined')shareMsg.textContent='Цуцаллаа.';else if(k==='rate_limited')shareMsg.textContent='Түр хүлээгээд дахин оролдоно уу.';else{shareMsg.textContent='Энд хадгалж чадсангүй. Зургийг удаан дарж хадгална уу.';if(k!=='bad_request')shareDl.hidden=true}}});
