'use strict';
const $=id=>document.getElementById(id);
const T=THREE, LANE=2.3, FAR=-130;
const store={get(k,d){try{const v=localStorage.getItem('starlight-'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('starlight-'+k,JSON.stringify(v))}catch(e){}}};

/* ---------- story ---------- */
const CHAPTERS=[
 {name:'Merlion Park',left:n=>`${n} more star${n>1?'s':''} to wake the Merlion`,goal:'Collect starlight',stat:'stars',need:60,side:0x3fd6e0,woke:'The Merlion wakes!'},
 {name:'Supertree Grove',left:n=>`${n} more jump${n>1?'s':''} to make the Supertrees bloom`,goal:'Jump',stat:'jumps',need:25,side:0x6dff9c,woke:'The Supertrees bloom!'},
 {name:'Chinatown',left:n=>`${n} more slide${n>1?'s':''} to light up Chinatown`,goal:'Slide',stat:'slides',need:20,side:0xff6b6b,woke:'Chinatown lights up!'},
 {name:'Joo Chiat',left:n=>`${n} more power-up${n>1?'s':''} to make Joo Chiat shine`,goal:'Grab power-ups',stat:'powers',need:6,side:0xff8ac0,woke:'Joo Chiat shines!'},
 {name:'Marina Bay',left:n=>`${n} more metre${n>1?'s':''} to wake Marina Bay`,goal:'Run metres',stat:'metres',need:2000,side:0xa98bff,woke:'Marina Bay is awake!'}];
let story=store.get('story',{ch:0,n:0});

/* ---------- renderer ---------- */
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
document.body.prepend(renderer.domElement);
const scene=new T.Scene();
scene.background=new T.Color(0x140c33);
scene.fog=new T.Fog(0x2a1757,45,135);
const camera=new T.PerspectiveCamera(60,1,.1,400);
scene.add(new T.HemisphereLight(0xcfc0ff,0x40206a,.85));
const sun=new T.DirectionalLight(0xffd9f0,.6);sun.position.set(4,8,6);scene.add(sun);
function resize(){
  const w=innerWidth,h=innerHeight,a=w/h;
  renderer.setSize(w,h);camera.aspect=a;
  camera.fov=a<1?Math.min(78,2*Math.atan(Math.tan(27*Math.PI/180)/a)*180/Math.PI):58;
  camera.updateProjectionMatrix();
}
addEventListener('resize',resize);resize();

/* ---------- shapes ---------- */
const mats={};
const lam=(c,e=0)=>mats[c+'l'+e]||(mats[c+'l'+e]=new T.MeshLambertMaterial({color:c,emissive:new T.Color(c).multiplyScalar(e)}));
const lit=c=>mats[c+'b']||(mats[c+'b']=new T.MeshBasicMaterial({color:c}));
const G={box:new T.BoxGeometry(1,1,1),ball:new T.SphereGeometry(.5,18,14),cone:new T.ConeGeometry(.5,1,14),cyl:new T.CylinderGeometry(.5,.5,1,14),torus:new T.TorusGeometry(.5,.12,8,24),gem:new T.OctahedronGeometry(.5)};
function M(geo,mat,x,y,z,sx=1,sy=sx,sz=sx,parent){const m=new T.Mesh(G[geo],mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);if(parent)parent.add(m);return m}
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.3,'rgba(255,255,255,.4)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
function glow(color,size,x,y,z,parent,op=.8){const s=new T.Sprite(new T.SpriteMaterial({map:glowTex,color,transparent:true,opacity:op,blending:T.AdditiveBlending,depthWrite:false}));s.position.set(x,y,z);s.scale.set(size,size,1);parent.add(s);return s}

/* ---------- sky and road ---------- */
{const p=[];for(let i=0;i<500;i++)p.push((Math.random()-.5)*360,12+Math.random()*110,-150-Math.random()*40);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 scene.add(new T.Points(g,new T.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,fog:false})));
 const moon=M('ball',new T.MeshBasicMaterial({color:0xfff0c2,fog:false}),26,30,-170,13,15,15,scene);
 glow(0xffe9a8,44,moon.position.x,48,-158,scene,.5).material.fog=false;}
M('box',lam(0x231650),0,-.6,-80,LANE*3+.6,1,220,scene);
M('box',lam(0x120a30),0,-1.2,-80,120,1,240,scene);
for(const x of[-LANE*1.5-.3,LANE*1.5+.3])M('box',lit(0x8f6bff),x,-.05,-80,.12,.12,220,scene);
const dashes=[];
for(let i=0;i<40;i++)for(const x of[-LANE/2,LANE/2])dashes.push(M('box',lit(0x6f5bc0),x,-.09,-i*4,.08,.02,1.6,scene));

