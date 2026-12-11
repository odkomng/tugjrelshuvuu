// ===== core =====
const cvs=document.getElementById('game');
let ctx=cvs.getContext('2d');
const LW=216,GROUND=336,K=2,BX=58,LAP=65,BW=432;
let LH=400,TOP=0,BOT=0,SK=K;
const TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const snap=v=>Math.round(v*SK)/SK;
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[(Math.random()*a.length)|0];
const rpick=(r,a)=>a[(r()*a.length)|0];
function mk(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));const x=c.getContext('2d');x.imageSmoothingEnabled=false;return [c,x]}
function rng32(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hashStr(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
const p2=n=>(n<10?'0':'')+n;
function today(){const d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())}
function pdate(s){const a=s.split('-').map(Number);return new Date(a[0],a[1]-1,a[2])}
function ddiff(a,b){return Math.round((pdate(b)-pdate(a))/864e5)}
const dots=s=>s.replace(/-/g,'.');
function R(x,c,a,b,w,h){x.fillStyle=c;x.fillRect(a,b,w,h)}
function rect(c,a,b,w,h){ctx.fillStyle=c;ctx.fillRect(a,b,w,h)}
function shade(h,a){const n=parseInt(h.slice(1),16);const r=clamp((n>>16)+a,0,255),g=clamp(((n>>8)&255)+a,0,255),b=clamp((n&255)+a,0,255);return '#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1)}
function inR(p,x,y,w,h){return p&&p.x>=x&&p.y>=y&&p.x<x+w&&p.y<y+h}
function pickW(r,list){let s=0;for(const e of list)s+=e[1];let v=r()*s;for(const e of list){v-=e[1];if(v<=0)return e[0]}return list[list.length-1][0]}

// ===== profile =====
const KEY='tugjrel-shuvuu-v1';
function defProfile(){return{v:1,coins:0,owned:{basic:1},skin:'basic',best:{endless:0,time:0},daily:{date:'',best:0,tries:0},sound:1,music:1,streak:0,last:'',ms:{date:'',list:[],done:[]},st:{runs:0,o2:0,pts:0,cough:0,lights:0,maxz:0,zaisan:0},help:0,name:'',pid:'',nskip:'',lb:{endless:[],time:[],day:'',daily:[]},rk:{},rkb:{},rkt2:{},rkq:[]}}
function mergeProfile(src){const p=defProfile();if(!src||typeof src!=='object')return p;for(const k in p){if(src[k]===undefined||src[k]===null)continue;if(p[k]&&typeof p[k]==='object'&&!Array.isArray(p[k])&&typeof src[k]==='object')Object.assign(p[k],src[k]);else if(typeof src[k]===typeof p[k])p[k]=src[k]}return p}
let P=defProfile();
function loadLocal(){try{const s=localStorage.getItem(KEY);return s?JSON.parse(s):null}catch(e){return null}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}}
