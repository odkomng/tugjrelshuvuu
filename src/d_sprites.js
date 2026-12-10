// ===== sprites =====
class Grid{
  constructor(w,h){this.w=w;this.h=h;this.a=new Array(w*h).fill(0)}
  set(x,y,c){x=Math.floor(x);y=Math.floor(y);if(x>=0&&y>=0&&x<this.w&&y<this.h)this.a[y*this.w+x]=c}
  get(x,y){return(x<0||y<0||x>=this.w||y>=this.h)?0:this.a[y*this.w+x]}
  rect(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.set(x+i,y+j,c)}
  ell(cx,cy,rx,ry,f){for(let y=Math.floor(cy-ry-1);y<=Math.ceil(cy+ry);y++)for(let x=Math.floor(cx-rx-1);x<=Math.ceil(cx+rx);x++){const dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry;if(dx*dx+dy*dy<=1){const c=typeof f==='function'?f(dx,dy,x,y):f;if(c)this.set(x,y,c)}}}
  pts(l,c){for(let i=0;i<l.length;i+=2)this.set(l[i],l[i+1],c)}
  outline(c){const b=this.a.slice(),w=this.w,h=this.h;for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(b[y*w+x])continue;if((x>0&&b[y*w+x-1])||(x<w-1&&b[y*w+x+1])||(y>0&&b[(y-1)*w+x])||(y<h-1&&b[(y+1)*w+x]))this.a[y*w+x]=c}}
  canvas(){const [cv,x]=mk(this.w,this.h);for(let y=0;y<this.h;y++)for(let i=0;i<this.w;i++){const c=this.a[y*this.w+i];if(c){x.fillStyle=c;x.fillRect(i,y,1,1)}}return cv}
}
function fromMap(rows,pal,out){const h=rows.length,w=rows[0].length,o=out?1:0,g=new Grid(w+o*2,h+o*2);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=pal[rows[y][x]];if(c)g.set(x+o,y+o,c)}if(out)g.outline(out);return g.canvas()}
function flipV(cv){const [c,x]=mk(cv.width,cv.height);x.translate(0,cv.height);x.scale(1,-1);x.drawImage(cv,0,0);return c}

const SKINS=[
 {id:'basic',name:'Энгийн түгжрэл шувуу',price:0,acc:'ushanka',soot:1,
  desc:'Утаанд жаахан харласан, нүд нь улайсан бор шувуу. Чихэвчтэй малгай нь дулаахан.',perk:'Энгийн чадвартай',
  pal:{body:'#8b5a2f',light:'#a8743f',shade:'#683f1d',belly:'#d8b088',wing:'#57361a',wingL:'#7a5230',out:'#1e120a',eye:'#f6cfc4',beak:'#e5992a',beakD:'#b06a12',hat:'#4d321e',fur:'#a2805f'}},
 {id:'taxi',name:'Таксины жолооч шувуу',price:40,acc:'taxi',
  desc:'Шар малгайтай. Нисэхдээ дохиогоо дарж, "Хаашаа явах уу?" гэж асууна.',perk:'Автобусны эгнээ 10 сек',
  pal:{body:'#96663a',light:'#b07e4c',shade:'#704a26',belly:'#ebcb9e',wing:'#62411f',wingL:'#86603a',out:'#1e120a',eye:'#ffffff',beak:'#e5992a',beakD:'#b06a12'}},
 {id:'police',name:'Замын цагдаа шувуу',price:100,acc:'police',
  desc:'Шүгэлтэй, гэрэл ойлгогч хантаазтай. Саад мөргөхөд шүгэл үлээнэ.',perk:'Цагдаагийн эскорт 7 сек',
  pal:{body:'#7f6851',light:'#977e64',shade:'#5e4a38',belly:'#dbc6a6',wing:'#4f3e2f',wingL:'#6c5744',out:'#1a120b',eye:'#ffffff',beak:'#e5992a',beakD:'#b06a12'}},
 {id:'prius',name:'Prius 20 шувуу',price:180,acc:'prius',
  desc:'Батерейтай, нисэхдээ бараг чимээгүй. Утаа бага гаргадаг эко шувуу.',perk:'O₂ 40% бага зарцуулна',
  pal:{body:'#a3adb5',light:'#c3cbd1',shade:'#7c878f',belly:'#e8edf0',wing:'#6f7a83',wingL:'#8d98a1',out:'#1a1f24',eye:'#ffffff',beak:'#e5992a',beakD:'#b06a12'}},
 {id:'rich',name:'Зайсангийн баян шувуу',price:350,acc:'rich',
  desc:'Алтан гинжтэй, нарны шилтэй, хүчилтөрөгчийн баллон үүрсэн.',perk:'O₂ нөөц 2 дахин их',
  pal:{body:'#b27a33',light:'#d09a4e',shade:'#87591f',belly:'#f2d49a',wing:'#7a4e1b',wingL:'#9d6c2e',out:'#24160a',eye:'#ffffff',beak:'#e5992a',beakD:'#b06a12'}},
];
const skinOf=id=>SKINS.find(s=>s.id===id)||SKINS[0];