/* ---------- roadside scenery, one kit per district ---------- */
function sideProp(ch,side){
  const g=new T.Group(),c=CHAPTERS[ch].side,r=Math.random;
  if(ch===0){ /* lamp posts and water sparkles */
    M('cyl',lam(0x6a5a9e),0,1.6,0,.15,3.2,.15,g);M('ball',lit(c),0,3.3,0,.5,.5,.5,g);glow(c,2.6,0,3.3,0,g);
    for(let i=0;i<4;i++)M('box',lit(0x3a7fb5),side*(2+r()*7),-.6,r()*8-4,1+r(),.03,.12,g);
  }else if(ch===1){ /* supertrees */
    const h=5+r()*4,x=side*(1+r()*4);M('cyl',lam(0x6d3f8f,.3),x,h/2,0,.6,h,.6,g);
    const top=M('cone',lam(c,.5),x,h+.5,0,3.4,1.4,3.4,g);top.rotation.x=Math.PI;
    for(let i=0;i<3;i++)M('torus',lit(i%2?0xff8ac0:c),x,h*.4+i*h*.2,0,.9,.9,.9,g).rotation.x=Math.PI/2;glow(c,5,x,h+1,0,g,.45);
  }else if(ch===2){ /* lantern shophouses */
    const h=3+r()*2;M('box',lam(r()<.5?0x8b2f55:0x9a5a2f,.25),side*2,h/2,0,3,h,5.5,g);
    M('cone',lam(0x2f7d6b,.35),side*2,h+.5,0,4,1.1,6,g);
    for(let i=-1;i<=1;i++){M('ball',lit(c),side*.2,2.4,i*1.6,.55,.65,.55,g);glow(c,1.8,side*.2,2.4,i*1.6,g,.6)}
  }else if(ch===3){ /* Peranakan shophouses */
    const h=3+r()*1.6,col=[0xf29ac0,0x7fd8c9,0xf6cf7a,0x9fb4f5][r()*4|0];
    M('box',lam(col,.22),side*2,h/2,0,3,h,5.6,g);M('box',lam(0xd9667f,.3),side*2,h+.25,0,3.4,.5,5.8,g);
    for(let i=-1;i<=1;i++){M('box',lit(0xffe6a3),side*.48,h-1,i*1.6,.05,.9,.8,g);M('cyl',lit(0xffe6a3),side*.48,h-.55,i*1.6,.8,.05,.8,g).rotation.z=Math.PI/2}
    M('box',lit(0xfff0c2),side*.48,.8,0,.05,1.6,1,g);
  }else{ /* bay towers */
    const h=6+r()*9,x=side*(6+r()*6);M('box',lam(0x34277a,.4),x,h/2,0,2.4,h,2.4,g);
    for(let y=1;y<h-.5;y+=1.3)M('box',lit(r()<.5?c:0x6ff0e6),x,y,0,2.45,.18,2.45,g);
  }
  return g;
}
let props=[],propCh=-1;
function buildSides(ch){
  if(ch===propCh)return;propCh=ch;
  props.forEach(p=>scene.remove(p));props=[];
  for(const side of[-1,1])for(let i=0;i<17;i++){const p=sideProp(ch,side);p.position.set(side*(LANE*1.5+1.6),0,8-i*8.5);scene.add(p);props.push(p)}
}

/* ---------- sleeping landmarks on the horizon ---------- */
let landmark=null,lmMats=[],lmAwake=0,lmTarget=0;
function buildLandmark(ch){
  if(landmark)scene.remove(landmark);
  const g=new T.Group();lmMats=[];
  const P=c=>{const m=new T.MeshBasicMaterial({color:c,fog:false});m.userData.full=new T.Color(c);lmMats.push(m);return m};
  if(ch===0){const w=P(0xf2efff),a=P(0x6ff0e6);
    M('cone',w,0,7,0,10,14,8,g);M('ball',w,0,16,1,9,9,8,g);const mane=P(0xffd66b);
    for(let i=0;i<12;i++){const t=i/12*Math.PI*2;M('ball',mane,Math.cos(t)*5,16+Math.sin(t)*5,0,3.6,3.6,3,g)}
    for(const x of[-3.6,3.6])M('ball',w,x,21,2,2.6,2.8,2,g);
    for(const x of[-2,2])M('box',P(0x241a55),x,17,5.2,1.8,.45,.3,g);
    M('ball',P(0xff8fb0),0,15,5.2,1.6,1,.6,g);for(const x of[-2.5,2.5])M('ball',w,x,1,3,3.5,2.2,3,g);
    for(let i=0;i<16;i++){const t=i/15;g.userData.water=(g.userData.water||[]).concat(M('ball',a,t*14,13.5-t*t*12,6,2-t,2-t,2-t,g))}
  }else if(ch===1){const tr=P(0xc770ff),to=P(0x6dff9c);
    for(const[x,h]of[[-11,16],[0,24],[11,19]]){M('cyl',tr,x,h/2,0,2,h,2,g);M('cone',to,x,h+2,0,11,4,6,g).rotation.x=Math.PI}
  }else if(ch===2){const red=P(0xff5d6c),go=P(0xffd66b);
    for(let i=0;i<4;i++){const w=17-i*3.4;M('box',red,0,2.5+i*6,0,w*.7,4,5,g);M('cone',go,0,5.6+i*6,0,w*1.25,2.6,8,g)}
  }else if(ch===3){const cols=[0xf29ac0,0x7fd8c9,0xf6cf7a,0x9fb4f5,0xf29ac0];
    cols.forEach((c,i)=>{const x=(i-2)*6;M('box',P(c),x,6,0,5.6,12,3,g);M('cone',P(0xd9667f),x,13.5,0,7,3,4,g);for(const y of[4,9])for(const dx of[-1.3,1.3])M('box',P(0xfff0c2),x+dx,y,1.6,1.4,2.6,.2,g)})
  }else{const to=P(0x9d86ff),deck=P(0x6ff0e6),win=P(0xffd66b);
    for(const x of[-9,0,9]){M('box',to,x,11,0,5,22,4,g);for(let y=3;y<21;y+=3)M('box',win,x,y,2.1,4,.5,.1,g)}
    M('box',deck,1,23,0,29,2,5,g);M('cone',deck,17,23,0,2,5,2,g).rotation.z=-Math.PI/2;
  }
  g.position.set(ch===0||ch===1?-7:0,ch===4?4:-2,-128);g.scale.setScalar(ch===4?1:.9);
  g.userData.halo=glow(CHAPTERS[ch].side,60,0,14,-4,g,0);g.userData.halo.material.fog=false;
  scene.add(g);landmark=g;
}
function paintLandmark(){const a=lmAwake;lmMats.forEach(m=>m.color.copy(m.userData.full).multiplyScalar(.28+.72*a));if(landmark)landmark.userData.halo.material.opacity=a*.7;(landmark.userData.water||[]).forEach(w=>w.visible=a>.5)}
function setChapter(){
  const ch=Math.min(story.ch,CHAPTERS.length-1);
  buildSides(ch);buildLandmark(ch);lmTarget=lmAwake=story.ch>=CHAPTERS.length?1:0;paintLandmark();
}

