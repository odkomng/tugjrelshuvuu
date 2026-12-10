// ===== drawing: world =====
function cdisc(cx,cy,r,col){for(let j=-r;j<=r;j++){const w=Math.round(Math.sqrt(Math.max(0,r*r-j*j)));rect(col,snap(cx-w),snap(cy+j),w*2+1,1)}}
function layer(cv,f){const off=((W.dist*f)%BW+BW)%BW,y=GROUND+TOP-cv.height,x0=snap(-off);ctx.drawImage(cv,x0,y);ctx.drawImage(cv,x0+BW,y)}
function bgZone(z,a){ctx.globalAlpha=a;ctx.drawImage(S.sky[z],0,0);const L=S.bg[z];layer(L.far,0.06);layer(L.mid,0.2);layer(L.near,0.45);ctx.globalAlpha=1}
function zw(z){const zv=W.zv;if(zv.t>=1)return zv.b===z?1:0;return(zv.a===z?1-zv.t:0)+(zv.b===z?zv.t:0)}
function drawBirdAt(skin,mask,x,y,rot,fr,sc){const cv=S.bird[skin][mask?1:0][fr];ctx.save();ctx.translate(snap(x),snap(y));if(rot)ctx.rotate(rot);if(sc&&sc!==1)ctx.scale(sc,sc);ctx.drawImage(cv,-11.5,-13);ctx.restore()}
function bubble(s,x,y,al,maxW,left){const ls=wrap(s,(maxW||206)-8,1);let w=0;for(const l of ls)w=Math.max(w,tw(l));w+=8;const h=ls.length*9+4,bx=snap(clamp(left?x-w+16:x-12,2,LW-w-2)),by=snap(y-h);ctx.globalAlpha=clamp(al,0,1);
  rect('#141414',bx,by,w,h);rect('#ffffff',bx+1,by+1,w-2,h-2);const tx=snap(clamp(x-2,bx+3,bx+w-8));rect('#141414',tx,by+h,4,2);rect('#ffffff',tx+1,by+h-1,2,2);rect('#141414',tx+1,by+h+2,2,1);
  ls.forEach((l,i)=>text(l,bx+4,by+3+i*9,{c:'#141414'}));ctx.globalAlpha=1}
