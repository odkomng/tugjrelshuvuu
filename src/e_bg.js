// ===== backgrounds =====
const ZSKY=[
 ['#5b5651','#69625c','#786f68','#8a7f75','#9d9081','#b0a08b','#c2b096'],
 ['#7c90a4','#8a9daf','#98aab9','#a7b5c1','#b6c0c6','#c5cbca','#d3d3cb'],
 ['#625644','#6f624c','#7d6e55','#8b7a5e','#998767','#a79370','#b49f7a'],
 ['#2370d2','#2f80da','#3d92e3','#4fa4eb','#66b7f1','#82c9f6','#a2dafb'],
];
const ZHAZE=[['#5a4a3a',0.22],['#8e98a2',0.12],['#97804f',0.34],['#ffffff',0]];
const ZNAME=['Гэр хороолол','Энхтайвны өргөн чөлөө','100 айл · Нарантуул','Зайсан · Богд уул'];
function disc(x,cx,cy,r,col){for(let j=-r;j<=r;j++){const w=Math.round(Math.sqrt(Math.max(0,r*r-j*j)));R(x,col,cx-w,cy+j,w*2+1,1)}}
function wrapX(i){return((i%BW)+BW)%BW}
function ridgeY(base,amps,i){let y=base;for(const a of amps)y-=a[0]*Math.sin(i/BW*TAU*a[1]+a[2]);return Math.round(y)}
function ridge(x,H,base,amps,col,snow,snowY){for(let i=0;i<BW;i++){const y=ridgeY(base,amps,i);R(x,col,i,y,1,H-y);if(snow&&y<snowY)R(x,snow,i,y,1,Math.max(1,Math.round((snowY-y)*0.55)))}}
function skyCv(z){const h=GROUND+TOP,[c,x]=mk(LW,h),cols=ZSKY[z],n=cols.length,bh=h/n;
  for(let i=0;i<n;i++){const y0=Math.floor(i*bh);R(x,cols[i],0,y0,LW,Math.ceil(bh)+1);if(i>0)for(let k=0;k<LW;k+=2){R(x,cols[i-1],k+((y0>>0)%2),y0,1,1);R(x,cols[i-1],k+1-((y0>>0)%2),y0+2,1,1)}}
  const sun=[[160,62,10,'rgba(236,224,196,0.75)'],[172,48,10,'rgba(246,238,214,0.8)'],[150,74,12,'rgba(214,190,140,0.5)'],[168,44,13,'#fff6c8']][z];
  if(z===3){x.fillStyle='rgba(255,250,215,0.18)';for(let r=34;r>14;r-=7){disc(x,sun[0],sun[1]+TOP,r,'rgba(255,250,220,0.12)')}}
  disc(x,sun[0],sun[1]+TOP,sun[2],sun[3]);if(z===3)disc(x,sun[0]-3,sun[1]+TOP-3,4,'#ffffff');
  return c}
function gerAt(x,cx,by){R(x,'#7c7468',cx-9,by-6,18,6);R(x,'#ebe5d8',cx-8,by-6,16,5);R(x,'#c44a3a',cx-8,by-4,16,1);R(x,'#d9822b',cx-1,by-4,3,4);
  R(x,'#d8d1c0',cx-7,by-7,14,1);R(x,'#e2dbcb',cx-6,by-8,12,1);R(x,'#f6f8fa',cx-4,by-9,8,1);R(x,'#9e9583',cx-1,by-10,3,1);R(x,'#333333',cx+3,by-13,1,5)}
function houseAt(x,hx,by,w,h,wall,roof){R(x,wall,hx,by-h,w,h);R(x,shade(wall,-32),hx+w-2,by-h,2,h);R(x,'#2c3a4a',hx+3,by-h+3,4,4);R(x,'#ffd77a',hx+4,by-h+4,1,1);
  for(let k=0;k<6;k++)R(x,k<2?'#f2f6f9':roof,hx+5-k,by-h-6+k,w-10+2*k,1)}
function fenceRow(x,by,r){let px=0;while(px<BW){const w=24+((r()*40)|0),h=10+((r()*6)|0),col=rpick(r,['#8a6c48','#6e5a40','#4a6f96','#5c8a5a','#8a4a3a','#7d858c','#9b7d57']);
  R(x,col,px,by-h,w,h+2);for(let i=px+2;i<px+w;i+=3)R(x,shade(col,-22),i,by-h,1,h+2);R(x,shade(col,20),px,by-h,w,1);R(x,'#f3f7fa',px,by-h-1,w,1);R(x,'#2a2018',px,by-h,1,h+2);px+=w}}