/* ---------- creatures ---------- */
const CREATURES=[
 {id:'merlion',name:'Merlion cub',icon:'🦁'},{id:'dragon',name:'Baby dragon',icon:'🐲'},
 {id:'unicorn',name:'Unicorn',icon:'🦄'},{id:'phoenix',name:'Phoenix',icon:'🐦‍🔥'}];
function eyes(head,y,z,x){for(const s of[-1,1]){M('ball',lit(0x1b1040),s*x,y,z,.16,.2,.1,head);M('ball',lit(0xffffff),s*x+.03,y+.05,z-.05,.06,.06,.04,head);M('ball',lit(0xff8fb0),s*(x+.14),y-.17,z+.04,.16,.09,.05,head)}}
/* creatures face -z, away from the camera; their backs carry the most detail */
function makeCreature(id){
  const g=new T.Group(),legs=[],wings=[],head=new T.Group();head.position.set(0,1.28,-.2);g.add(head);
  const c={merlion:[0xfff4ea,0x56e0da,0xffb45e],dragon:[0x7ee89a,0xfff1a8,0xff8ac0],unicorn:[0xfbf6ff,0xff9ed2,0xffd66b],phoenix:[0xff9a4a,0xffe066,0xff5d7e]}[id];
  const base=lam(c[0],.3),a=lam(c[1],.4),b=lam(c[2],.4);
  M('ball',base,0,.66,0,.9,.82,.95,g);M('ball',base,0,0,0,.92,.88,.85,head);eyes(head,.04,-.42,.19);
  for(const s of[-1,1]){const l=new T.Group();l.position.set(s*.24,.4,0);M('cyl',id==='phoenix'?a:base,0,-.2,0,.22,.4,.22,l);M('ball',id==='phoenix'?a:base,0,-.4,-.05,.27,.18,.34,l);g.add(l);legs.push(l)}
  const wing=(s,m,sz)=>{const w=new T.Group();w.position.set(s*.36,.85,.12);M('ball',m,s*.38*sz,.08,0,.8*sz,.14,.42*sz,w);M('ball',b,s*.68*sz,.12,.08,.42*sz,.1,.3*sz,w);g.add(w);wings.push(w)};
  if(id==='merlion'){
    for(let i=0;i<10;i++){const t=i/10*Math.PI*2;M('ball',b,Math.cos(t)*.45,Math.sin(t)*.42,.12,.3,.3,.3,head)}
    for(const s of[-1,1])M('ball',base,s*.3,.46,0,.24,.26,.16,head);
    for(let i=0;i<5;i++)M('ball',a,0,.55+i*i*.035,.46+i*.15,.46-i*.06,.34-i*.04,.3,g);
    for(const s of[-1,1])M('cone',a,s*.17,1.12,1.14,.24,.5,.1,g).rotation.z=-s*.8;
  }else if(id==='dragon'){
    for(const s of[-1,1]){M('cone',a,s*.24,.5,.02,.18,.4,.18,head).rotation.z=-s*.35;wing(s,b,.8)}
    for(let i=0;i<3;i++)M('cone',a,0,1.08-i*.19,.34+i*.11,.14,.28,.14,g).rotation.x=.5+i*.3;
    for(let i=0;i<4;i++)M('ball',base,0,.45-i*.02,.48+i*.17,.34-i*.06,.3-i*.05,.3,g);M('gem',b,0,.4,1.18,.32,.32,.32,g);
  }else if(id==='unicorn'){
    M('cone',b,0,.66,-.12,.17,.6,.17,head).rotation.x=-.25;
    for(const s of[-1,1])M('cone',base,s*.28,.47,.05,.2,.34,.16,head).rotation.z=-s*.3;
    const mane=[0xff9ed2,0xc39bff,0x7fe7ff,0xa6ffcb];
    mane.forEach((m,i)=>{M('ball',lam(m,.45),0,.38-i*.21,.34+i*.05,.3,.3,.3,head);M('ball',lam(m,.45),0,.68-i*.1,.52+i*.16,.34-i*.04,.34-i*.04,.34,g)});
  }else{
    M('cone',b,0,.0,-.5,.24,.34,.2,head).rotation.x=-Math.PI/2;
    for(let i=-1;i<=1;i++){M('cone',i?b:a,i*.16,.56,.06,.14,.45,.14,head).rotation.z=-i*.45;const f=M('cone',i?b:a,i*.22,.62,.78,.24,.95,.12,g);f.rotation.set(1.1,0,-i*.4);glow(c[1],.8,i*.4,.85,1.1,g,.5)}
    for(const s of[-1,1])wing(s,base,1);
  }
  const halo=glow(c[1],3.2,0,.8,.2,g,.28);
  g.userData={legs,wings,head,color:c[1],halo};
  return g;
}