function makeBird(sk,fr,mask){
  const g=new Grid(24,22),p=sk.pal,a=sk.acc;
  if(a==='rich'){g.rect(0,4,4,9,'#3f7fb8');g.rect(1,5,1,7,'#a6d6ff');g.rect(1,3,2,1,'#c9cfd4');g.set(1,2,'#eef1f3');g.rect(0,12,4,1,'#2c5d8a')}
  if(a==='prius'){g.rect(1,6,4,6,'#3f9c4a');g.rect(2,5,2,1,'#d0d4d8');g.pts([3,7,2,8,3,8,2,9,3,10],'#ffe14a')}
  g.rect(1,12,4,2,p.shade);g.set(2,11,p.shade);g.set(1,14,p.shade);g.set(2,14,p.shade);
  g.ell(11.5,13,7.3,6.3,(dx,dy)=>dy>0.12&&dx>-0.38?p.belly:(dx<-0.42&&dy>0.12?p.shade:(dy<-0.6&&dx<0.35?p.light:p.body)));
  if(sk.soot)g.pts([6,11,8,16,12,17,5,14,9,9,15,16,7,13],'#3b2c21');
  if(a==='police')for(let x=4;x<=19;x++){if(g.get(x,15))g.set(x,15,'#eef0f2');if(g.get(x,16))g.set(x,16,'#c8ee3a');if(g.get(x,17))g.set(x,17,'#c8ee3a')}
  const wf=[[9.2,9.8,3.8],[9.4,13.4,2.6],[9.2,16.2,3.2]][fr];
  g.ell(wf[0],wf[1],4.9,wf[2],(dx,dy)=>dy<-0.3?p.wingL:p.wing);
  if(a==='ushanka'){g.ell(11.5,5.2,5.6,3.3,p.hat);g.rect(6,6,12,2,p.fur);g.pts([7,5,16,5,10,3,11,3,12,3,9,4],p.fur);g.rect(9,8,3,4,p.hat);g.rect(9,8,3,1,p.fur);g.set(10,12,p.hat)}
  if(a==='taxi'){g.ell(11.5,5.6,5.2,2.9,'#f5c32c');g.rect(10,3,3,1,'#ffe07a');for(let x=6;x<=17;x++)g.set(x,7,(x%2)?'#121212':'#ffffff');g.rect(15,7,7,2,'#d6a018');g.rect(17,8,5,1,'#a67a0e')}
  if(a==='police'){g.rect(6,2,12,2,'#1f3a78');g.rect(7,4,10,2,'#1f3a78');g.rect(8,2,6,1,'#3f5fa8');g.rect(7,6,10,2,'#111418');g.rect(13,3,2,2,'#ffd54a');g.rect(15,7,6,2,'#0d0f12')}
  if(a==='prius')g.pts([13,5,14,4,15,4,16,3],'#6cc644'),g.pts([14,5,12,6],'#3f8a26');
  g.rect(13,8,4,4,p.eye);g.set(13,8,p.light||p.body);g.rect(15,9,2,2,'#140d0a');g.set(15,9,'#140d0a');
  if(sk.soot){g.rect(13,12,3,1,'#c8382d');g.set(14,9,'#ffffff')}
  g.rect(18,12,2,2,p.beak);g.set(20,12,p.beak);g.set(20,13,p.beakD);g.rect(18,14,2,1,p.beakD);
  if(a==='police'){g.rect(20,13,2,1,'#d8dde1');g.set(21,14,'#8f989f')}
  if(a==='rich'){g.rect(13,8,4,4,'#0d0d10');g.set(12,9,'#0d0d10');g.set(11,9,'#0d0d10');g.set(14,9,'#7d8ea3');g.set(13,11,p.body);g.set(16,11,p.body);g.pts([12,15,13,16,14,16,15,16,16,16,17,15],'#ffd84a');g.rect(14,17,2,2,'#e8b923');g.set(14,17,'#fff1a0')}
  if(mask){g.rect(16,11,5,5,'#f4f5f3');g.rect(16,15,5,1,'#c9cdd1');g.pts([21,12,21,13],'#f4f5f3');g.set(21,14,'#c9cdd1');for(let x=11;x<16;x++)g.set(x,12,'#aeb3b8');g.set(19,13,'#7a838b')}
  g.outline(p.out);
  return g.canvas();
}