function plume(x,cx,cy,r,dark){for(let k=0;k<7;k++)disc(x,cx+k*2+((k*k)%3),cy-k*6,2+Math.round(k*0.8),dark?'rgba(40,32,28,0.32)':'rgba(120,110,100,0.22)')}
function poleAt(x,px,by,h){R(x,'#4e3d29',px,by-h,3,h);R(x,'#6e5a40',px,by-h,1,h);R(x,'#3e3020',px-6,by-h+3,15,2);R(x,'#d0c9b6',px-5,by-h+1,1,2);R(x,'#d0c9b6',px+7,by-h+1,1,2)}
function wire(x,x0,x1,y0,sag){for(let i=x0;i<=x1;i++){const t=(i-x0)/(x1-x0);R(x,'#2a2622',wrapX(i),Math.round(y0+sag*Math.sin(Math.PI*t)),1,1)}}
function bareTree(x,tx,by,h,r){R(x,'#3f3228',tx,by-h,2,h);for(let k=0;k<4;k++){const y=by-h+4+k*((h-8)/4),d=k%2?1:-1,l=5+((r()*5)|0);for(let j=0;j<l;j++){R(x,'#3f3228',tx+d*j,Math.round(y-j*0.7),1,1);if(j%3===2)R(x,'#f4f8fb',tx+d*j,Math.round(y-j*0.7)-1,1,1)}}}
function soviet(x,bx,by,w,h,col,r){R(x,col,bx,by-h,w,h);R(x,shade(col,-30),bx+w-3,by-h,3,h);R(x,'#f4f8fa',bx,by-h-1,w,2);
  for(let yy=by-h+4;yy<by-4;yy+=5)for(let xx=bx+3;xx<bx+w-5;xx+=4)R(x,r()<0.18?'#ffd77a':shade(col,-58),xx,yy,2,3)}
function glassTower(x,bx,by,w,h,col){R(x,col,bx,by-h,w,h);for(let yy=by-h+2;yy<by;yy+=4)R(x,shade(col,-26),bx,yy,w,1);R(x,shade(col,40),bx+2,by-h,2,h);R(x,shade(col,-40),bx+w-2,by-h,2,h)}
function sailTower(x,bx,by,w,h){for(let i=0;i<w;i++){const t=i/(w-1),hh=Math.round(h*(0.42+0.58*Math.sqrt(Math.max(0,1-t*t))));const col=i<3?'#8fc3ea':(i>w-3?'#2c5a86':'#4a83b8');R(x,col,bx+i,by-hh,1,hh)}
  for(let yy=by-h;yy<by;yy+=4)for(let i=0;i<w;i++){const t=i/(w-1),hh=Math.round(h*(0.42+0.58*Math.sqrt(Math.max(0,1-t*t))));if(yy>by-hh)R(x,'rgba(30,60,95,0.5)',bx+i,yy,1,1)}
  R(x,'#e8f2fa',bx,by-h-1,3,1)}
function crownTower(x,bx,by,w,h){R(x,'#c3baa9',bx,by-h,w,h);for(let i=bx+2;i<bx+w-2;i+=3)R(x,'#7d8b99',i,by-h+6,1,h-6);R(x,shade('#c3baa9',-30),bx+w-2,by-h,2,h);
  R(x,'#c3baa9',bx+3,by-h-5,w-6,5);R(x,'#c3baa9',bx+6,by-h-9,w-12,4);R(x,'#9aa3ab',bx+w/2-1,by-h-16,2,7);R(x,'#f4f8fa',bx+3,by-h-6,w-6,1)}
function lamppost(x,px,by){R(x,'#3a4148',px,by-30,2,30);R(x,'#3a4148',px,by-30,7,2);R(x,'#ffe9a8',px+6,by-28,2,2)}
function towerCrane(x,cx,by,h,jl){for(let y=by-h;y<by;y+=1)R(x,(y%6<1)?'#a07d10':'#e0b52a',cx,y,1,1),R(x,(y%6<1)?'#a07d10':'#e0b52a',cx+4,y,1,1);
  for(let y=by-h;y<by;y+=6)for(let k=0;k<5;k++)R(x,'#c99a1e',cx+k,y+k,1,1);
  const jy=by-h;R(x,'#e0b52a',cx-30,jy,jl+34,2);for(let i=cx-30;i<cx+jl;i+=4)R(x,'#a07d10',i,jy+2,1,2);R(x,'#e0b52a',cx-30,jy+3,jl+34,1);
  R(x,'#7a7a74',cx-28,jy+4,8,6);R(x,'#3a5a7a',cx+5,jy+3,5,4);R(x,'#e0b52a',cx+1,jy-8,2,8);
  const hx=cx+Math.round(jl*0.7);R(x,'#222222',hx,jy+4,1,26);R(x,'#e0b52a',hx-2,jy+30,5,3)}