/* ---------- audio ---------- */
let ac=null,muted=store.get('muted',false),musicAt=0,note=0;
function tone(f,dur=.12,type='sine',vol=.12,slide=0,delay=0){
  if(!ac||muted)return;const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(f+slide,t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g).connect(ac.destination);o.start(t);o.stop(t+dur+.02);
}
const SCALE=[523,587,659,784,880,784,659,587];
function music(){if(!ac||muted||ac.currentTime<musicAt)return;musicAt=ac.currentTime+.32;
  tone(SCALE[(note*3)%8],.28,'sine',.025);if(note%4===0)tone([131,147,165,147][(note/4|0)%4],1.1,'triangle',.07);note++}
function initAudio(){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}}

/* ---------- game state ---------- */
let state='title',pick=store.get('pick','merlion'),hero,items=[];
const LIVES=3;
const SHARE_URL='https://subway-surfer-clone-2.vercel.app'; /* added to shared messages and the score card */
let countT=0,lastRun=null,shareFile=null,shareBlob=null,shareText='';
let chain=0,bestChain=0,coach=null;
const tier=()=>chain>=15?3:chain>=6?2:1;
const mult=()=>tier()*(power.double>0?2:1);
function setChain(n){
  const before=tier();chain=n;bestChain=Math.max(bestChain,n);
  const el=$('chain');el.hidden=tier()<2&&n<3;el.textContent=tier()>1?`×${tier()} · ${n} chain`:`${n} chain`;
  if(tier()>before){toast('Starlight chain ×'+tier()+'!',1.1);tone(784,.2,'triangle',.14);tone(1175,.3,'triangle',.14,0,.1)}
}
const LESSONS=[
  {kind:'full',lanes:l=>[l],stop:-6,ok:['left','right'],dir:'left',text:'Swipe left or right to change lane',key:'← →'},
  {kind:'low',lanes:()=>[0,1,2],stop:-4,ok:['up'],dir:'up',text:'Swipe up to jump',key:'↑'},
  {kind:'high',lanes:()=>[0,1,2],stop:-4,ok:['down'],dir:'down',text:'Swipe down to slide',key:'↓'}];
const KEYS=matchMedia('(pointer:fine)').matches;
function lesson(i){
  coach={step:i,frozen:false,done:false};
  for(const l of LESSONS[i].lanes(lane))add('ob',LESSONS[i].kind,l,-30);
}
function hint(on){
  $('coach').hidden=!on;if(!on)return;
  const L=LESSONS[coach.step];$('coach').className=L.dir;
  $('coachtext').textContent=KEYS?`${L.text} (${L.key} key)`:L.text;
}
function endCoach(skipped){
  coach=null;hint(false);$('skip').hidden=true;store.set('coached',true);clearItems();
  time=0;speed=14;nextRow=28;safeLane=lane;
  toast(skipped?'Off you go!':'You’re ready!',1.4);quest();
}
/* Practice: the world stops short of each obstacle until the right move is made. */
function coachStep(dt){
  const L=LESSONS[coach.step],ob=items.filter(i=>i.type==='ob');
  if(!coach.done&&!coach.frozen&&ob.some(i=>i.m.position.z>=L.stop)){coach.frozen=true;hint(true)}
  if(coach.frozen)return 0;
  const d=12*dt;
  for(const i of ob)i.m.position.z+=d;
  if(ob.length&&ob[0].m.position.z>5){
    clearItems();
    if(coach.step<LESSONS.length-1){toast('Nice!',.8);lesson(coach.step+1)}else endCoach();
  }
  return d;
}
let lives,hurt,lane,x,y,vy,slide,speed,dist,score,stars,time,nextRow,power,invuln,safeLane,woke,toastT,shake=0;
const shield=new T.Mesh(G.ball,new T.MeshBasicMaterial({color:0x6ff0e6,transparent:true,opacity:.24,blending:T.AdditiveBlending,depthWrite:false}));shield.scale.setScalar(2.3);scene.add(shield);
function setHero(){if(hero)scene.remove(hero);hero=makeCreature(pick);scene.add(hero)}
function clearItems(){items.forEach(i=>scene.remove(i.m));items=[]}
function hearts(){$('lives').textContent='❤️'.repeat(lives)+'🖤'.repeat(LIVES-lives);$('lives').setAttribute('aria-label',lives+' of '+LIVES+' lives left')}
function reset(){
  clearItems();lives=LIVES;hurt=0;hero.visible=true;hearts();lane=1;x=0;y=0;vy=0;slide=0;speed=14;dist=0;score=0;stars=0;time=0;nextRow=28;invuln=0;safeLane=1;woke=[];
  power={magnet:0,shield:0,double:0};
  coach=null;chain=0;bestChain=0;$('chain').hidden=true;$('coach').hidden=true;$('skip').hidden=true;hero.position.set(0,0,0);hero.rotation.set(0,0,0);
}