// --- vehicles ---
const CARD={
 prius:{L:30,roofY:1,beltY:6,botY:10,c0:3,c1:7,c2:15,c3:25,wheels:[7,23],wr:2.6},
 suv:{L:34,roofY:0,beltY:6,botY:11,c0:3,c1:4,c2:22,c3:28,wheels:[8,27],wr:3},
 sedan:{L:31,roofY:1,beltY:6,botY:10,c0:5,c1:9,c2:19,c3:24,wheels:[7,24],wr:2.6},
};
const CARCOL={silver:['#c5ccd2','#8d969e','#e6eaed'],white:['#eceff1','#aeb6bd','#ffffff'],dark:['#4a5058','#2e3237','#6c737c'],red:['#ad353d','#74222a','#d0646a'],blue:['#6f8aa3','#4b6176','#9bb3c8'],yellow:['#f2c230','#c19514','#ffe07a'],green:['#5e8f5a','#3e6a3b','#86b882'],black:['#2a2d33','#18191d','#4a4f57']};
function makeCar(d,col,ex){
  const oy=3,L=d.L,H=d.botY+Math.ceil(d.wr)+oy+2,g=new Grid(L+2,H),ox=1;
  for(let y=d.roofY;y<d.beltY;y++){const t=(y-d.roofY)/(d.beltY-d.roofY),xl=Math.round(lerp(d.c1,d.c0,t)),xr=Math.round(lerp(d.c2,d.c3,t)),pil=Math.round(lerp((d.c1+d.c2)/2,(d.c0+d.c3)/2,t));
    for(let x=xl;x<=xr;x++){let c=col[0];if(y>d.roofY&&x>xl&&x<xr)c=Math.abs(x-pil)<1?col[1]:(y===d.roofY+1?'#9cbad3':'#33465a');g.set(x+ox,y+oy,c)}}
  for(let y=d.beltY;y<=d.botY;y++)for(let x=0;x<L;x++){if((y===d.beltY||y===d.botY)&&(x===0||x===L-1))continue;g.set(x+ox,y+oy,y===d.beltY?col[2]:(y>=d.botY-1?col[1]:col[0]))}
  const dl=Math.round((d.c0+d.c3)/2);for(let y=d.beltY+1;y<d.botY-1;y++)g.set(dl+ox,y+oy,col[1]);
  g.set(L-1+ox,d.beltY+1+oy,'#fff4b8');g.set(ox,d.beltY+1+oy,'#d8382c');
  for(const wx of d.wheels)g.ell(wx+ox+.5,d.botY+oy+.5,d.wr,d.wr,(dx,dy)=>dx*dx+dy*dy<0.3?'#a9b1b8':'#1a1a1a');
  if(ex)ex(g,ox,oy,d);
  g.outline('#121417');return g.canvas();
}
const taxiEx=(g,ox,oy,d)=>{const sx=ox+d.c1+1,sy=oy+d.roofY-2;for(let i=0;i<6;i++){g.set(sx+i,sy,(i%2)?'#111111':'#ffe07a');g.set(sx+i,sy+1,(i%2)?'#ffe07a':'#111111')}};
const policeEx=f=>(g,ox,oy,d)=>{for(let x=1;x<d.L-1;x++)for(const yy of [d.beltY+2,d.beltY+3])if(g.get(x+ox,oy+yy))g.set(x+ox,oy+yy,'#2457b8');const lx=ox+d.c1+1,ly=oy+d.roofY-2;g.rect(lx,ly,4,2,f?'#ff9a90':'#a8231b');g.rect(lx+4,ly,4,2,f?'#17357a':'#8fc0ff')};
function makeBus(){const L=58,g=new Grid(L+2,24),b='#2a6fd1';
  g.rect(1,1,L,17,b);g.rect(1,1,L,1,'#6aa2ec');g.rect(1,16,L,2,'#1b4f9e');
  for(let x=4;x<L-14;x+=7){g.rect(x,3,6,5,'#2b3d50');g.rect(x,3,6,1,'#a7cbe6')}
  g.rect(L-9,3,8,9,'#2b3d50');g.rect(L-9,3,8,1,'#a7cbe6');g.rect(L-17,3,5,13,'#1f4d86');g.rect(L-16,4,1,11,'#7fb0e6');
  g.set(L,13,'#fff4b8');g.set(1,12,'#d8382c');
  for(const wx of [11,L-13])g.ell(wx+.5,18.5,3.2,3.2,(dx,dy)=>dx*dx+dy*dy<.3?'#b0b7bd':'#161616');
  g.outline('#0f1318');const cv=g.canvas();cv.getContext('2d').drawImage(txtCv('ХОТ','#ffffff','',0,''),17,9);return cv}