function frameBld(x,bx,by,w,h){R(x,'#8d8b85',bx,by-h,w,h);for(let yy=by-h+2;yy<by;yy+=8)R(x,'#3a3a3a',bx+2,yy,w-4,5);for(let xx=bx;xx<bx+w;xx+=8)R(x,'#9d9b94',xx,by-h,2,h);
  for(let yy=by-h;yy<by;yy+=4)R(x,'rgba(230,120,40,0.7)',bx+w,yy,6,1);R(x,'#c46a2a',bx+w+5,by-h,1,h)}
function container(x,bx,by,col){R(x,'#1e1e1e',bx,by-9,15,9);R(x,col,bx+1,by-8,13,7);for(let i=bx+2;i<bx+14;i+=2)R(x,shade(col,-24),i,by-8,1,7);R(x,shade(col,30),bx+1,by-8,13,1)}
function pineAt(x,tx,by,h,col){for(let j=0;j<h;j++){const w=Math.max(1,Math.round((j+1)/h*h*0.45));R(x,col,tx-(w>>1),by-h+j,w,1)}R(x,'#4a3020',tx,by-2,1,2)}
function cloudAt(x,cx,cy,w){for(let k=0;k<w;k+=6)disc(x,cx+k,cy-((k*7)%5),5+((k*3)%4),'#ffffff');R(x,'#e8f2fb',cx-4,cy+3,w+8,2)}