/* ---------- obstacles and pickups ---------- */
function makeObstacle(kind){
  const g=new T.Group();
  if(kind==='low'){ /* jump over: crystal rocks */
    M('box',lam(0x6a3fb0,.3),0,.2,0,1.9,.4,.7,g);
    for(const[dx,h]of[[-.6,.8],[0,1],[.6,.75]])M('gem',lam(0xff77c8,.55),dx,h/2,0,.7,h,.6,g);
    M('box',lit(0xffc2e6),0,.02,.42,2,.06,.1,g);glow(0xff77c8,2.4,0,.5,0,g,.45);
  }else if(kind==='high'){ /* slide under: lantern string */
    for(const s of[-1,1])M('cyl',lam(0x8a76c8),s*1,1.4,0,.12,2.8,.12,g);
    M('box',lam(0xb32f55,.3),0,1.9,0,2,.75,.25,g);
    for(const dx of[-.6,0,.6]){M('ball',lit(0xffb14a),dx,1.78,.16,.45,.55,.45,g);glow(0xffb14a,1.3,dx,1.78,.3,g,.6)}
    M('box',lit(0xffe6a3),0,1.48,.14,2,.07,.05,g);
  }else{ /* go around: sleepy bumboat */
    M('box',lam(0x2f8fa8,.25),0,.75,-1,1.9,1.1,3.6,g);M('box',lit(0xff6b6b),0,1.3,-1,1.95,.16,3.65,g);
    M('box',lam(0x7b4fa0,.3),0,2,-1.3,1.6,1.2,2.4,g);M('box',lam(0x2f7d6b,.4),0,2.75,-1.3,1.9,.3,2.8,g);
    for(const s of[-1,1]){M('ball',lit(0xffffff),s*.5,.8,.82,.42,.42,.1,g);M('box',lit(0x1b1040),s*.5,.76,.88,.34,.08,.02,g);M('ball',lit(0xffd66b),s*.45,2.05,-.08,.45,.45,.1,g)}
  }
  return g;
}
const PW={magnet:{c:0xff6b8a,label:'Magnet',time:9},shield:{c:0x6ff0e6,label:'Shield',time:12},double:{c:0xffd66b,label:'Double score',time:10}};
function makePickup(kind){
  const g=new T.Group();
  if(kind==='star'){M('gem',lit(0xffd66b),0,0,0,.55,.7,.25,g);glow(0xffc94a,1.2,0,0,0,g,.6);return g}
  const c=PW[kind].c;
  if(kind==='magnet'){const t=new T.Mesh(new T.TorusGeometry(.34,.14,8,18,Math.PI),lit(c));g.add(t);for(const s of[-1,1])M('box',lit(0xffffff),s*.34,-.13,0,.28,.26,.28,g)}
  else if(kind==='shield'){M('ball',lit(c),0,0,0,.55,.55,.55,g);M('torus',lit(0xffffff),0,0,0,.95,.95,.95,g)}
  else{M('gem',lit(c),-.2,.1,0,.6,.75,.3,g);M('gem',lit(0xfff3c4),.24,-.14,.1,.5,.6,.3,g)}
  glow(c,2.6,0,0,0,g,.8);return g;
}
function add(type,kind,l,z,h){const m=type==='ob'?makeObstacle(kind):makePickup(kind);m.position.set((l-1)*LANE,h||0,z);scene.add(m);items.push({m,type,kind,lane:l})}

/* One row of obstacles. There is always a safe lane, at most one step from the last one. */
function spawnRow(z,gap){
  const prev=safeLane;
  safeLane=Math.max(0,Math.min(2,safeLane+(Math.random()*3|0)-1));
  const hard=Math.min(1,time/110);
  for(let l=0;l<3;l++){
    if(l===safeLane){
      if(Math.random()<.2+hard*.25)add('ob',Math.random()<.5?'low':'high',l,z);
      continue;
    }
    if(Math.random()<.4+hard*.35){
      const r=Math.random(),kind=r<.3?'low':r<.55?'high':'full';
      add('ob',kind,l,z);
    }
  }
  /* starlight trail leading to the safe lane, ending well before the row */
  const n=Math.min(6,Math.floor((gap-7)/1.6));
  if(Math.random()<.8)for(let i=0;i<n;i++)add('pick','star',safeLane,z+5+i*1.6,1);
  else if(Math.random()<.7)add('pick',['magnet','shield','double'][Math.random()*3|0],safeLane,z+gap*.5,1.1);
}

/* ---------- controls ---------- */
function act(a){
  if(state!=='play')return;
  if(coach){ /* only the move being taught, once the hint is up */
    if(!coach.frozen||!LESSONS[coach.step].ok.includes(a))return;
    if((a==='left'&&lane===0)||(a==='right'&&lane===2))return;
    coach.frozen=false;coach.done=true;hint(false);
  }
  if(a==='left'&&lane>0){lane--;tone(330,.08,'triangle',.08,120)}
  if(a==='right'&&lane<2){lane++;tone(330,.08,'triangle',.08,120)}
  if(a==='up'&&y<=.01){vy=12;slide=0;progress('jumps',1);tone(400,.2,'sine',.1,400)}
  if(a==='down'){if(y>.01)vy=-20;if(slide<=0)progress('slides',1);slide=.7;tone(300,.18,'sine',.1,-150)}
}
let touch=null;
addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;touch={x:e.clientX,y:e.clientY,id:e.pointerId}});
addEventListener('pointermove',e=>{
  if(!touch||e.pointerId!==touch.id)return;
  const dx=e.clientX-touch.x,dy=e.clientY-touch.y;
  if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;
  act(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));touch=null;
});
for(const ev of['pointerup','pointercancel'])addEventListener(ev,()=>touch=null);
document.addEventListener('touchmove',e=>{if(!e.target.closest('.screen'))e.preventDefault()},{passive:false});
addEventListener('keydown',e=>{
  const k={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'up',w:'up',' ':'up',ArrowDown:'down',s:'down'}[e.key];
  if(e.key==='Escape'||e.key==='p'){if(!$('share').hidden){$('share').hidden=true;return}state==='play'||state==='count'?pauseGame():state==='paused'&&resume();return}
  if(k&&state==='play'){e.preventDefault();act(k)}
});

