// ===== audio (synthesised, no files) =====
const AU={c:null,m:null,sfx:null,mus:null,nb:null,
  init(){if(this.c)return;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const c=new AC();this.c=c;
    this.m=c.createGain();this.m.gain.value=0.85;this.m.connect(c.destination);this.sfx=c.createGain();this.sfx.connect(this.m);this.mus=c.createGain();this.mus.gain.value=0.55;this.mus.connect(this.m);
    const n=c.createBuffer(1,c.sampleRate,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.nb=n}catch(e){this.c=null}},
  unlock(){this.init();const c=this.c;if(c&&c.state!=='running'){try{const p=c.resume();if(p&&p.catch)p.catch(()=>{})}catch(e){}}if(c&&P.music&&MUS.want)MUS.start()},
  ok(){return this.c&&P.sound&&this.c.state==='running'},
  now(){return this.c?this.c.currentTime:0},
  tone(f,f2,dur,type,vol,t0,bus,att){if(!this.c||this.c.state!=='running')return;if(!bus&&!P.sound)return;const c=this.c,t=t0||c.currentTime,o=c.createOscillator(),g=c.createGain();
    o.type=type||'square';o.frequency.setValueAtTime(f,t);if(f2&&f2!==f)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+(att||0.006));g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g);g.connect(bus||this.sfx);o.start(t);o.stop(t+dur+0.03)},
  nz(dur,vol,ft,f,f2,q,t0,bus){if(!this.c||this.c.state!=='running')return;if(!bus&&!P.sound)return;const c=this.c,t=t0||c.currentTime,s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();
    s.buffer=this.nb;s.loop=true;fl.type=ft||'bandpass';fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+dur);fl.Q.value=q||1;
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.004);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    s.connect(fl);fl.connect(g);g.connect(bus||this.sfx);s.start(t,Math.random()*0.5);s.stop(t+dur+0.03)},
  flap(id,n){if(!this.ok())return;if(id==='taxi'){this.tone(880,880,.05,'square',.045);if(n%4===0)this.tone(880,880,.05,'square',.045,this.now()+.08)}
    else if(id==='police')this.tone(2600,3100,.07,'sine',.05);else if(id==='prius')this.tone(300,620,.07,'sine',.02);
    else{this.nz(.07,.11,'bandpass',1700,700,1.2);if(id==='rich')this.tone(2637,2637,.05,'triangle',.025)}},
  cough(){if(!this.ok())return;const t=this.now();for(let i=0;i<2;i++){this.nz(.08,.24,'bandpass',950,480,1.4,t+i*.12);this.tone(175,120,.07,'sawtooth',.05,t+i*.12)}},
  point(){if(!this.ok())return;const t=this.now();this.tone(988,988,.05,'square',.04,t);this.tone(1319,1319,.08,'square',.04,t+.05)},
  o2(){if(!this.ok())return;this.tone(520,1180,.13,'sine',.13);this.nz(.22,.035,'highpass',2600,1500,.7)},
  gold(){if(!this.ok())return;const t=this.now();[1047,1319,1568,2093].forEach((f,i)=>this.tone(f,f,.07,'square',.045,t+i*.05))},
  power(){if(!this.ok())return;const t=this.now();[523,659,784,1047,1319].forEach((f,i)=>this.tone(f,f,.09,'triangle',.1,t+i*.055))},
  crash(){if(!this.ok())return;const t=this.now();this.tone(1500,620,.45,'sawtooth',.06,t);this.tone(1460,600,.45,'sawtooth',.04,t);this.nz(.42,.14,'bandpass',3200,1400,2,t);
    for(let i=0;i<7;i++){const tt=t+.3+Math.random()*.32;this.nz(.06,.12,'highpass',5000+Math.random()*3000,null,.8,tt);this.tone(3000+Math.random()*2500,0,.09,'sine',.04,tt)}
    this.nz(.2,.18,'lowpass',400,120,.8,t+.28)},
  whistle(){if(!this.ok())return;const t=this.now();for(let i=0;i<10;i++)this.tone(i%2?3150:2850,0,.06,'sine',.06,t+.5+i*.05)},
  shield(){if(!this.ok())return;this.nz(.16,.15,'highpass',3000,6000,.8);this.tone(1200,400,.16,'triangle',.08)},
  honk(){if(!this.ok())return;const t=this.now(),f=Math.random()<.5?1:1.12;this.tone(392*f,0,.16,'square',.022,t);this.tone(494*f,0,.16,'square',.018,t)},
  click(){if(!this.ok())return;this.tone(660,660,.035,'square',.035)},
  heart(){if(!this.ok())return;const t=this.now();this.tone(75,50,.09,'sine',.25,t);this.tone(75,50,.09,'sine',.2,t+.16)},
  tick(){if(!this.ok())return;this.tone(1800,1800,.025,'square',.03)},
  siren(dur){if(!this.ok())return;const t=this.now();for(let k=0;k<dur;k+=.5){this.tone(720,0,.24,'triangle',.05,t+k);this.tone(960,0,.24,'triangle',.05,t+k+.25)}},
  fanfare(win){if(!this.ok())return;const t=this.now(),n=win?[523,659,784,1047,784,1047]:[392,370,349,330];n.forEach((f,i)=>this.tone(f,f,win?.12:.2,'square',.05,t+i*(win?.11:.18)))},
  voice(s,base){if(!this.ok())return;let t=this.now();const V='АОУӨҮЭИЕЯЮЁЫ',F=[800,500,350,450,320,600,2300,1900,850,420,560,1500];
    for(const ch of up(s)){if(ch===' '){t+=.05;continue}if('.,!?'.includes(ch)){t+=.09;continue}const vi=V.indexOf(ch);
      if(vi>=0){const c=this.c,o=c.createOscillator(),fl=c.createBiquadFilter(),g=c.createGain();o.type='square';o.frequency.setValueAtTime(base*(0.92+Math.random()*0.16),t);fl.type='bandpass';fl.frequency.value=F[vi];fl.Q.value=2.5;
        g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.16,t+.008);g.gain.exponentialRampToValueAtTime(0.0001,t+.065);o.connect(fl);fl.connect(g);g.connect(this.sfx);o.start(t);o.stop(t+.08)}
      else this.nz(.025,.05,'highpass',2400,null,1,t);t+=.052}},
};
// tiny chiptune: A-minor pentatonic gallop, tempo by zone
const MUS={tmr:null,step:0,nt:0,want:true,bpm:124,bright:0,
  mel:[0,null,3,5,7,null,5,3,5,null,null,null,0,null,-2,null, 0,null,3,5,7,null,10,7,5,null,null,null,null,null,null,null, 10,null,7,5,7,null,5,3,0,null,3,null,5,null,7,null, 5,null,3,0,-2,null,0,null,0,null,null,null,null,null,null,null],
  roots:[0,3,-2,0],gal:[1,0,0,1,1,0,0,0,1,0,0,1,1,0,0,0],
  start(){if(this.tmr||!AU.c||!P.music)return;this.nt=AU.c.currentTime+.06;this.tmr=setInterval(()=>this.tick(),30)},
  stop(){if(this.tmr){clearInterval(this.tmr);this.tmr=null}},
  tick(){const c=AU.c;if(!c||c.state!=='running'||!P.music)return;const sd=60/this.bpm/4;if(this.nt<c.currentTime-.2)this.nt=c.currentTime+.02;
    while(this.nt<c.currentTime+.14){this.play(this.step,this.nt);this.nt+=sd;this.step=(this.step+1)%64}},
  play(s,t){const m=this.mel[s],b=AU.mus;if(m!==null)AU.tone(440*Math.pow(2,m/12)*(this.bright?2:1),0,this.bright?.2:.13,this.bright?'triangle':'square',this.bright?.05:.028,t,b);
    if(this.gal[s%16])AU.tone(110*Math.pow(2,this.roots[(s/16)|0]/12),0,.12,'triangle',.07,t,b);
    if(s%4===2)AU.nz(.03,.018,'highpass',7000,null,1,t,b)},
};
