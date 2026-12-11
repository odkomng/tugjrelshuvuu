// ===== ranking: local + global (signed score -> ntfy.sh -> GitHub Actions -> data/scores.json), see ranking/core.js =====
const TJR=window.TJRank||null;
const GLOBAL_OK=STANDALONE&&!!TJR&&TJR.supported();
const RANK_WEB='odkomng.github.io/tugjrelshuvuu';
const RANK_TABS=[['endless','Оргил цаг'],['time','60 сек'],['daily','Өнөөдөр']];
const RK={tab:'endless',from:'menu',st:null,at:0,loading:0,err:0,k:null,kp:null,lp:null,sending:0,mine:[]};
function ensurePid(){if(!P.pid||!/^p[a-z0-9]{6,20}$/.test(P.pid)){P.pid='p'+Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);save()}}
function defaultName(){return 'Шувуу-'+String(P.pid||'p000').slice(-3).toUpperCase()}
function myName(){return P.name||defaultName()}
function cleanName(s){return TJR?TJR.cleanName(s):String(s||'').replace(/[\u0000-\u001f\u007f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,16)}
function localList(m){if(m==='daily')return P.lb.day===today()?P.lb.daily:[];return P.lb[m]||[]}
function lbAdd(m,score,day){if(score<=0)return null;let arr;if(m==='daily'){if(P.lb.day!==day){P.lb.day=day;P.lb.daily=[]}arr=P.lb.daily}else arr=P.lb[m];
  const e={n:myName(),s:score,t:Date.now(),me:true};arr.push(e);arr.sort((a,b)=>b.s-a.s||a.t-b.t);if(arr.length>10)arr.length=10;save();return arr.includes(e)?e:null}

// player key (ECDSA, stays on this device); its hash is the public id
function rkKeys(){if(RK.k)return Promise.resolve(RK.k);
  if(!RK.kp)RK.kp=TJR.keys(P.rk).then(k=>{if(k.fresh){P.rk={x:k.x,y:k.y,d:k.d};save()}RK.k=k;return k}).catch(e=>{RK.kp=null;throw e});
  return RK.kp}
function rkTidy(){const td=today();P.rkq=(Array.isArray(P.rkq)?P.rkq:[]).filter(q=>q&&Date.now()-q.t<108e6);
  for(const o of [P.rkb,P.rkt2])for(const k in o)if(k.indexOf('daily:')===0&&k!=='daily:'+td)delete o[k]}
function rkQueue(pl){rkTidy();
  P.rkq=P.rkq.filter(q=>pl.a==='n'?q.a!=='n':!(q.a==='s'&&q.m===pl.m&&q.d===pl.d&&q.s<=pl.s));
  P.rkq.push(pl);if(P.rkq.length>8)P.rkq.splice(0,P.rkq.length-8);save()}
// send queued messages one by one; unsent ones stay for the next try
function rkFlush(){if(!GLOBAL_OK||RK.sending)return Promise.resolve(0);rkTidy();if(!P.rkq.length)return Promise.resolve(0);RK.sending=1;let sent=0;
  return rkKeys().then(k=>P.rkq.slice().reduce((p,pl)=>p.then(()=>TJR.sign(k,pl)).then(TJR.post).then(()=>{sent++;RK.mine.push(pl);P.rkq=P.rkq.filter(q=>q!==pl)}),Promise.resolve()))
    .catch(()=>{}).then(()=>{RK.sending=0;save();return sent})}
// own sent messages are applied locally too, so they show even if the inbox read failed
function rkMine(st){if(!RK.k)return;const now=Math.floor(Date.now()/1000);let ch=0;
  for(const pl of RK.mine){const r={a:pl.a,m:pl.m,s:pl.s,d:pl.d,n:cleanName(pl.n),t:pl.t,time:now};if(r.a==='s'&&!(r.s>0))continue;if(TJR.apply(st,RK.k.id,r))ch=1}
  if(ch)TJR.finish(st)}
function rkLoad(force){if(!GLOBAL_OK)return Promise.resolve(null);if(RK.lp)return RK.lp;
  if(!force&&RK.st&&Date.now()-RK.at<45000)return Promise.resolve(RK.st);
  RK.loading=1;RK.err=0;
  RK.lp=rkKeys().catch(()=>null).then(()=>TJR.load({extra:['data/scores.json'],me:RK.k?RK.k.id:''})).then(st=>{rkMine(st);RK.st=st;RK.at=Date.now();rkHeal(st);return st})
    .catch(()=>{RK.err=1;return RK.st}).then(st=>{RK.loading=0;RK.lp=null;return st});
  return RK.lp}
// all-time safety net: a best score (sent earlier, or only in this device's own top list) that GitHub has not saved yet is sent again.
// backups stay on ntfy.sh ~3.4 days, so a recent send (P.rkt2) is trusted for 2 days
function localBest(m){const L=m==='daily'?(P.lb.day===today()?P.lb.daily:[]):(P.lb[m]||[]);let b=0;for(const e of L)if(e&&e.s>b)b=e.s;return b}
function rkHeal(st){if(RK.healed||!st||!st.saved)return;RK.healed=1;rkTidy();const now=Date.now(),td=today();let q=0;
  for(const m of ['endless','time','daily']){const key=m==='daily'?'daily:'+td:m,sent=P.rkb[key]||0,v=Math.max(sent,localBest(m));
    if(!(v>0)||(m==='daily'?(st.saved.daily[td]||0):(st.saved[m]||0))>=v)continue;
    if(v<=sent&&now-(P.rkt2[key]||0)<1728e5)continue;
    if(P.rkq.some(x=>x.a==='s'&&x.m===m&&(x.d||'')===(m==='daily'?td:'')&&x.s>=v))continue;
    const pl={a:'s',m,s:v,n:myName(),t:now};if(m==='daily')pl.d=td;P.rkb[key]=v;P.rkt2[key]=now;rkQueue(pl);q++}
  if(q)rkFlush().then(n=>{if(n)rkLoad(true)})}
function rkList(st,m){return TJR.board(st,m,m==='daily'?today():'')}
function rankRun(o){o.lbE=lbAdd(o.mode,o.score,o.day);o.grank=-1;if(!GLOBAL_OK||o.score<=0)return;o.grank=0;
  rkTidy();const key=o.mode==='daily'?'daily:'+o.day:o.mode,nb=o.score>(P.rkb[key]||0);
  if(nb){P.rkb[key]=o.score;P.rkt2[key]=Date.now();const pl={a:'s',m:o.mode,s:o.score,n:myName(),z:o.zr,k:P.skin,t:Date.now()};if(o.mode==='daily')pl.d=o.day;rkQueue(pl)}
  (nb?rkFlush():Promise.resolve(0)).then(()=>rkLoad(nb)).then(st=>{
    const r=st&&RK.k?TJR.rankOf(TJR.board(st,o.mode,o.mode==='daily'?o.day:''),RK.k.id):0;o.grank=r||-1;
    if(nb&&r&&r<=3&&SCR==='over')toast('Ранкингд #'+r+' байр!')})}
function rkRename(){if(!GLOBAL_OK||!Object.keys(P.rkb).length)return;rkQueue({a:'n',n:P.name,t:Date.now()});rkFlush().then(n=>{if(n)rkLoad(true)})}
function rkInit(){if(!GLOBAL_OK)return;rkTidy();setTimeout(()=>{(P.rkq.length?rkFlush():Promise.resolve(0)).then(()=>rkLoad(false))},1500)}
// same-tab navigation: a popup opened from the game loop (not directly inside the tap handler) is blocked on phones
function openRankWeb(){try{save();location.href=new URL('ranking/',location.href).href}catch(e){}}
function openRank(tab,from){RK.tab=tab||RK.tab;RK.from=from||'menu';setScreen('rank');rkLoad(false)}

// name dialog (DOM, because typing needs a real input)
const nameDlg=document.getElementById('nameDlg'),nameForm=document.getElementById('nameForm'),nameInput=document.getElementById('nameInput'),nameSkip=document.getElementById('nameSkip'),nameErr=document.getElementById('nameErr');
let nameCb=null;
function nameOpen(){return nameDlg.classList.contains('on')}
function openName(cb){nameCb=cb||null;nameInput.value=P.name||'';nameErr.textContent='';nameDlg.classList.add('on');setTimeout(()=>{try{nameInput.focus();nameInput.select()}catch(e){}},60)}
function closeName(saved){nameDlg.classList.remove('on');const cb=nameCb;nameCb=null;try{cvs.focus()}catch(e){}if(cb)cb(saved)}
nameForm.addEventListener('submit',e=>{e.preventDefault();const n=cleanName(nameInput.value);if(n.length<2){nameErr.textContent='Дор хаяж 2 тэмдэгт бичнэ үү.';return}
  const ch=n!==P.name;P.name=n;save();if(OVER&&OVER.lbE)OVER.lbE.n=n;toast('Нэр хадгалагдлаа: '+n);if(ch)rkRename();closeName(true)});
nameSkip.addEventListener('click',()=>{if(!P.nskip){P.nskip=today();save()}closeName(false)});

function drawRank(){dim(0.62);streetSign(LW/2,Math.round(8+TOP*0.3),[['Ранкинг',2]]);
  let y=Math.round(42+TOP*0.4);
  RANK_TABS.forEach((t,i)=>{if(btn('rt'+t[0],8+i*68,y,64,20,t[1],{c:RK.tab===t[0]?'yellow':'grey',key:i===0?'1':i===1?'2':'3'}))RK.tab=t[0]});
  y+=28;const st=GLOBAL_OK?RK.st:null,ld=GLOBAL_OK&&RK.loading,myId=RK.k?RK.k.id:'';
  const all=st?rkList(st,RK.tab):null;
  const src=!GLOBAL_OK?'Энэ төхөөрөмжийн ранкинг':all?(RK.tab==='daily'?'Өнөөдөр · ':'Бүх цагийн шилдэг · ')+all.length+' хүн':ld?'Ачаалж байна...':RK.err?'Холбогдсонгүй. Энэ төхөөрөмжийнх:':'Бүх тоглогч';
  text(src,LW/2,y,{c:'#cfe3f5',o:'#0a0d12',a:'c'});y+=12;
  const list=all?all.slice(0,10).map(e=>({n:TJR.nameOf(st,e.id),s:e.s,me:e.id===myId})):(ld?[]:localList(RK.tab)),rowH=17;panel(8,y,200,10*rowH+8);
  if(!list.length)text(ld?'...':'Одоохондоо оноо алга',LW/2,y+80,{c:'#dfe8f2',a:'c'});
  list.forEach((e,i)=>{const ry=y+4+i*rowH;if(e.me)rect('rgba(255,210,63,0.22)',10,ry,196,rowH-1);
    text('#'+(i+1),14,ry+5,{c:['#ffd23f','#dfe6ee','#e0a060'][i]||'#9fb4cc'});text(e.n,40,ry+5,{c:e.me?'#ffe066':'#ffffff'});text(String(e.s),202,ry+5,{c:'#ffffff',a:'r'})});
  y+=10*rowH+14;
  const mr=all&&myId?TJR.rankOf(all,myId):0;
  if(mr>10)text('Таны байр: #'+mr+' · '+all[mr-1].s+' оноо',LW/2,y,{c:'#ffe066',o:'#0a0d12',a:'c'});
  else if(all&&!mr)text(RK.sending?'Оноог илгээж байна...':'Тоглоод ранкингд ороорой!',LW/2,y,{c:'#cfe3f5',o:'#0a0d12',a:'c'});
  y+=14;chip(8,y,120,20);text(myName(),13,y+7,{c:'#ffe066'});
  if(btn('rname',132,y,76,20,'Нэр солих',{c:'blue'}))openName();
  y+=28;
  if(GLOBAL_OK){if(btn('rweb',8,y,200,18,'Вэб хуудсаар харах',{c:'grey'}))openRankWeb()}
  else{text('Бүх тоглогчийн ранкинг:',LW/2,y,{c:'#9fb4cc',a:'c'});text(RANK_WEB,LW/2,y+10,{c:'#cfe3f5',a:'c'})}
  if(GLOBAL_OK&&btn('rref',LW-92,LH-30,84,22,'Шинэчлэх',{c:'blue'}))rkLoad(true);
  if(btn('back',8,LH-30,84,22,'< Буцах',{c:'grey',key:'Escape'}))setScreen(RK.from==='over'&&OVER?'over':'menu');
}