/* ---------- screens ---------- */
function show(id){for(const s of['title','paused','over'])$(s).hidden=s!==id;$('share').hidden=true;$('hud').hidden=!(state==='play'||state==='paused'||state==='count')}
function chapterLine(){
  if(story.ch>=CHAPTERS.length)return'All five landmarks are awake. Run for your best score!';
  const c=CHAPTERS[story.ch];return`Chapter ${story.ch+1} of ${CHAPTERS.length}: ${c.name} · ${c.goal} ${Math.floor(story.n)}/${c.need}`;
}
function toTitle(){state='title';hurt=0;coach=null;chain=0;clearItems();setChapter();hero.position.set(0,0,0);hero.rotation.set(0,0,0);x=y=0;slide=0;shield.visible=false;$('chapter').textContent=chapterLine();show('title')}
function start(practise){initAudio();state='play';reset();setChapter();show('');quest();$('powers').textContent='';if(practise||(!store.get('coached',false)&&!store.get('best',0))){lesson(0);$('skip').hidden=false;$('toast').classList.remove('on')}
  else toast(story.ch<CHAPTERS.length?CHAPTERS[story.ch].name:'Singapura is awake',1.8);if(document.activeElement)document.activeElement.blur()}
function pauseGame(){if(state!=='play'&&state!=='count')return;state='paused';$('count').hidden=true;show('paused')}
function resume(){state='count';countT=3;$('count').textContent='';$('count').hidden=false;show('');$('toast').classList.remove('on');document.activeElement&&document.activeElement.blur();last=performance.now()}
function toast(t,s){$('toast').textContent=t;$('toast').classList.add('on');toastT=s}
function quest(){
  const c=CHAPTERS[story.ch];
  $('qtext').textContent=c?`${c.goal}: ${Math.floor(story.n)} / ${c.need}`:'Singapura is awake';
  $('bar').firstChild.style.width=(c?Math.min(100,story.n/c.need*100):100)+'%';
}
function progress(stat,n){
  const c=CHAPTERS[story.ch];if(!c||c.stat!==stat||state!=='play'||coach)return;
  story.n+=n;
  if(story.n>=c.need){
    woke.push(c.woke);story={ch:story.ch+1,n:0};store.set('story',story);
    toast(c.woke+' +500',2.6);score+=500;lmTarget=1;nextScene=3.2;
    [523,659,784,1047].forEach((f,i)=>tone(f,.4,'sine',.14,0,i*.12));
  }
  quest();
}
let nextScene=0;
function gameOver(){
  state='over';store.set('story',story);tone(220,.5,'sawtooth',.1,-160);shake=.4;
  const best=store.get('best',0),s=Math.floor(score);if(s>best)store.set('best',s);
  const record=s>best&&best>0;
  $('overhead').textContent=record?'New best!':woke.length?woke[woke.length-1]:'Bumped!';
  $('final').textContent=s;
  $('tdist').textContent=Math.floor(dist);$('tstars').textContent=stars;$('tchain').textContent=bestChain;$('tbest').textContent=Math.max(s,best);
  const c=CHAPTERS[story.ch];
  lastRun={score:s,metres:Math.floor(dist),stars,chain:bestChain,record,goal:c?c.left(Math.max(1,Math.ceil(c.need-story.n))):'All five landmarks are awake',woke:woke[woke.length-1]};
  $('progress').textContent=(record&&woke.length?woke[woke.length-1]+' ':'')+(c?c.left(Math.max(1,Math.ceil(c.need-story.n))):'All five landmarks are awake. Beat your best!');
  const bar=$('goalbar').firstChild;bar.style.width='0';
  setTimeout(()=>bar.style.width=(c?Math.min(100,story.n/c.need*100):100)+'%',120);
  $('confetti').textContent='';
  if(record||woke.length)for(let i=0;i<70;i++){const k=document.createElement('i');k.style.cssText=`left:${Math.random()*100}%;background:${['#ffd66b','#ff8ac0','#6ff0e6','#a47cff'][i%4]};animation-duration:${1.8+Math.random()*1.6}s;animation-delay:${Math.random()*.6}s`;$('confetti').append(k)}
  /* a short pause so a late swipe or tap cannot restart by accident */
  for(const id of['again','home','replay','sharebtn']){$(id).disabled=true;setTimeout(()=>$(id).disabled=false,600)}
  show('over');
}

/* ---------- bumps ---------- */
function bump(ms){
  const f=$('flash');f.classList.remove('on');void f.offsetWidth;f.classList.add('on');
  try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}
}