function makeTruck(){const g=new Grid(36,20);
  g.rect(1,10,22,4,'#5d6670');g.rect(1,10,22,1,'#8a949e');
  for(let i=0;i<3;i++){g.rect(2+i*7,5,6,5,'#dcdfd9');g.rect(2+i*7,7,6,1,'#3d6fb0')}
  g.rect(5,2,6,3,'#dcdfd9');g.rect(12,2,6,3,'#dcdfd9');g.rect(5,3,6,1,'#3d6fb0');
  g.rect(23,4,11,10,'#3e78c4');g.rect(24,5,6,4,'#2b3d50');g.rect(24,5,6,1,'#a7cbe6');g.rect(23,4,11,1,'#7fb0e6');g.set(33,11,'#fff4b8');
  g.rect(1,14,33,2,'#2a2d33');
  for(const wx of [7,28])g.ell(wx+.5,16.5,2.8,2.8,(dx,dy)=>dx*dx+dy*dy<.3?'#a9b1b8':'#1a1a1a');
  g.outline('#121417');return g.canvas()}

// --- icons ---
function makeBubble(gold){
  const g=new Grid(15,15),rim=gold?'#f0b400':'#46bdf0',fill=gold?'rgba(255,214,80,0.62)':'rgba(150,228,255,0.5)',txt=gold?'#6b4300':'#0f4f7a';
  g.ell(7.5,7.5,7,7,(dx,dy)=>dx*dx+dy*dy>0.7?rim:fill);
  g.pts([4,3,5,2,6,2,3,4,3,5],'#ffffff');
  g.pts([4,6,5,6,3,7,6,7,3,8,6,8,4,9,5,9],txt);
  g.pts([8,8,9,8,10,9,9,10,8,11,9,11,10,11],txt);
  g.outline(gold?'#5a3a00':'#0d3550');return g.canvas();
}
const ICON_MAPS={
 n95:[["s............s",".s...wwww...s.","..swwwwwwwws..","..wwwwwwwwww..","..wwwwwvwwww..","..wwwwwwwwww..","..gwwwwwwwwg..","...ggwwwwgg...",".....gggg....."],{s:'#9aa0a6',w:'#f4f5f3',g:'#c9cdd1',v:'#7a838b'},'#2b3036'],
 police:[["....hh....","...rhhb...","..rrrbbb..","..rrrbbb..","..rrrbbb..",".kkkkkkkk.","kggggggggk","kkkkkkkkkk"],{h:'#ffffff',r:'#ff3b30',b:'#2f7bff',k:'#1b1e22',g:'#5b636b'},'#0e1013'],
 aarts:[["....s...s.....",".....s...s....","....s...s.....","kkkkkkkkkkkkkk","kcccccccccccck","kwwwwwwwwwwwwk",".kbwbwbwbwbwk.","..kwwwwwwwwk..","...kbbbbbbk...","....kkkkkk...."],{s:'#e8e8e8',k:'#2a2622',c:'#f1e2b4',w:'#fbfbf8',b:'#2f6fb8'},null],
 bus:[["kkkkkkkkkkkk","kyyyyyyyyyyk","kyykkkkkkyyk","kyykwwwwkyyk","kyykwwwwkyyk","kyykkkkkkyyk","kyykykkykyyk","kyykkkkkkyyk","kyyykyykyyyk","kyyyyyyyyyyk","kkkkkkkkkkkk"],{k:'#151515',y:'#ffd21f',w:'#9fd3ff'},null],
 trophy:[["yyyyyyyyy","y.yyyyy.y",".yyyyyyy.","..yyyyy..","...yyy...","....y....","..yyyyy..","..ddddd.."],{y:'#ffd23f',d:'#b07d10'},'#3a2600'],
 tank:[["..ss...",".svvs..","..vv...",".bbbbb.","bhbbbbb","bhbbbbb","bhbbbbb","bhbbbbb","bhbbbbb",".bbbbb."],{s:'#8b949c',v:'#c9cfd4',b:'#3d8fd1',h:'#9ed3ff'},'#0d2233'],
 hand:[["...kk......","..kwwk.....","..kwwk.....","..kwwkkk...","..kwwkwwkk.","kkkwwkwwkwk","kwkwwwwwkwk","kwwwwwwwwwk",".kwwwwwwwwk",".kwwwwwwwk.","..kwwwwwwk.","...kwwwwk..","...kkkkkk.."],{k:'#1b1b1b',w:'#ffffff'},null],
 lock:[["..kkk..",".k...k.",".k...k.","kkkkkkk","kyyyyyk","kyykyyk","kyykyyk","kyyyyyk","kkkkkkk"],{k:'#1b1b1b',y:'#ffd23f'},null],
 cone:[["....oo....","....oo....","...owwo...","...oooo...","..oooooo..","..owwwwo..",".oooooooo.",".oooooooo.","kkkkkkkkkk"],{o:'#f26a1b',w:'#ffffff',k:'#2b2b2b'},null],
 clock:[["...kkkkk...","..kwwwwwk..",".kwwwkwwwk.","kwwwwkwwwwk","kwwwwkwwwwk","kwwwwkkkwwk","kwwwwwwwwwk","kwwwwwwwwwk",".kwwwwwwwk.","..kwwwwwk..","...kkkkk..."],{k:'#1b1b1b',w:'#ffe9a8'},null],
 cal:[[".k..k..k..","rrrrrrrrrr","rrrrrrrrrr","wwwwwwwwww","wwwwkkwwww","wwwkwkwwww","wwwwwkwwww","wwwwwkwwww","wwwwkkkwww","wwwwwwwwww"],{k:'#1b1b1b',r:'#e8432f',w:'#f4f4f0'},'#1b1b1b'],
 light:[[".kkkk.","krrrrk","krRRrk","kkkkkk","kyyyyk","kyYYyk","kkkkkk","kggggk","kgGGgk","kkkkkk","..kk..","..kk.."],{k:'#1b1e22',r:'#c0352b',R:'#ff5a4a',y:'#5a4a12',Y:'#8a7420',g:'#1d4a24',G:'#2f6b38'},null],
};
function iconsBuild(){const I={};for(const k in ICON_MAPS){const m=ICON_MAPS[k];I[k]=fromMap(m[0],m[1],m[2])}I.o2=makeBubble(0);I.gold=makeBubble(1);return I}