function makeZoneBG(z){
  const r=rng32(1000+z*77);
  const [far,fx]=mk(BW,190),[mid,mx]=mk(BW,170),[near,nx]=mk(BW,90);
  if(z===0){
    const fa0=[[16,2,0.4],[8,5,1.2],[3,11,2.1]],fb0=[[12,3,2.4],[6,7,0.3]];
    ridge(fx,190,66,fa0,'#7b736b','#dcd8d2',52);
    for(let i=0;i<170;i++){const px=(r()*BW)|0,py=ridgeY(66,fa0,px)+3+((r()*40)|0);R(fx,r()<.55?'#e4ded2':rpick(r,['#4f8a66','#3f78ae','#a8544a','#c9b48c']),px,py,2,1);if(r()<.12)R(fx,'#ffd77a',px,py+1,1,1)}
    ridge(fx,190,104,fb0,'#675f57','#cfcac3',96);
    for(let i=0;i<260;i++){const px=(r()*BW)|0,py=ridgeY(104,fb0,px)+3+((r()*80)|0);if(py>186)continue;R(fx,r()<.5?'#ece6da':rpick(r,['#3f7f5a','#2f6fa8','#a8443a','#c9b48c']),px,py,3,2);if(r()<.1)R(fx,'#ffd77a',px+1,py+1,1,1);if(r()<.16)plume(fx,px+1,py-4,2,1)}
    for(let i=0;i<18;i++){const px=(r()*BW)|0,by=160+((r()*5)|0);if(r()<.55){houseAt(mx,px,by,16+((r()*12)|0),12+((r()*6)|0),rpick(r,['#cdb68c','#b9c6d1','#dccb9f','#aab99f','#d2a58a']),rpick(r,['#3f7f5a','#2f6fa8','#a8443a','#5b6f80']));if(r()<.6){R(mx,'#3a3a3a',px+4,by-26,2,6);plume(mx,px+5,by-30,3,1)}}else{gerAt(mx,px,by);if(r()<.5)plume(mx,px+4,by-16,3,1)}}
    fenceRow(mx,170,r);R(mx,'#e9eef2',0,168,BW,2);
    for(let p=40;p<BW;p+=144){poleAt(nx,p,90,58)}for(let p=40;p<BW;p+=144){wire(nx,p+1,p+145,35,7);wire(nx,p-5,p+139,34,6)}
    for(let i=0;i<4;i++)bareTree(nx,(r()*BW)|0,90,24+((r()*12)|0),r);
    for(let i=0;i<BW;i+=18)disc(nx,i+((r()*8)|0),90,4+((r()*3)|0),'#e3e8ec');
  }else if(z===1){
    ridge(fx,190,78,[[22,2,1.1],[9,5,0.2],[4,9,1.7]],'#7d8ea0','#e6ecf1',62);
    ridge(fx,190,112,[[10,3,0.8],[5,7,2.2]],'#93a2b1',null,0);
    for(let i=0;i<10;i++){const h=40+((r()*50)|0);R(fx,'#a7b2bd',(r()*BW)|0,190-h-10,10+((r()*10)|0),h+10)}
    let bx=0;while(bx<BW-10){const k=r();if(k<.14){sailTower(mx,bx,170,30,156);bx+=34}else if(k<.26){crownTower(mx,bx,170,24,136);bx+=28}else if(k<.48){glassTower(mx,bx,170,20+((r()*10)|0),88+((r()*46)|0),rpick(r,['#5e7f9e','#6f8fa8','#4f6f8f']));bx+=26+((r()*6)|0)}else{const w=40+((r()*18)|0);soviet(mx,bx,170,w,48+((r()*34)|0),rpick(r,['#d6c4a2','#d3a99c','#e0cf9a','#b9b5ad','#c9b9d0']),r);bx+=w+2}}
    for(let i=12;i<BW;i+=54){bareTree(nx,i,90,26+((r()*8)|0),r);lamppost(nx,i+26,90)}
    R(nx,'#2a2f36',300,40,78,30);R(nx,'#f4f4ee',302,42,74,26);R(nx,'#2a6fd1',302,42,74,10);R(nx,'#2a2f36',316,70,2,20);R(nx,'#2a2f36',360,70,2,20);R(nx,'#ffffff',300,39,78,1);
    nx.drawImage(txtCv('ЗАЙСАН','#ffffff','',0,''),321,43);nx.drawImage(txtCv('УУЛЫН ЗАМ','#2a2f36','',0,''),313,55);
    for(let i=0;i<BW;i+=16)disc(nx,i+((r()*6)|0),91,3+((r()*3)|0),'#dfe5ea');
  }else if(z===2){
    for(let i=0;i<12;i++){const w=24+((r()*30)|0),h=50+((r()*80)|0),px=(r()*BW)|0;R(fx,'#8f7d5c',px,190-h-40,w,h+40);for(let yy=190-h-36;yy<186;yy+=6)R(fx,'#857353',px+2,yy,w-4,2)}
    ridge(fx,190,150,[[8,3,0.6],[4,8,2]],'#8e7c5d',null,0);
    let bx=0;while(bx<BW-20){const k=r();if(k<.4){const w=34+((r()*20)|0);frameBld(mx,bx,170,w,60+((r()*60)|0));bx+=w+12}else{for(let c=0;c<3;c++){const cx=bx+c*16;for(let row=0;row<1+((r()*2)|0);row++)container(mx,cx,170-row*9,rpick(r,['#a8433a','#3a6a9a','#4f7f4a','#c9a23a','#d9d9d0']))}bx+=52}}
    towerCrane(mx,60,170,128,90);towerCrane(mx,300,170,110,70);
    R(mx,'#2a2f36',220,128,2,42);R(mx,'#c9302c',212,120,22,10);mx.drawImage(txtCv('ЗАХ','#ffffff','',0,''),214,121);
    for(let i=0;i<7;i++){const s=rpick(r,S.prius);nx.save();nx.translate((r()*BW)|0,80);nx.rotate((r()-.5)*0.25);nx.drawImage(s,-16,-14);nx.restore()}
    for(let i=0;i<BW;i+=14)disc(nx,i+((r()*6)|0),90,3+((r()*4)|0),'#cfc6b4');
  }else{
    for(let i=0;i<5;i++)cloudAt(fx,(r()*BW)|0,30+((r()*30)|0),24+((r()*24)|0));
    ridge(fx,190,96,[[18,2,2.2],[8,5,0.9]],'#7aa6d6','#eef6ff',86);
    ridge(fx,190,128,[[26,1,0.3],[10,3,1.4],[5,9,0.6]],'#2f5f3c','#eef6ff',104);
    const fa=[[26,1,0.3],[10,3,1.4],[5,9,0.6]];for(let i=0;i<1100;i++){const px=(r()*BW)|0,top=ridgeY(128,fa,px)+3,py=top+((r()*(190-top))|0);if(py<190)R(fx,r()<.5?'#264f31':'#3d7349',px,py,1,1)}
    const ma=[[18,1,4.0],[6,4,1.1]];ridge(mx,170,130,ma,'#5f6e44',null,0);
    for(let i=0;i<70;i++){const px=(r()*BW)|0;if(Math.abs(px-120)<20)continue;pineAt(mx,px,ridgeY(130,ma,px)+6+((r()*24)|0),10+((r()*8)|0),r()<.5?'#2a5a34':'#336b3e')}
    const zx=120,zy=ridgeY(130,ma,zx);
    R(mx,'#f4f4f0',zx-14,zy-10,28,10);R(mx,'#c9302c',zx-14,zy-8,28,2);R(mx,'#2f6fb8',zx-14,zy-6,28,2);R(mx,'#e8b923',zx-14,zy-4,28,1);R(mx,'#d0d0c8',zx-15,zy-11,30,1);R(mx,'#ffffff',zx-1,zy-30,2,20);R(mx,'#e8b923',zx-1,zy-32,2,2);
    for(let k=0;k<14;k++)R(mx,'#d8d0bc',zx-3+(k%2),zy+k*3,6,1);
    sailTower(nx,40,96,22,40);glassTower(nx,110,96,16,26,'#5e7f9e');crownTower(nx,250,96,18,30);soviet(nx,330,96,34,18,'#d6c4a2',r);glassTower(nx,380,96,14,34,'#6f8fa8');
  }
  return{far,mid,near}
}
function roadCv(z){const r=rng32(500+z),H=150,[c,x]=mk(BW,H);
  const base=z===0?'#5d544b':'#41464c',sp=z===0?['#6b6158','#4e463e']:['#4a5057','#383d42'];
  R(x,base,0,0,BW,H);for(let i=0;i<1400;i++)R(x,rpick(r,sp),(r()*BW)|0,(r()*H)|0,1+((r()*2)|0),1);
  R(x,'#e3e8ec',0,0,BW,3);R(x,'#b0b9c1',0,3,BW,2);R(x,'#59616a',0,5,BW,1);
  for(let i=0;i<BW;i+=12)disc(x,i+((r()*6)|0),7,2+((r()*2)|0),z===0?'#cfcac2':'#9aa1a8');
  if(z===0){for(let k=0;k<3;k++){const y=18+k*28;for(let i=0;i<BW;i++)if(r()<.7)R(x,'#463f38',i,y+((i*7)%3===0?1:0),1,2)}for(let i=0;i<20;i++)R(x,'#dfe4e8',(r()*BW)|0,10+((r()*100)|0),6+((r()*10)|0),2)}
  else for(const y of [32,60,88])for(let i=0;i<BW;i+=24)R(x,'#d9d9cf',i,y,12,2);
  const np=z===2?14:6;for(let i=0;i<np;i++){const px=(r()*BW)|0,py=12+((r()*90)|0),w=6+((r()*6)|0);R(x,'#25282b',px,py,w,3);R(x,'#5a6066',px+1,py-1,w-2,1);R(x,'#1b1d1f',px+1,py+1,w-2,1)}
  for(let i=0;i<2;i++){const px=(r()*BW)|0,py=20+((r()*60)|0);disc(x,px,py,3,'#2f3337');R(x,'#5a6066',px-2,py-1,5,1)}
  return c}
function smogSeaCv(){const H=150,[c,x]=mk(BW,H);R(x,'#8b7f6c',0,8,BW,H);
  for(let i=0;i<BW;i+=7){const r=5+((i*13)%5);disc(x,i,10-((i*3)%4),r,'#a79a84');disc(x,i+2,8-((i*5)%3),r-2,'#c2b69f');R(x,'#d7cdb7',i-1,4-((i*5)%3),3,1)}
  for(let i=0;i<BW;i+=11)disc(x,i,32+((i*7)%9),6,'#978a75');for(let i=5;i<BW;i+=13)disc(x,i,60+((i*3)%11),7,'#7c715f');
  return c}
function blobCv(r,col){const [c,x]=mk(r*2,r*2);for(let y=0;y<r*2;y++)for(let i=0;i<r*2;i++){const d=Math.hypot(i+.5-r,y+.5-r)/r;if(d<1){x.globalAlpha=d<.45?1:d<.72?.62:.3;x.fillStyle=col;x.fillRect(i,y,1,1)}}return c}