/* ---------- share card ---------- */
let snap=null;
function portrait(){
  if(!snap){
    const r=new T.WebGLRenderer({antialias:true,alpha:true});r.setSize(720,720,false);
    const sc=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.1,50),l=new T.DirectionalLight(0xffd9f0,.6);
    l.position.set(4,8,6);sc.add(new T.HemisphereLight(0xcfc0ff,0x40206a,.85),l);
    cam.position.set(0,1.9,5);cam.lookAt(0,.95,0);snap={r,sc,cam};
  }
  const g=makeCreature(pick);g.rotation.y=Math.PI+.35;snap.sc.add(g);
  snap.r.render(snap.sc,snap.cam);snap.sc.remove(g);return snap.r.domElement;
}
function scoreCard(run){
  const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;
  const g=cv.getContext('2d'),bg=g.createLinearGradient(0,0,0,H);
  bg.addColorStop(0,'#140c33');bg.addColorStop(.6,'#2a1757');bg.addColorStop(1,'#4a2377');
  g.fillStyle=bg;g.fillRect(0,0,W,H);
  for(let i=0;i<150;i++){g.fillStyle=`rgba(255,255,255,${.2+(i%5)*.14})`;g.beginPath();g.arc(i*397%W,i*i*131%(H*.62|0),1+i%3,0,7);g.fill()}
  const text=(t,y,size,colour,weight=800)=>{
    g.fillStyle=colour;g.textAlign='center';
    do g.font=`${weight} ${size}px "Baloo 2",system-ui,sans-serif`;while(g.measureText(t).width>W-100&&--size>20);
    g.fillText(t,W/2,y);
  };
  text('Starlight Singapura',130,92,'#ffffff');
  try{g.drawImage(portrait(),190,150,700,700)}catch(e){}
  text(run.record?'New best!':'My score',885,48,'#6ff0e6');
  text(String(run.score),1045,180,'#ffd66b');
  text(`${run.metres} m  ·  ★ ${run.stars}  ·  best chain ${run.chain}`,1125,42,'#ffffff',600);
  text(run.woke||run.goal,1200,40,'#ff8ac0');
  text('Can you beat my score?',1272,52,'#ffffff');
  text(SHARE_URL.replace('https://',''),1322,32,'#c9bdf0',600);
  return cv;
}
/* Inside Claude a plain download link does nothing, so saving goes through the downloads capability. */
let downloads=null;
if(window.claude&&window.claude.use){
  $('save').hidden=true;
  window.claude.use('downloads').then(d=>{downloads=d;$('save').hidden=!d}).catch(()=>{});
  $('save').onclick=async e=>{
    e.preventDefault();if(!downloads||!shareBlob)return;
    try{await downloads.save({filename:'starlight-singapura.png',data:shareBlob});$('sharehint').textContent='Picture saved.'}
    catch(err){if(err.code!=='declined')$('sharehint').textContent='Saving did not work here. Press and hold the picture to save it.'}
  };
}
function openShare(){
  if(!lastRun)return;
  const cv=scoreCard(lastRun),url=cv.toDataURL('image/png');
  $('shot').src=url;$('shot').alt=`Score card: ${lastRun.score} points`;$('save').href=url;
  shareText=`I scored ${lastRun.score} in Starlight Singapura. Can you beat me?`+(SHARE_URL?' '+SHARE_URL:'');
  shareFile=null;shareBlob=null;$('send').hidden=true;$('sharehint').textContent='Press and hold the picture to save it.';
  $('share').hidden=false;
  cv.toBlob(b=>{if(!b)return;shareBlob=b;
    try{const f=new File([b],'starlight-singapura.png',{type:'image/png'});
      if(navigator.canShare&&navigator.canShare({files:[f]})){shareFile=f;$('send').hidden=false}}catch(e){}
  },'image/png');
}
async function sendShare(){
  try{await navigator.share({files:[shareFile],text:shareText})}
  catch(e){if(e.name!=='AbortError'){$('send').hidden=true;$('sharehint').textContent='Sharing is blocked here. Press and hold the picture to save it.'}}
}

/* ---------- update ---------- */
function update(dt){
  if(shake>0)shake=Math.max(0,shake-dt);
  if(state==='over')return;
  if(state==='paused')return;
  if(state==='count'){
    countT-=dt;
    if(countT<=0){state='play';$('count').hidden=true;tone(990,.2,'triangle',.14);return}
    const n=String(Math.ceil(countT));
    if($('count').textContent!==n){$('count').textContent=n;tone(520,.12,'sine',.12)}
    return;
  }
  const playing=state==='play';
  const v=playing?speed:5;
  for(const d of dashes){d.position.z+=v*dt;if(d.position.z>10)d.position.z-=160}
  for(const p of props){p.position.z+=v*dt;if(p.position.z>14)p.position.z-=17*8.5}
  if(lmAwake<lmTarget){lmAwake=Math.min(1,lmAwake+dt*.8);paintLandmark()}
  animTime+=dt;
  if(!playing)return;
  let d;
  if(coach){d=coachStep(dt);
    for(const p of props)p.position.z-=(v*dt-d); /* scenery follows the practice pace */
    for(const q of dashes)q.position.z-=(v*dt-d);
  }else{
    time+=dt;speed=Math.min(31,14+time*.12);
    d=speed*dt;dist+=d;score+=d*mult();progress('metres',d);
  }
  if(nextScene>0&&(nextScene-=dt)<=0){setChapter();quest();if(story.ch<CHAPTERS.length)toast('Next: '+CHAPTERS[story.ch].name,2)}
  if(toastT>0&&(toastT-=dt)<=0)$('toast').classList.remove('on');
  x+=((lane-1)*LANE-x)*Math.min(1,dt*16);
  if(y>0||vy>0){vy-=36*dt;y+=vy*dt;if(y<=0){y=0;vy=0}}
  if(slide>0)slide-=dt;
  if(invuln>0)invuln-=dt;
  if(hurt>0)hurt-=dt;
  for(const k in power)if(power[k]>0)power[k]=Math.max(0,power[k]-dt);
  const html=Object.keys(power).filter(k=>power[k]>0).map(k=>`<span class="pw">${PW[k].label} ${Math.ceil(power[k])}s</span>`).join('');
  if($('powers').innerHTML!==html)$('powers').innerHTML=html;

  if(!coach)nextRow-=d;
  if(!coach&&nextRow<=0){
    const gap=speed*Math.max(.85,1.4-time*.0045);
    spawnRow(-85+nextRow,gap);nextRow+=gap;
  }
  for(let i=coach?-1:items.length-1;i>=0;i--){
    const it=items[i],p=it.m.position,pz=p.z;p.z+=d;
    let gone=p.z>10;
    if(it.type==='pick'){
      it.m.rotation.y+=dt*3;
      if(it.kind==='star'&&power.magnet>0&&p.z>-18&&p.z<3){p.x+=(x-p.x)*Math.min(1,dt*10);p.y+=(y+.9-p.y)*Math.min(1,dt*10);p.z+=(0-p.z)*Math.min(1,dt*6)}
      if(it.kind==='star'&&!it.missed&&pz>=.8){it.missed=true;if(chain)setChain(0)}
      if(!it.missed&&p.z>-.8&&pz<.8&&Math.abs(p.x-x)<1.1&&Math.abs(p.y-(y+.8))<1.3){
        gone=true;
        if(it.kind==='star'){stars++;setChain(chain+1);score+=10*mult();progress('stars',1);tone(880+Math.min(chain,20)*45,.09,'sine',.09)}
        else{power[it.kind]=PW[it.kind].time;progress('powers',1);toast(PW[it.kind].label+'!',1.2);tone(520,.35,'triangle',.16,520)}
      }
    }else{
      /* depth covered this frame, so fast frames cannot skip past an obstacle */
      const back=it.kind==='full'?2.6:.35;
      if(invuln<=0&&p.z>-.45&&pz-back<.45&&Math.abs(p.x-x)<1.45){
        const hit=it.kind==='full'||(it.kind==='low'&&y<.75)||(it.kind==='high'&&!(slide>0&&y<.5));
        if(hit){
          if(power.shield>0){power.shield=0;invuln=1.3;shake=.25;bump(50);gone=true;toast('Shield saved you!',1.2);tone(180,.3,'square',.1,200)}
          else{
            lives--;hearts();setChain(0);bump(lives?120:[120,70,200]);
            if(lives<=0){gameOver();return}
            hurt=invuln=1.8;shake=.35;gone=true;tone(160,.35,'sawtooth',.1,-60);toast(lives===1?'Last life!':lives+' lives left',1.3);
          }
        }
      }
    }
    if(gone){scene.remove(it.m);items.splice(i,1)}
  }
  hero.userData.halo.scale.setScalar(3.2+(tier()-1)*1.4);hero.userData.halo.material.opacity=.28+(tier()-1)*.2;
  $('score').textContent=Math.floor(score);$('stars').textContent='★ '+stars;
  music();
}