// --- obstacle parts ---
function poleV(x,px,py,w,h){if(h<=0)return;R(x,'#5f676e',px,py,w,h);R(x,'#9ba4ab',px+1,py,1,h);R(x,'#40474d',px+w-1,py,1,h)}
function tlHousing(x,px,py){R(x,'#101214',px,py,22,40);R(x,'#363c42',px+1,py+1,20,38);R(x,'#272c31',px+3,py+2,16,36);
  for(let i=0;i<3;i++){const ly=py+4+i*12;R(x,'#0a0b0d',px+6,ly+1,10,10);R(x,'#0a0b0d',px+5,ly+3,12,6);R(x,'#17191c',px+4,ly-1,14,2)}
  R(x,'#eef4f9',px-1,py-2,24,3);R(x,'#ffffff',px+2,py-3,7,1);R(x,'#ffffff',px+13,py-3,6,1)}
function T_tl(h,r){const [c,x]=mk(24,h+4);poleV(x,9,0,6,h-40);for(let y=h-62;y>0;y-=34)R(x,'#495056',8,y,8,2);tlHousing(x,1,h-40);
  x.fillStyle='#c2e9ff';for(let i=2;i<22;i+=2+((r()*3)|0))x.fillRect(i,h,1,1+((r()*3)|0));
  return{t:'tl',cv:c,ox:-1,oy:-h,rects:[{x:0,w:22,a:0,b:40},{x:8,w:6,a:40,b:1e4}],lamp:-31}}
function B_tl(h,r){const [c,x]=mk(24,h+3);tlHousing(x,1,3);poleV(x,9,43,6,h-43);R(x,'#3a4045',5,h-12,14,4);
  return{t:'tl',cv:c,ox:-1,oy:-3,rects:[{x:0,w:22,a:0,b:40},{x:8,w:6,a:40,b:1e4}],lamp:9}}