function lampDot(cx,cy,col,on){if(on){ctx.globalAlpha=0.3;cdisc(cx,cy,7,col);ctx.globalAlpha=1}const rw=[2,1,0,0,0,0,1,2],x0=snap(cx-4),y=snap(cy-4);for(let j=0;j<8;j++)rect(col,x0+rw[j],y+j,8-rw[j]*2,1);if(on){rect('#ffffff',x0+2,y+1,2,1);rect('rgba(255,255,255,0.6)',x0+1,y+2,1,2)}}
function lamps(o,cx,y0){const bl=Math.sin(W.t*7+o.i)>0,red=!o.green&&bl,g=!!o.green;lampDot(cx,y0,red?'#ff3b30':'#4a1a18',red);lampDot(cx,y0+12,'#4a3d10',false);lampDot(cx,y0+24,g?'#34e35a':'#173d20',g)}
function sling(x0,y0,x1,y1){const n=Math.max(1,Math.round(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(let i=0;i<=n;i++){const t=i/n;rect('#2a2a2a',snap(x0+(x1-x0)*t),snap(y0+(y1-y0)*t),1,1)}}
function drawObs(o){
  const te=topEdge(o),be=botEdge(o),x=o.x,T=o.top,B=o.bot;
  if(te>-TOP-80){
    if(T.crane){rect('#1b1b1b',snap(x+12),-TOP-4,2,snap(te-26+TOP+4));const hx=snap(x+9),hy=snap(te-26);rect('#1b1b1b',hx,hy,8,6);rect('#f2c230',hx+1,hy+1,6,4);rect('#1b1b1b',hx+2,hy+1,1,4);rect('#1b1b1b',hx+5,hy+1,1,4);rect('#6b6b6b',hx+3,hy+6,2,2);sling(x+13,te-18,x-2,te-17);sling(x+14,te-18,x+28,te-17)}
    ctx.drawImage(T.cv,snap(x+T.ox),snap(te+T.oy));
    if(T.lamp!==undefined)lamps(o,x+11,te+T.lamp);
  }
  const sk=o.part;
  if(B.ga!==undefined){if(B.steam&&sk<0.9){const bot=GROUND-2;let k=0;for(let y=bot;y>be-2;y-=5,k++){const wob=Math.sin(W.t*6+y*0.2)*2,s=0.7+((k*7)%4)*0.12+Math.sin(W.t*9+k)*0.08;ctx.globalAlpha=0.8;ctx.drawImage(S.steam,snap(x+13+wob-7*s),snap(y-7*s),14*s,14*s)}ctx.globalAlpha=1;ctx.drawImage(S.steam,snap(x+5),snap(be-5),16,14)}
    ctx.drawImage(B.cv,snap(x+B.ox),snap(GROUND-B.ga+sk*30))}
  else ctx.drawImage(B.cv,snap(x+B.ox),snap(be+B.oy));
  if(B.lamp!==undefined)lamps(o,x+11,be+B.lamp);
}
function drawPick(p){if(p.taken)return;const y=p.y+Math.sin(W.t*3+p.ph)*2,x=p.x;
  if(p.k==='o2'||p.k==='gold'){const cv=p.k==='gold'?S.icons.gold:S.icons.o2;ctx.drawImage(cv,snap(x-8),snap(y-8));return}
  const ic=S.icons[p.k==='pol'?'police':p.k==='cof'?'aarts':p.k];const pul=Math.sin(W.t*6+p.ph);
  ctx.globalAlpha=0.55;cdisc(x,y,11,'#14202c');ctx.globalAlpha=1;ctx.strokeStyle=pul>0?'#ffffff':'#ffd23f';ctx.lineWidth=1;ctx.beginPath();ctx.arc(snap(x),snap(y),11.5+pul,0,TAU);ctx.stroke();
  ctx.drawImage(ic,snap(x-ic.width/2),snap(y-ic.height/2))}
function drawHaz(h){const a=h.hit?Math.max(0,1-(h.hitT||0)*2.5):Math.min(1,h.life);if(a<=0)return;ctx.globalAlpha=a*0.97;const r=h.r*(h.hit?1+(h.hitT||0)*2:1)+Math.sin(W.t*4+h.ph)*0.6;ctx.drawImage(S.smoke,snap(h.x-r),snap(h.y-r),r*2,r*2);ctx.globalAlpha=1}
function groundZ(z,a){ctx.globalAlpha=a;const cv=z===3?S.sea:S.road[z],off=((W.dist%BW)+BW)%BW;ctx.drawImage(cv,snap(-off),GROUND);ctx.drawImage(cv,snap(-off)+BW,GROUND);if(z===3){const o2=((W.dist*0.6%BW)+BW)%BW;ctx.globalAlpha=a*0.5;ctx.drawImage(S.sea,snap(-o2),GROUND+14);ctx.drawImage(S.sea,snap(-o2)+BW,GROUND+14)}ctx.globalAlpha=1}
function drawGround(){const zv=W.zv;if(zv.t>=1)groundZ(zv.b,1);else{groundZ(zv.a,1);groundZ(zv.b,zv.t)}}
function drawCars(){if(zw(3)>=1)return;ctx.globalAlpha=1-zw(3);
  for(let ln=0;ln<3;ln++)for(const c of W.cars)if(c.ln===ln)ctx.drawImage(c.cv,snap(c.x),snap(GROUND+LANEY[ln]-c.cv.height));
  ctx.globalAlpha=1;for(const c of W.cars)if(c.sayT>0)bubble(c.say,c.x+c.cv.width-8,GROUND+LANEY[c.ln]-c.cv.height-1,c.sayT*4,104)}
function drawBusLane(){if(W.pw.bus<1.5&&Math.floor(W.t*8)%2===0)return;const h=LANE_B-LANE_T;
  rect('rgba(34,36,42,0.45)',0,LANE_T,LW,h);rect('rgba(255,210,31,0.16)',0,LANE_T+2,LW,h-4);rect('#ffd21f',0,LANE_T,LW,2);rect('#ffd21f',0,LANE_B-2,LW,2);
  const off=((W.dist%96)+96)%96;for(let x=-off;x<LW;x+=96){text('АВТОБУС',x+8,LANE_C-3,{c:'#ffd21f'});rect('#ffd21f',snap(x+58),LANE_C-1,14,2);rect('#ffd21f',snap(x+70),LANE_C-3,2,6);rect('#ffd21f',snap(x+72),LANE_C-2,2,4)}
  const b=W.bird;if(inLane(b.y))for(let i=0;i<4;i++)rect('rgba(255,255,255,0.75)',snap(b.x-20-((W.t*300+i*37)%60)),snap(b.y-6+i*4),10,1)}
function drawPolice(){const pc=W.pol,f=Math.floor(W.t*7)%2,cv=S.police[f],x=snap(pc.x-16),y=snap(pc.y-12),wf=Math.floor(W.t*14)%2;
  rect('#ffffff',x+9,y+(wf?-1:1),10,2);rect('#ffffff',x+11,y+(wf?-3:3),6,2);rect('#c9d3dc',x+9,y+(wf?1:3),10,1);
  ctx.drawImage(cv,x,y);ctx.globalAlpha=0.3;cdisc(pc.x-4,pc.y-10,7,f?'#ff3b30':'#2f7bff');ctx.globalAlpha=1;
  for(let i=0;i<3;i++)rect('rgba(255,255,255,0.6)',snap(pc.x-36-((W.t*400+i*29)%50)),snap(pc.y-6+i*4),12,1)}
function drawPlayer(){const b=W.bird;if(b.inv>0&&W.state==='play'&&Math.floor(W.t*12)%2===0)return;
  const fr=W.state==='dying'?1:[0,1,2,1][b.fi];drawBirdAt(W.skin,W.pw.n95>0,b.x,b.y,b.rot,fr,1);
  if(W.pw.cof>0&&W.state==='play'){const k=Math.floor(W.t*10)%3;rect('rgba(255,255,255,0.75)',snap(b.x-2+k),snap(b.y-17-k),1,2);rect('rgba(255,255,255,0.75)',snap(b.x+2-k),snap(b.y-19+k),1,2)}
  if(W.sayB)bubble(W.sayB.s,b.x+6,b.y-17,(2.2-W.sayB.t)*4,80,1)}
function drawFx(){for(const p of W.fx){const a=clamp(p.life/p.max,0,1);
  if(p.k==='txt'){ctx.globalAlpha=Math.min(1,a*2);text(p.s,p.x,p.y,{c:p.c,o:'#141414',a:'c',s:p.sc});ctx.globalAlpha=1}
  else if(p.k==='puff'){ctx.globalAlpha=a;const r=Math.max(1,Math.round((p.r||2)*(1.6-a*0.6)));cdisc(p.x,p.y,r,p.c);ctx.globalAlpha=1}
  else if(p.k==='ring'){ctx.globalAlpha=a;ctx.strokeStyle=p.c;ctx.lineWidth=1;ctx.beginPath();ctx.arc(snap(p.x),snap(p.y),6+(1-a)*14,0,TAU);ctx.stroke();ctx.globalAlpha=1}
  else if(p.k==='feather'){ctx.save();ctx.translate(snap(p.x),snap(p.y));ctx.rotate(p.rot);rect(p.c,-2,-1,4,2);rect('#d8b088',-1,-1,2,1);ctx.restore()}
  else rect(p.c,snap(p.x),snap(p.y),1,1)}}
function drawFore(){const sa=[0.16,0.1,0.26,0];let a=0,ti=0,bw=0;for(let z=0;z<4;z++){const w=zw(z);a+=sa[z]*w;if(w>bw&&z<3){bw=w;ti=z}}
  if(a>0.01){ctx.globalAlpha=a;for(const s of W.smog){const cv=S.blob[ti][s.k];ctx.drawImage(cv,snap(s.x),snap(s.y-cv.height/2))}ctx.globalAlpha=1}
  for(const f of W.snow)rect('rgba(255,255,255,0.8)',snap(f.x),snap(f.y),f.s,f.s)}
function drawWorld(){
  const zv=W.zv,H=GROUND+TOP;ctx.save();
  if(W.shake>0)ctx.translate(snap(rnd(-4,4)*W.shake),snap(rnd(-4,4)*W.shake));
  if(zv.t>=1)bgZone(zv.b,1);else{bgZone(zv.a,1);bgZone(zv.b,zv.t)}
  if(W.tint>0.01){const t1=Math.min(1,W.tint),t2=clamp(W.tint-1,0,1);rect('rgba(255,110,60,'+(0.16*t1).toFixed(3)+')',0,0,LW,H);rect('rgba(70,30,90,'+(0.12*t1).toFixed(3)+')',0,0,LW,H);if(t2>0)rect('rgba(8,14,42,'+(0.48*t2).toFixed(3)+')',0,0,LW,H)}
  for(let z=0;z<3;z++){const w=zw(z);if(w>0){ctx.globalAlpha=ZHAZE[z][1]*w;rect(ZHAZE[z][0],0,0,LW,H);ctx.globalAlpha=1}}
  ctx.translate(0,TOP);
  for(const o of W.obs)drawObs(o);
  for(const h of W.haz)drawHaz(h);
  for(const p of W.picks)drawPick(p);
  if(W.pw.bus>0&&W.state==='play')drawBusLane();
  drawGround();
  drawCars();
  if(W.pw.pol>0||W.pol.leave>0)drawPolice();
  if(W.state!=='attract')drawPlayer();
  drawFx();drawFore();
  ctx.restore();
  const fa=zw(2);if(fa>0){ctx.globalAlpha=fa;ctx.drawImage(S.fog,0,0,LW,H);ctx.globalAlpha=1}
  if(W.state==='play'||W.state==='dying'){
    const fr=W.o2/W.o2max;if(fr<0.25){ctx.globalAlpha=clamp((0.25-fr)*3,0,0.75)*(0.7+0.3*Math.sin(W.t*6));ctx.drawImage(S.vig,0,0);ctx.globalAlpha=1}
    if(W.pw.pol>0&&W.state==='play'){const f=Math.floor(W.t*8)%2;rect(f?'rgba(255,59,48,0.35)':'rgba(47,123,255,0.35)',0,0,4,LH);rect(f?'rgba(47,123,255,0.35)':'rgba(255,59,48,0.35)',LW-4,0,4,LH)}
  }
  if(W.flash>0){ctx.globalAlpha=Math.min(0.7,W.flash);rect('#ffffff',0,0,LW,LH);ctx.globalAlpha=1}
}

// ===== HUD =====
const PAUSE_R={x:193,y:2,w:22,h:18};
function chip(x,y,w,h){rect('rgba(10,16,24,0.78)',x,y,w,h);rect('rgba(255,255,255,0.14)',x,y,w,1)}
function drawHUD(){
  rect('rgba(30,50,74,0.84)',0,0,LW,40);rect('#7aa0c4',0,0,LW,1);rect('#0d1824',0,40,LW,2);
  text('ОНОО: '+W.score,6,7,{s:2,c:'#ffe066',g:'#f2a516',o:'#2a1a05',d:1});
  const best=Math.max(W.score,W.mode==='daily'?(P.daily.date===W.day?P.daily.best:0):(P.best[W.mode]||0));
  ctx.drawImage(S.icons.trophy,118,4);text('ДЭЭД: '+best,132,5,{c:'#ffe9a8',o:'#0d1824'});
  if(btn('pause',196,4,17,14,'',{c:'grey',key:'Escape',noTxt:1}))setScreen('pause');
  rect('#e9eef5',201,7,2,6);rect('#e9eef5',206,7,2,6);
  ctx.drawImage(S.icons.tank,113,17);
  const bx=124,by=18,bw=88,bh=11,fr=W.o2/W.o2max,low=fr<0.3,bl=low&&Math.floor(W.t*6)%2===0,fw=Math.round(bw*fr);
  rect('#0b141d',bx-1,by-1,bw+2,bh+2);rect('#1c2b3a',bx,by,bw,bh);
  if(fw>0){rect(low?(bl?'#ff7a4a':'#e8541e'):'#4cc6ee',bx,by,fw,bh);rect(low?'#ffc0a0':'#b6f1ff',bx,by,fw,2);rect('rgba(0,0,0,0.22)',bx,by+bh-2,fw,2)}
  text('O₂: '+Math.round(fr*100)+'%',bx+bw/2,by+2,{c:'#ffffff',o:'#0b141d',a:'c'});
  text('АМЬДРАЛ',bx+bw/2,by+bh+3,{c:'#cfe3f5',a:'c'});
  let py=45;const DUR={n95:12,pol:W.skin==='police'?7:5,cof:8,bus:W.skin==='taxi'?10:7};
  for(const k of ['n95','pol','cof','bus'])if(W.pw[k]>0){const ic=S.icons[k==='pol'?'police':k==='cof'?'aarts':k];chip(3,py,20,21);ctx.drawImage(ic,snap(13-ic.width/2),snap(py+8-ic.height/2));rect('#0b141d',5,py+16,16,3);rect('#ffd23f',5,py+16,Math.round(16*W.pw[k]/DUR[k]),3);py+=24}
  const yb=LH-15;chip(LW-52,yb-3,49,16);ctx.drawImage(S.icons.o2,LW-52,yb-3);text(String(P.coins+W.coins),LW-35,yb+1,{c:'#ffffff'});
  if(W.mode==='time'){const s=Math.ceil(W.tt),red=s<=10;chip(LW/2-46,yb-6,92,19);text('00:'+p2(Math.max(0,s)),LW/2-40,yb-3,{s:2,c:red?'#ff6a4a':'#ffe066',o:'#141414'});text(W.score+'/'+TT_GOAL,LW/2+42,yb+1,{c:W.score>=TT_GOAL?'#6cf08a':'#ffffff',a:'r'})}
  else{const s=W.mode==='daily'?'Өдрийн сорил '+dots(W.day).slice(5):ZNAME[W.zone];const w=tw(s)+8;chip(4,yb-3,w,13);text(s,8,yb,{c:W.mode==='daily'?'#ffd23f':'#e9eef5'})}
  if(W.banner)drawBanner();
  if(W.state==='play'&&W.o2<=0&&Math.floor(W.t*4)%2===0)text('O₂ ДУУСЛАА! БӨМБӨЛӨГ ОЛ!',LW/2,74,{c:'#ff6a4a',o:'#141414',a:'c'});
  if(W.state==='ready')drawReady();
  if(W.state==='pen')drawPen();
}
function streetSign(cx,y,lines){let w=0,h=6;for(const l of lines){w=Math.max(w,tw(l[0])*l[1]);h+=7*l[1]+4}w=Math.round(w+18);h+=2;const x=Math.round(cx-w/2);
  rect('#0a0d12',x-1,y-1,w+2,h+2);rect('#1f5fae',x,y,w,h);rect('#ffffff',x+2,y+2,w-4,1);rect('#ffffff',x+2,y+h-3,w-4,1);rect('#ffffff',x+2,y+2,1,h-4);rect('#ffffff',x+w-3,y+2,1,h-4);rect('rgba(255,255,255,0.1)',x+3,y+3,w-6,2);
  let yy=y+6;for(const l of lines){text(l[0],cx,yy,{c:l[2]||'#ffffff',a:'c',s:l[1]});yy+=7*l[1]+4}return{x,y,w,h}}
function drawBanner(){const bn=W.banner,t=bn.t,inT=Math.min(1,t/0.35),out=t>2.7?Math.min(1,(t-2.7)/0.45):0,y=Math.round(lerp(-34,50,inT)-out*90);
  const l1=bn.lap>0&&bn.z===0?(bn.lap===1?'Оройн оргил цаг':'Шөнийн түгжрэл'):'Улаанбаатар';
  const sg=streetSign(LW/2,y,[[l1,1],[ZNAME[bn.z],1,bn.z===3?'#bff7c8':'#ffe066']]);rect('#2a2f36',sg.x+10,40,2,Math.max(0,y-40));rect('#2a2f36',sg.x+sg.w-12,40,2,Math.max(0,y-40))}
function drawReady(){const m=W.mode;
  const l=m==='time'?[['Ажлаасаа хоцорлоо!',1.5,'#ffe066'],['60 сек · '+TT_GOAL+' уулзвар гатал',1]]:m==='daily'?[['Өдрийн сорил',1.5,'#ffe066'],[dots(W.day)+' · бүх хүнд ижил зам',1]]:[['Өглөөний оргил цаг',1.5,'#ffe066'],['Гэр хорооллоос Зайсан хүртэл',1]];
  streetSign(LW/2,56,l);
  const b=W.bird,p=Math.floor(W.t*3)%2;ctx.drawImage(S.icons.hand,snap(b.x+12),snap(b.y+TOP+6+p*2),22,26);
  text('ДАРЖ НИС!',LW/2+14,216+TOP,{s:2,c:'#ffffff',o:'#141414',d:1,a:'c'});
  text('O₂ цуглуул · утаанаас зайл',LW/2+14,238+TOP,{c:'#ffe9a8',o:'#141414',a:'c'})}
function drawPen(){const o2=W.penKind==='o2';rect('rgba(10,12,18,0.6)',0,0,LW,LH);
  const y=120+TOP;rect('#0a0d12',19,y-1,178,74);rect(o2?'#2a3c58':'#5a1e1a',20,y,176,72);rect('rgba(255,255,255,0.12)',20,y,176,1);
  text(o2?'Амьсгаа давчдав!':'Осолд орлоо!',LW/2,y+10,{s:2,c:'#ffe066',o:'#141414',a:'c'});
  text(o2?'Эмч ирж байна...':'Даатгал хүлээж байна...',LW/2,y+32,{c:'#ffffff',a:'c'});
  text(String(Math.max(1,Math.ceil(W.pen))),LW/2,y+46,{s:2,c:'#ffffff',o:'#141414',a:'c'})}