/* ---------- draw ---------- */
let animTime=0,last=performance.now(),acc=0;
function draw(){
  const u=hero.userData,run=state==='over'||state==='count'||state==='paused'?0:Math.sin(animTime*(state==='play'?16:8));
  const sliding=slide>0&&state!=='title'&&state!=='over';
  hero.position.set(x,y+Math.abs(run)*.06,0);
  hero.scale.set(1.05,sliding?.55:1.05,1.05);
  u.legs.forEach((l,i)=>l.rotation.x=y>0?.6:(i?-run:run)*.8);
  u.wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.2+Math.sin(animTime*(y>0?22:9))*.35));
  hero.rotation.z=state==='play'?((lane-1)*LANE-x)*-.1:0;
  const running=state==='play'||state==='count'||state==='paused';
  shield.visible=running&&(power.shield>0||(invuln>0&&hurt<=0));
  hero.visible=!(state==='play'&&hurt>0&&Math.floor(hurt*10)%2); /* blink after a bump */shield.position.set(x,y+.85,0);
  if(state==='title'){
    hero.rotation.y=Math.PI+Math.sin(animTime*.8)*.7; /* face the player */
    const wide=camera.aspect>1;
    camera.position.set(0,2.6,wide?9:8.2);camera.lookAt(0,wide?-.5:.7,0);
  }else{
    hero.rotation.y=0;
    const s=shake*.5;
    camera.position.set(x*.45+(Math.random()-.5)*s,4.6+(Math.random()-.5)*s,7.4);
    camera.lookAt(x*.25,1.4,-7);
  }
  renderer.render(scene,camera);
}
function frame(now){
  requestAnimationFrame(frame);
  acc+=Math.min(.1,(now-last)/1000);last=now;
  while(acc>=1/60){update(1/60);acc-=1/60}
  draw();
}

/* ---------- wiring ---------- */
CREATURES.forEach(c=>{
  const b=document.createElement('button');b.innerHTML=`<span style="font-size:26px;display:block">${c.id==='phoenix'?'🔥':c.icon}</span>${c.name}`;
  b.setAttribute('aria-pressed',c.id===pick);
  b.onclick=()=>{pick=c.id;store.set('pick',pick);[...$('picks').children].forEach(e=>e.setAttribute('aria-pressed',e===b));setHero();initAudio();tone(660,.15,'sine',.1,220)};
  $('picks').append(b);
});
function muteLabel(){$('mute').textContent=muted?'🔇':'🔊';$('mute').setAttribute('aria-label',muted?'Sound on':'Sound off')}
$('mute').onclick=e=>{muted=!muted;store.set('muted',muted);muteLabel();e.currentTarget.blur()};
$('start').onclick=$('again').onclick=()=>start(false);
$('howto').onclick=()=>start(true);
$('sharebtn').onclick=openShare;$('send').onclick=sendShare;$('shareclose').onclick=()=>{$('share').hidden=true};
$('skip').onclick=e=>{e.currentTarget.blur();endCoach(true)};
$('pause').onclick=pauseGame;$('resume').onclick=resume;$('quit').onclick=$('home').onclick=()=>{store.set('story',story);toTitle()};
$('replay').onclick=()=>{story={ch:0,n:0};store.set('story',story);toTitle()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){pauseGame();store.set('story',story);if(ac)ac.suspend()}else if(ac)ac.resume();last=performance.now()});
muteLabel();setHero();reset();toTitle();
requestAnimationFrame(frame);