function fenceCv(h,r,metal){const W=26;const [c,x]=mk(W,h);
  if(metal){const base=rpick(r,['#7b848b','#5c7d8e','#8b6b4b','#6b7e59','#8d5a4a']);R(x,base,0,0,W,h);
    for(let i=0;i<W;i+=3){R(x,shade(base,-22),i,0,1,h);R(x,shade(base,18),i+1,0,1,h)}
    for(let k=0;k<5;k++)R(x,'#8d4e28',(r()*W)|0,(r()*h)|0,1,3+((r()*9)|0));
    R(x,'#2e3438',0,h-3,W,3);R(x,'#2e3438',0,0,1,h);R(x,'#2e3438',W-1,0,1,h);for(let y=h-30;y>0;y-=46)R(x,'#3c4348',0,y,W,2);
  }else{const cols=['#8a6c48','#7a5e3d','#9b7d57','#6d5435','#86684a'];let px=0;
    while(px<W){const pw=Math.min(W-px,4+((r()*2)|0)),col=rpick(r,cols),ex=(r()*3)|0;R(x,col,px,0,pw,h-ex);R(x,shade(col,16),px,0,1,h-ex);R(x,'#3a2b1a',px+pw-1,0,1,h-ex);R(x,shade(col,-24),px+1,h-ex-1,Math.max(1,pw-2),1);px+=pw}
    for(let y=h-12;y>0;y-=44){R(x,'#5a4630',0,y,W,3);R(x,'#7a6244',0,y,W,1);for(let i=2;i<W;i+=5)R(x,'#2a2a2a',i,y+1,1,1)}}
  return c}
function T_fence(h,r,metal){return{t:metal?'mfence':'fence',cv:fenceCv(h,r,metal),ox:0,oy:-h,rects:[{x:0,w:26,a:0,b:1e4}]}}
function B_fence(h,r,metal){const cv=flipV(fenceCv(h,r,metal));const x=cv.getContext('2d');R(x,'#f3f7fa',0,0,26,2);return{t:metal?'mfence':'fence',cv,ox:0,oy:0,rects:[{x:0,w:26,a:0,b:1e4}]}}
function B_chim(h,r){const W=40;const [c,x]=mk(W,h);const g0=h-10;
  const wall=rpick(r,['#cdb68c','#b9c6d1','#dccb9f','#aab99f','#d2a58a']),roof=rpick(r,['#3f7f5a','#2f6fa8','#a8443a','#5b6f80','#7a5a9a']);
  R(x,wall,3,g0-16,34,26);R(x,shade(wall,-30),35,g0-16,2,26);
  R(x,'#2c3a4a',8,g0-12,7,6);R(x,'#ffd77a',9,g0-11,2,2);R(x,'#e9edf0',8,g0-6,7,1);R(x,'#5b3a22',26,g0-12,5,12);R(x,'#c9a25a',29,g0-7,1,1);
  for(let k=0;k<10;k++){const w=Math.round(8+k*3.2);R(x,k<3?'#f2f6f9':roof,Math.round(20-w/2),g0-26+k,w,1)}
  R(x,shade(roof,-30),1,g0-17,38,1);
  const ch=g0-22;R(x,'#9a4a35',14,3,10,ch-3);
  for(let y=5;y<ch;y+=3){R(x,'#6e3224',14,y,10,1);for(let i=((y/3|0)%2?15:17);i<24;i+=4)R(x,'#6e3224',i,y-2,1,2)}
  R(x,'#7a3a2a',22,3,2,ch-3);R(x,'#5b6268',12,0,14,3);R(x,'#8b939a',12,0,14,1);R(x,'#1e1e1e',13,3,12,1);R(x,'#2a2422',15,4,8,2);
  return{t:'chim',cv:c,ox:-8,oy:0,rects:[{x:4,w:14,a:0,b:3},{x:6,w:10,a:3,b:1e4},{x:-5,w:34,g:16},{x:2,w:20,g:24}],smoke:{x:11,y:-1}}}
