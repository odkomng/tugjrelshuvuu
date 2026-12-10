// ===== ranking (local + optional Google Sheet) and player name =====
const RANK_URL=(()=>{const u=String(window.RANK_URL_CONFIG||'').trim();return /^https:\/\/[^\s"'<>]+$/.test(u)?u:''})();
const GLOBAL_OK=STANDALONE&&!!RANK_URL;
const RANK_TABS=[['endless','Оргил цаг'],['time','60 сек'],['daily','Өнөөдөр']];
const RK={tab:'endless',from:'menu',data:{},loading:{},err:{},at:{}};
function ensurePid(){if(!P.pid||!/^p[a-z0-9]{6,20}$/.test(P.pid)){P.pid='p'+Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);save()}}
function defaultName(){return 'Шувуу-'+String(P.pid||'p000').slice(-3).toUpperCase()}
function myName(){return P.name||defaultName()}
function cleanName(s){return String(s||'').replace(/[\u0000-\u001f\u007f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,16)}
function rkKey(m){return m==='daily'?'daily:'+today():m}
function localList(m){if(m==='daily')return P.lb.day===today()?P.lb.daily:[];return P.lb[m]||[]}
function lbAdd(m,score,day){if(score<=0)return null;let arr;if(m==='daily'){if(P.lb.day!==day){P.lb.day=day;P.lb.daily=[]}arr=P.lb.daily}else arr=P.lb[m];
  const e={n:myName(),s:score,t:Date.now(),me:true};arr.push(e);arr.sort((a,b)=>b.s-a.s||a.t-b.t);if(arr.length>10)arr.length=10;save();return arr.includes(e)?e:null}
function fetchJSON(url,opt,ms){const ac=typeof AbortController!=='undefined'?new AbortController():null,t=setTimeout(()=>{if(ac)ac.abort()},ms||10000);
  return fetch(url,Object.assign({},opt,ac?{signal:ac.signal}:{})).then(r=>{if(!r.ok)throw new Error('http '+r.status);return r.json()}).finally(()=>clearTimeout(t))}
function cleanTop(j){const top=(Array.isArray(j.top)?j.top:[]).slice(0,10).map(e=>({n:cleanName(e&&e.n)||'?',s:Math.max(0,Math.floor(Number(e&&e.s)||0)),me:!!(e&&e.me)}));
  const me=j.me&&Number(j.me.rank)>0?{rank:Math.floor(Number(j.me.rank)),s:Math.max(0,Math.floor(Number(j.me.s)||0))}:null;return{top,me,total:Math.max(0,Math.floor(Number(j.total)||0))}}
function rkLoad(m,force){if(!GLOBAL_OK)return;const k=rkKey(m);if(RK.loading[k])return;if(!force&&RK.at[k]&&Date.now()-RK.at[k]<30000)return;RK.loading[k]=1;RK.err[k]=0;
  const q='?mode='+encodeURIComponent(m)+'&day='+encodeURIComponent(m==='daily'?today():'')+'&pid='+encodeURIComponent(P.pid);
  fetchJSON(RANK_URL+q,{method:'GET'}).then(j=>{if(j&&j.ok){RK.data[k]=cleanTop(j);RK.at[k]=Date.now()}else RK.err[k]=1}).catch(()=>{RK.err[k]=1}).finally(()=>{RK.loading[k]=0})}
function rkSubmit(o){if(!GLOBAL_OK||o.score<=0)return;const k=rkKey(o.mode);RK.loading[k]=1;o.grank=0;
  const body={pid:P.pid,name:myName(),mode:o.mode,score:o.score,day:o.mode==='daily'?o.day:'',zone:o.zr,skin:P.skin};
  fetchJSON(RANK_URL,{method:'POST',body:JSON.stringify(body)},12000).then(j=>{if(j&&j.ok){const d=cleanTop(j);RK.data[k]=d;RK.at[k]=Date.now();o.grank=d.me?d.me.rank:-1;if(d.me&&d.me.rank<=3)toast('Ранкингд #'+d.me.rank+' байр!')}else o.grank=-1})
    .catch(()=>{o.grank=-1;RK.err[k]=1}).finally(()=>{RK.loading[k]=0})}
function rkRename(){if(!GLOBAL_OK||!P.name)return;fetchJSON(RANK_URL,{method:'POST',body:JSON.stringify({action:'rename',pid:P.pid,name:P.name})},10000).then(()=>{RK.at={}}).catch(()=>{})}
function rankRun(o){o.lbE=lbAdd(o.mode,o.score,o.day);o.grank=GLOBAL_OK&&o.score>0?0:-1;rkSubmit(o)}
function openRank(tab,from){RK.tab=tab||RK.tab;RK.from=from||'menu';setScreen('rank');rkLoad(RK.tab)}

// name dialog (DOM, because typing needs a real input)
const nameDlg=document.getElementById('nameDlg'),nameForm=document.getElementById('nameForm'),nameInput=document.getElementById('nameInput'),nameSkip=document.getElementById('nameSkip'),nameErr=document.getElementById('nameErr');
let nameCb=null;
function nameOpen(){return nameDlg.classList.contains('on')}
function openName(cb){nameCb=cb||null;nameInput.value=P.name||'';nameErr.textContent='';nameDlg.classList.add('on');setTimeout(()=>{try{nameInput.focus();nameInput.select()}catch(e){}},60)}
function closeName(saved){nameDlg.classList.remove('on');const cb=nameCb;nameCb=null;try{cvs.focus()}catch(e){}if(cb)cb(saved)}
nameForm.addEventListener('submit',e=>{e.preventDefault();const n=cleanName(nameInput.value);if(n.length<2){nameErr.textContent='Дор хаяж 2 тэмдэгт бичнэ үү.';return}
  P.name=n;save();if(OVER&&OVER.lbE)OVER.lbE.n=n;toast('Нэр хадгалагдлаа: '+n);rkRename();closeName(true)});
nameSkip.addEventListener('click',()=>{if(!P.nskip){P.nskip=today();save()}closeName(false)});

function drawRank(){dim(0.62);streetSign(LW/2,Math.round(8+TOP*0.3),[['Ранкинг',2]]);
  let y=Math.round(42+TOP*0.4);
  RANK_TABS.forEach((t,i)=>{if(btn('rt'+t[0],8+i*68,y,64,20,t[1],{c:RK.tab===t[0]?'yellow':'grey',key:i===0?'1':i===1?'2':'3'})){RK.tab=t[0];rkLoad(t[0])}});
  y+=28;const k=rkKey(RK.tab),g=GLOBAL_OK?RK.data[k]:null,ld=GLOBAL_OK&&RK.loading[k];
  const src=!GLOBAL_OK?'Энэ төхөөрөмжийн ранкинг':g?'Бүх тоглогч'+(g.total?' · '+g.total+' хүн':''):ld?'Ачаалж байна...':RK.err[k]?'Холбогдсонгүй. Энэ төхөөрөмжийнх:':'Бүх тоглогч';
  text(src,LW/2,y,{c:'#cfe3f5',o:'#0a0d12',a:'c'});y+=12;
  const list=g?g.top:(ld?[]:localList(RK.tab)),rowH=17;panel(8,y,200,10*rowH+8);
  if(!list.length)text(ld?'...':'Одоохондоо оноо алга',LW/2,y+80,{c:'#dfe8f2',a:'c'});
  list.forEach((e,i)=>{const ry=y+4+i*rowH;if(e.me)rect('rgba(255,210,63,0.22)',10,ry,196,rowH-1);
    text('#'+(i+1),14,ry+5,{c:['#ffd23f','#dfe6ee','#e0a060'][i]||'#9fb4cc'});text(e.n,40,ry+5,{c:e.me?'#ffe066':'#ffffff'});text(String(e.s),202,ry+5,{c:'#ffffff',a:'r'})});
  y+=10*rowH+14;
  if(g&&g.me&&!g.top.some(e=>e.me))text('Таны байр: #'+g.me.rank+' · '+g.me.s+' оноо',LW/2,y,{c:'#ffe066',o:'#0a0d12',a:'c'});
  else if(GLOBAL_OK&&g&&!g.me)text('Тоглоод ранкингд ороорой!',LW/2,y,{c:'#cfe3f5',o:'#0a0d12',a:'c'});
  y+=14;chip(8,y,120,20);text(myName(),13,y+7,{c:'#ffe066'});
  if(btn('rname',132,y,76,20,'Нэр солих',{c:'blue'}))openName();
  if(GLOBAL_OK&&btn('rref',LW-92,LH-30,84,22,'Шинэчлэх',{c:'blue'}))rkLoad(RK.tab,true);
  if(btn('back',8,LH-30,84,22,'< Буцах',{c:'grey',key:'Escape'}))setScreen(RK.from==='over'&&OVER?'over':'menu');
}
