// ===== layout, assets, input, loop =====
function fogCv(){const [c,x]=mk(LW,1);for(let i=0;i<LW;i++){const t=clamp((i/LW-0.4)/0.6,0,1);x.fillStyle='rgba(162,140,98,'+(Math.pow(t,1.25)*0.82).toFixed(3)+')';x.fillRect(i,0,1,1)}return c}
function vigCv(){const [c,x]=mk(LW,LH),g=x.createRadialGradient(LW/2,LH/2,LH*0.22,LW/2,LH/2,LH*0.62);g.addColorStop(0,'rgba(120,0,0,0)');g.addColorStop(1,'rgba(110,0,0,0.85)');x.fillStyle=g;x.fillRect(0,0,LW,LH);return c}
function resize(){
  const vw=Math.max(1,window.innerWidth),vh=Math.max(1,window.innerHeight);
  LH=clamp(Math.round(LW*vh/vw),400,492);TOP=Math.floor((LH-400)*0.35);BOT=LH-400-TOP;
  cvs.width=LW*K;cvs.height=LH*K;const sc=Math.min(vw/LW,vh/LH);
  cvs.style.width=Math.floor(LW*sc)+'px';cvs.style.height=Math.floor(LH*sc)+'px';cvs.classList.toggle('full',LW*sc>=vw-2);
  ctx.imageSmoothingEnabled=false;S.sky=[0,1,2,3].map(skyCv);S.vig=vigCv();
}
function buildAssets(){
  S.bird={};for(const sk of SKINS)S.bird[sk.id]=[[0,1,2].map(f=>makeBird(sk,f,0)),[0,1,2].map(f=>makeBird(sk,f,1))];
  S.prius=['silver','white','dark','red','blue','silver','white','green'].map(c=>makeCar(CARD.prius,CARCOL[c]));
  S.suv=['white','black','dark','silver'].map(c=>makeCar(CARD.suv,CARCOL[c]));
  S.sedan=['red','blue','silver','green'].map(c=>makeCar(CARD.sedan,CARCOL[c]));
  S.taxi=makeCar(CARD.prius,CARCOL.yellow,taxiEx);S.police=[0,1].map(f=>makeCar(CARD.sedan,CARCOL.white,policeEx(f)));
  S.bus=makeBus();S.truck=makeTruck();S.icons=iconsBuild();
  S.bg=[0,1,2,3].map(makeZoneBG);S.road=[0,1,2].map(roadCv);S.sea=smogSeaCv();
  S.blob=['#3c3028','#7d858c','#8a7448'].map(c=>[16,24,34].map(r=>blobCv(r,c)));
  S.smoke=blobCv(10,'#2b2522');S.steam=blobCv(7,'#f4f4f4');S.fog=fogCv();
}
function toL(e){const r=cvs.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*LW,y:(e.clientY-r.top)/r.height*LH}}
function pressAt(p){if(SCR==='game'&&W&&(W.state==='ready'||W.state==='play')&&!inR(p,PAUSE_R.x,PAUSE_R.y,PAUSE_R.w,PAUSE_R.h))flap()}
cvs.addEventListener('pointerdown',e=>{e.preventDefault();AU.unlock();try{cvs.setPointerCapture(e.pointerId)}catch(_){}const p=toL(e);UI.down=p;UI.cur=p;pressAt(p)},{passive:false});
cvs.addEventListener('pointermove',e=>{if(UI.down)UI.cur=toL(e)});
cvs.addEventListener('pointerup',e=>{AU.unlock();const p=toL(e);if(UI.down)UI.clicks.push({d:UI.down,u:p});UI.down=null;UI.cur=null});
cvs.addEventListener('pointercancel',()=>{UI.down=null;UI.cur=null});
cvs.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('keydown',e=>{
  if(nameOpen()){if(e.key==='Escape'){e.preventDefault();nameSkip.click()}return}
  if(shareEl.classList.contains('on')){if(e.key==='Escape'){e.preventDefault();shareClose.click()}return}
  const k=e.key;if(e.repeat&&k!==' '&&k!=='ArrowUp')return;
  if((k===' '||k==='ArrowUp'||k==='w'||k==='W')&&SCR==='game'&&W&&(W.state==='ready'||W.state==='play')){e.preventDefault();AU.unlock();if(!e.repeat)flap();return}
  const map={Enter:'Enter',' ':'Enter',Escape:'Escape',p:'Escape',P:'Escape',ArrowLeft:'ArrowLeft',ArrowRight:'ArrowRight','1':'1','2':'2','3':'3'};
  if(map[k]){e.preventDefault();AU.unlock();UI.keys.push(map[k])}
});
document.addEventListener('touchmove',e=>{if(!shareEl.classList.contains('on')&&!nameOpen())e.preventDefault()},{passive:false});
document.addEventListener('gesturestart',e=>e.preventDefault());
function pauseIfPlaying(){if(SCR==='game'&&W&&W.state==='play')SCR='pause'}
document.addEventListener('visibilitychange',()=>{if(document.hidden){pauseIfPlaying();MUS.stop();try{AU.c&&AU.c.suspend()}catch(e){}}});
window.addEventListener('blur',pauseIfPlaying);
let last=0,T=0;
function render(dt){
  ctx.setTransform(K,0,0,K,0,0);ctx.imageSmoothingEnabled=false;ctx.globalAlpha=1;
  if(!W)return;UI.block=!!POPUP&&SCR==='menu';
  drawWorld();
  if(SCR==='menu')drawMenu();else if(SCR==='modes')drawModes();else if(SCR==='shop')drawShop();else if(SCR==='missions')drawMissions();else if(SCR==='about')drawAbout();else if(SCR==='rank')drawRank();
  else if(SCR==='game')drawHUD();else if(SCR==='pause'){UI.block=true;drawHUD();UI.block=false;drawPause()}else if(SCR==='over')drawOver(dt);
  if(SCR==='menu')drawPopup();drawToasts(dt);
}
function frame(ts){requestAnimationFrame(frame);const dt=Math.min(0.034,Math.max(0,(ts-(last||ts))/1000));last=ts;T+=dt;scrT+=dt;
  try{if(SCR!=='pause')update(dt);render(dt)}catch(err){console.error(err)}
  UI.clicks.length=0;UI.keys.length=0}
function start(data){
  P=mergeProfile((data&&data.profile)||loadLocal());ensurePid();rkInit();
  try{const h=window.claude&&window.claude.hot;if(h&&typeof h.snapshot==='function')h.snapshot(()=>({profile:P}))}catch(e){}
  resize();buildAssets();missionsCheck();dailyCheck();newWorld('menu');setScreen('menu');
  window.addEventListener('resize',resize);
  requestAnimationFrame(frame);
  if(window.__tj)window.__tj({get W(){return W},get P(){return P},get SCR(){return SCR},get RK(){return RK},get OVER(){return OVER},setScreen,startGame,flap,endRun,update,render,newWorld,checkZone,take,addPick});
  try{if(window.claude&&typeof window.claude.use==='function')window.claude.use('downloads').then(d=>{DL=d||null}).catch(()=>{})}catch(e){}
}
{const h=window.claude&&window.claude.hot;if(h&&typeof h.ready==='function')h.ready(start);else start((h&&h.data)||{})}