function sack(x,sx,sy){R(x,'#1f2326',sx,sy,15,9);R(x,'#dcdfd8',sx+1,sy+1,13,7);R(x,'#c4c8c1',sx+1,sy+6,13,1);R(x,'#3d6fb0',sx+1,sy+3,13,1);R(x,'#ffffff',sx+2,sy+1,4,1)}
function B_coal(h,r){const W=30;const [c,x]=mk(W,h);
  for(let row=0,y=5;y<h;row++,y+=9)for(let sx=(row%2?-7:0);sx<W;sx+=15)sack(x,sx,y);
  for(let i=0;i<12;i++){const cx=(r()*25)|0,cy=(r()*3)|0,s=2+((r()*3)|0);R(x,'#121212',cx,cy+1,s+1,s);R(x,'#3c3c3c',cx,cy+1,1,1)}
  return{t:'coal',cv:c,ox:0,oy:0,rects:[{x:0,w:W,a:1,b:1e4}]}}
function person(x,px,by,col){R(x,col,px,by-9,3,6);R(x,'#e0b48a',px,by-12,3,3);R(x,'#3a2a20',px,by-13,3,1);R(x,'#22252a',px,by-3,1,3);R(x,'#22252a',px+2,by-3,1,3)}
function B_bus(h,r){const W=40;const [c,x]=mk(W,h);const g0=h-10;
  R(x,'#1d2a38',1,g0-26,38,4);R(x,'#2f6fb8',1,g0-25,38,2);R(x,'#f4f8fb',1,g0-27,38,1);
  R(x,'rgba(170,215,240,0.5)',3,g0-22,34,20);R(x,'#6c7680',2,g0-22,1,32);R(x,'#6c7680',37,g0-22,1,32);R(x,'#6c7680',20,g0-22,1,32);
  R(x,'#f0c13a',27,g0-20,8,13);R(x,'#c9302c',28,g0-17,6,4);R(x,'#ffffff',28,g0-12,6,1);
  R(x,'#7a5236',5,g0-8,13,2);R(x,'#4a3222',6,g0-6,1,4);R(x,'#4a3222',16,g0-6,1,4);
  person(x,8,g0-1,'#3b3f6b');person(x,13,g0-1,'#7a2f3a');
  poleV(x,18,15,4,g0-26-15);
  R(x,'#ffffff',11,0,18,15);R(x,'#1f5fae',12,1,16,13);R(x,'#ffffff',14,3,12,7);R(x,'#1f5fae',15,4,10,2);R(x,'#1f5fae',14,7,12,1);R(x,'#ffffff',15,10,2,2);R(x,'#ffffff',23,10,2,2);
  return{t:'bus',cv:c,ox:-7,oy:0,rects:[{x:4,w:18,a:0,b:15},{x:11,w:4,a:15,b:1e4},{x:-6,w:38,g:28}]}}
function B_prius(h,r,tilt){const W=40;const [c,x]=mk(W,h+4);const n=Math.ceil(h/12)+1;
  for(let k=n-1;k>=0;k--){const s=rpick(r,S.prius),fl=r()<.5,dx=((r()*5)|0)-2,an=tilt?(r()-.5)*.26:0;x.save();x.translate(Math.round(W/2+dx),Math.round(k*12+s.height/2-1));if(an)x.rotate(an);if(fl)x.scale(-1,1);x.drawImage(s,-Math.round(s.width/2),-Math.round(s.height/2));x.restore()}
  return{t:'prius',cv:c,ox:-7,oy:-3,rects:[{x:-1,w:28,a:1,b:1e4}]}}
function coneAt(x,cx,cy){R(x,'#2b2b2b',cx-5,cy+9,11,2);R(x,'#f26a1b',cx-1,cy,2,2);R(x,'#f26a1b',cx-2,cy+2,4,2);R(x,'#ffffff',cx-2,cy+3,4,1);R(x,'#f26a1b',cx-3,cy+4,6,2);R(x,'#f26a1b',cx-4,cy+6,8,3);R(x,'#ffffff',cx-4,cy+6,8,1)}
function B_barrier(h,r){const W=30;const [c,x]=mk(W,h);coneAt(x,8,0);coneAt(x,21,1);
  for(let y=11,j=0;y<h;y+=8,j++){R(x,'#2a2a2a',0,y,W,8);for(let yy=1;yy<7;yy++)for(let xx=1;xx<W-1;xx++){x.fillStyle=((xx+yy+j*3)%8<4)?'#d9342b':'#f2f2ec';x.fillRect(xx,y+yy,1,1)}}
  return{t:'barrier',cv:c,ox:0,oy:0,rects:[{x:3,w:24,a:2,b:11},{x:0,w:W,a:11,b:1e4}]}}
function B_steam(h,r){const [c,x]=mk(36,18);
  R(x,'#1b1b1b',5,13,22,5);R(x,'#4a4f55',4,12,24,1);R(x,'#7a8086',7,11,18,1);
  R(x,'#3a3a3a',31,6,1,12);R(x,'#d9342b',27,0,9,8);R(x,'#ffffff',28,1,7,6);R(x,'#d9342b',31,2,1,3);R(x,'#d9342b',31,6,1,1);
  return{t:'steam',cv:c,ox:-4,ga:13,rects:[{x:5,w:16,a:6,b:1e4}],steam:1}}
function B_pine(h,r){const W=30;const [c,x]=mk(W,h);R(x,'#5a3b22',13,0,4,h);
  for(let k=0,y=0;y<h;k++,y+=10){const w=Math.min(28,10+k*5),th=13;for(let j=0;j<th;j++){const ww=Math.max(2,Math.round(w*(j+1)/th)),lx=Math.round(15-ww/2);R(x,'#2f6b3a',lx,y+j,ww,1);R(x,'#22522c',lx+Math.ceil(ww*0.6),y+j,Math.floor(ww*0.4),1);if(j<3)R(x,'#eef6ff',lx,y+j,Math.ceil(ww/2),1)}}
  return{t:'pine',cv:c,ox:-2,oy:0,rects:[{x:3,w:20,a:3,b:1e4}]}}
function B_rock(h,r){const W=30;const [c,x]=mk(W,h);const ph=r()*6;
  for(let y=0;y<h;y++){const n=Math.round(1.5+1.5*Math.sin(y*0.15+ph));R(x,'#6e6872',1+n,y,W-2-n*2,1);R(x,'#878190',1+n,y,3,1);R(x,'#55505a',W-4-n,y,3,1)}
  for(let k=0;k<6;k++)R(x,'#4a4550',4+((r()*20)|0),4+((r()*Math.max(1,h-8))|0),1,3+((r()*4)|0));
  R(x,'#f3f8fd',2,0,26,3);R(x,'#ffffff',4,0,10,1);
  return{t:'rock',cv:c,ox:0,oy:0,rects:[{x:1,w:28,a:0,b:1e4}]}}
function T_cliff(h,r){const W=32;const [c,x]=mk(W,h+6);
  for(let i=0;i<W;i++){const b=h-Math.round(2+2*Math.abs(Math.sin(i*0.55+1.3)));R(x,i<4?'#878190':(i>W-5?'#55505a':'#6e6872'),i,0,1,b)}
  for(let k=0;k<7;k++)R(x,'#4a4550',3+((r()*26)|0),(r()*Math.max(1,h-8))|0,1,4+((r()*5)|0));
  x.fillStyle='#c2e9ff';for(let i=2;i<W-2;i+=2+((r()*3)|0))x.fillRect(i,h-2,1,3+((r()*4)|0));
  return{t:'cliff',cv:c,ox:-3,oy:-h,rects:[{x:-2,w:30,a:3,b:1e4}]}}
function T_crane(h,r){const kind=(r()*3)|0;const [c,x]=mk(34,18);
  if(kind===0){for(let i=0;i<4;i++){const y=1+i*4;R(x,'#1e1410',0,y,34,4);R(x,'#c2482c',1,y,32,3);R(x,'#e7714f',1,y,32,1);R(x,'#7c2a18',1,y+2,32,1)}R(x,'#2a2a2a',6,0,2,18);R(x,'#2a2a2a',26,0,2,18)}
  else if(kind===1){R(x,'#1e1f20',0,0,34,18);R(x,'#a4a49c',1,1,32,16);R(x,'#c4c4bb',1,1,32,1);R(x,'#3a3d40',5,5,8,8);R(x,'#3a3d40',21,5,8,8);R(x,'#7d7d76',1,16,32,1)}
  else{R(x,'#13263b',0,0,34,18);R(x,'#2f6aa8',1,1,32,16);for(let i=3;i<32;i+=3)R(x,'#24578c',i,2,1,14);R(x,'#4f8fd0',1,1,32,1);R(x,'#ffffff',4,6,8,1);R(x,'#ffffff',4,8,5,1)}
  return{t:'crane',cv:c,ox:-4,oy:-18,rects:[{x:-4,w:34,a:0,b:18},{x:9,w:8,a:18,b:26},{x:12,w:2,a:26,b:1e4}],crane:1}}
