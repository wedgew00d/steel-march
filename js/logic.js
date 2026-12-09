// 鋼 — STEEL MARCH / ゲームの中身：定数、セーブ、ユニットの数値、戦闘、進行、エフェクトの寿命管理
'use strict';
const VER='v0.4.0';
const W=960,H=540,GY=418,PBX=64,EBX=896,TAU=Math.PI*2;
const cv=document.getElementById('cv'),mainCtx=cv.getContext('2d');let ctx=mainCtx;
const $=id=>document.getElementById(id);
const rnd=(a,b)=>a+Math.random()*(b-a);

/* ---------- save ---------- */
const SK='wedgew00d.steel-march.save.v1',SKO='steelmarch_v1';   // SKO: v0.3.3 までの保存キー（読むだけ）
let save={cores:0,lv:{guard:0,striker:0,gunner:0,bomber:0,hero:0,base:0,ult:0},cleared:false,best:0};
try{const s=JSON.parse(localStorage.getItem(SK)||localStorage.getItem(SKO));if(s&&typeof s==='object'){const lv=Object.assign(save.lv,s.lv||{});Object.assign(save,s);save.lv=lv;}}catch(e){}
function store(){try{localStorage.setItem(SK,JSON.stringify(save));}catch(e){}}

/* ---------- data ---------- */
const UD={
 guard:{name:'ガード',cost:50,cdn:2,hp:260,atk:14,rng:30,cd:.9,spd:38},
 striker:{name:'ストライカー',cost:80,cdn:3,hp:120,atk:30,rng:32,cd:.55,spd:72},
 gunner:{name:'ガンナー',cost:110,cdn:4,hp:85,atk:22,rng:190,cd:1,spd:40,shot:'gun'},
 bomber:{name:'ボンバー',cost:190,cdn:8,hp:95,atk:55,rng:280,cd:2.6,spd:28,shot:'shell',aoe:55},
 hero:{name:'ARGUS',cost:350,cdn:30,hp:1400,atk:70,rng:95,cd:1.1,spd:34,aoe:45,size:1.7,hero:true},
};
const ED={
 drone:{hp:70,atk:9,rng:28,cd:.8,spd:48,val:8},
 brute:{hp:380,atk:26,rng:34,cd:1.3,spd:26,val:25,size:1.35},
 spitter:{hp:90,atk:20,rng:170,cd:1.4,spd:34,val:18,shot:'gun'},
 boss:{hp:3200,atk:90,rng:75,cd:1.8,spd:16,val:200,aoe:60,size:2.3,boss:true},
};
const UPG=[['guard','ガード','HP/ATK +15%'],['striker','ストライカー','HP/ATK +15%'],['gunner','ガンナー','HP/ATK +15%'],['bomber','ボンバー','HP/ATK +15%'],['hero','ARGUS（ヒーロー）','HP/ATK +15%'],['base','拠点装甲','HP +20%'],['ult','オービタルレイ','威力 +20%']];
const MAXLV=10,upCost=lv=>Math.round(40*Math.pow(1.5,lv));
const CP='#4de8ff',CE='#ff4d6d';

/* ---------- state ---------- */
let G=null,speed=1;
const rate=()=>20*(1+.3*G.gen),cap=()=>300+200*G.gen,genCost=()=>100+80*G.gen;
function start(mode){
 const bm=1500*(1+.2*save.lv.base);
 G={mode,t:0,ents:[],shots:[],parts:[],rings:[],beams:[],texts:[],lights:[],flashes:[],smokes:[],en:120,gen:0,ult:0,cds:{},hero:null,
  pb:{hp:bm,max:bm,hit:0},eb:{hp:4200,max:4200,hit:0},shake:0,flash:0,spT:2.5,wave:0,waveQ:[],waveGap:1.5,wmul:1,
  kills:0,score:0,bossDone:false,over:null,overT:0,ultFx:null};
 $('ov').className='';
}
function spawn(side,type,mul){
 const d=side>0?UD[type]:ED[type],m=side>0?1+.15*save.lv[type]:(mul||1);
 const e={side,type,d,x:(side>0?PBX+24:EBX-24)+rnd(-8,8),ly:rnd(-18,18),hp:d.hp*m,max:d.hp*m,atk:d.atk*m,at:rnd(0,.3),wind:0,hit:0,ph:rnd(0,6),kbv:0,sk:5,dead:false};
 G.ents.push(e);
 ring(e.x,GY-14,4,120,.35,side>0?CP:CE,2);
 return e;
}
function deploy(type){
 const g=G;if(!g||g.over||g.paused)return;const d=UD[type];
 if(d.hero&&g.hero){hint('ARGUS は出撃中です（出せるのは1体まで）');return;}
 if((g.cds[type]||0)>0){hint(d.name+'：再出撃まで あと '+Math.ceil(g.cds[type])+' 秒');return;}
 if(g.en<d.cost){hint('EN が足りません（'+d.name+' まで あと '+Math.ceil(d.cost-g.en)+'）');return;}
 g.en-=d.cost;const e=spawn(1,type);
 if(d.hero){g.hero=e;g.flash=.35;txt(e.x+40,GY-90,'ARGUS 出撃',CP,18);ring(e.x,GY-30,10,420,.6,'#ffffff',4);}
 else g.cds[type]=d.cdn;
}
function upGen(){const g=G;if(!g||g.over||g.paused)return;if(g.gen>=5){hint('GENERATOR は最大レベルです');return;}if(g.en<genCost()){hint('EN が足りません（GENERATOR の強化まで あと '+Math.ceil(genCost()-g.en)+'）');return;}g.en-=genCost();g.gen++;txt(PBX+30,GY-120,'GENERATOR Lv'+(g.gen+1),'#ffd24d',14);ring(PBX,GY-60,8,260,.5,'#ffd24d',3);}
function fireUlt(){const g=G;if(!g||g.over||g.paused||g.ultFx)return;if(g.ult<100){hint('ORBITAL RAY：ゲージ '+Math.floor(g.ult)+'%（時間と敵の撃破で溜まります）');return;}g.ult=0;g.ultFx={t:0,done:false};txt(W/2,150,'ORBITAL RAY','#ffd24d',30);}

/* ---------- fx helpers ---------- */
function part(x,y,n,col,sp,life,sz,g){const P=G.parts;if(P.length>1100)n=Math.ceil(n/4);for(let i=0;i<n;i++){const a=rnd(0,TAU),v=rnd(.15,1)*sp;P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(g?sp*.3:0),l:rnd(.5,1)*life,m:life,col,sz:rnd(.5,1)*(sz||2.5),g:g||0});}}
function ring(x,y,r,vr,life,col,w){G.rings.push({x,y,r,vr,l:life,m:life,col,w:w||2});}
function beam(x1,y1,x2,y2,col,w,life){G.beams.push({x1,y1,x2,y2,col,w,l:life,m:life});}
function txt(x,y,s,col,size){G.texts.push({x,y,s,col,size:size||12,l:1.2});}
function light(x,y,r,col,life){const L=G.lights;if(L.length>=6)L.shift();L.push({x,y,r,col,l:life,m:life});}
function smoke(x,y,n,s){const S=G.smokes;if(S.length>90)return;for(let i=0;i<n;i++){const l=rnd(.7,1.5);S.push({x:x+rnd(-8,8)*s,y:y+rnd(-6,6)*s,vx:rnd(-14,14),vy:rnd(-34,-12),r:rnd(5,10)*s,l,m:l});}}
function boom(x,y,s,col){part(x,y,16*s,col,220*s,.6,3*s,300);part(x,y,10*s,'#ffe9a8',150*s,.45,2.5*s,200);part(x,y,5*s,'#ffffff',60*s,.3,4*s);
 const P=G.parts;if(P.length<1000)for(let i=0;i<5*s;i++){const a=rnd(-2.8,-.3),v=rnd(80,230)*s;P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:rnd(.6,1.1),m:1.1,col:'#05060c',sz:rnd(2,4),g:520,k:1});}
 G.flashes.push({x,y,r:15*s,l:.3,m:.3});smoke(x,y,Math.ceil(3*s),s);ring(x,y,6,260*s,.4,col,3*s);ring(x,y,2,140*s,.55,'#ffffff',1.5);light(x,y,170*s,col,.4);G.shake=Math.max(G.shake,3*s);}

/* ---------- combat ---------- */
function hitBase(side,amt){const g=G;if(side>0){if(g.mode!=='stage')return;g.eb.hp-=amt;g.eb.hit=.12;part(EBX-30,GY-rnd(20,110),4,CE,160,.4,2.5,200);}else{g.pb.hp-=amt;g.pb.hit=.12;g.alert=1.4;part(PBX+30,GY-rnd(20,110),4,CP,160,.4,2.5,200);g.shake=Math.max(g.shake,2);}}
function hurt(o,amt,kb){
 if(o.dead)return;const b=Math.ceil(o.hp/o.max*3);o.hp-=amt;o.hit=.09;
 if(!o.d.boss&&!o.d.hero&&(kb||Math.ceil(o.hp/o.max*3)<b))o.kbv=kb||170;
 if(o.hp<=0){o.dead=true;const s=o.d.size||1;boom(o.x,GY+o.ly-16*s,s,o.side>0?CP:CE);
  if(o.side<0){const g=G,v=o.d.val;g.kills++;g.score+=Math.round(v*G.wmul);g.en=Math.min(cap(),g.en+v*.6);g.ult=Math.min(100,g.ult+v*.3);if(o.d.boss){g.flash=.6;g.shake=22;txt(o.x,GY-120,'BOSS DOWN','#ffd24d',24);}}
  else if(o.d.hero){G.cds.hero=o.d.cdn;txt(o.x,GY-90,'ARGUS 大破',CE,16);}}
}
function aoe(side,x,r,amt){for(const o of G.ents)if(o.side!==side&&Math.abs(o.x-x)<=r)hurt(o,amt);const bx=side>0?EBX:PBX;if(Math.abs(bx-x)<=r+40)hitBase(side,amt);}
function findTarget(e){
 let best=null,bd=1e9;
 for(const o of G.ents){if(o.side===e.side||o.dead)continue;const dx=(o.x-e.x)*e.side;if(dx>-24&&dx<bd){bd=dx;best=o;}}
 if(best&&bd<=e.d.rng)return best;
 const db=((e.side>0?EBX:PBX)-e.x)*e.side-40;
 if(db<=e.d.rng&&(e.side<0||G.mode==='stage'))return 'base';
 return null;
}
function attack(e,tg){
 const d=e.d,s=d.size||1,col=e.side>0?CP:CE,isB=tg==='base',tx=isB?(e.side>0?EBX-36:PBX+36):tg.x,my=GY+e.ly-20*s;
 e.wind=.18;
 if(d.shot==='gun'){const ty=isB?GY-rnd(30,90):GY+tg.ly-14*(tg.d.size||1);beam(e.x+e.side*14*s,my,tx,ty,col,2,.12);part(e.x+e.side*16*s,my,3,'#ffffff',70,.15,2);part(tx,ty,4,col,120,.25,2,150);isB?hitBase(e.side,e.atk):hurt(tg,e.atk);}
 else if(d.shot==='shell'){G.shots.push({x0:e.x+e.side*10,y0:my-8,tx,t:0,dur:.75,side:e.side,atk:e.atk,r:d.aoe,col});part(e.x+e.side*12,my-10,6,'#ffe9a8',120,.25,2.5);}
 else{const hx=e.x+e.side*Math.min(d.rng,Math.abs(tx-e.x)),hy=GY+e.ly-16*s;part(hx,hy,d.aoe?12:5,d.aoe?'#ffffff':col,d.aoe?260:150,.28,d.aoe?3:2,200);
  if(d.aoe){ring(hx,hy,4,300,.3,col,3);G.shake=Math.max(G.shake,d.boss?7:4);aoe(e.side,hx,d.aoe,e.atk);}else isB?hitBase(e.side,e.atk):hurt(tg,e.atk);}
}
function stepEnt(e,dt){
 if(e.dead)return;
 e.hit-=dt;e.wind-=dt;e.at-=dt;
 if(e.kbv>8){e.x-=e.side*e.kbv*dt;e.kbv*=Math.pow(.004,dt);e.x=Math.max(PBX+10,Math.min(EBX-10,e.x));return;}
 if(e.d.hero){e.sk-=dt;if(e.sk<=0){let any=false;for(const o of G.ents)if(o.side<0){const dx=o.x-e.x;if(dx>0&&dx<460)any=true;}
  if(any){e.sk=8;e.wind=.3;const y=GY+e.ly-57,x2=Math.min(e.x+460,W);beam(e.x+58,y,x2,y,'#ffffff',16,.45);beam(e.x+58,y,x2,y,CP,34,.6);part(e.x+60,y,22,CP,300,.5,3);G.shake=Math.max(G.shake,10);G.flash=Math.max(G.flash,.25);txt(e.x+120,y-34,'RAIL BLAST',CP,16);light(e.x+200,y,420,'#bff4ff',.6);
   for(const o of G.ents)if(o.side<0){const dx=o.x-e.x;if(dx>0&&dx<460){hurt(o,e.atk*3,120);part(o.x,GY+o.ly-16,8,CP,200,.4,2.5);}}
   if(G.mode==='stage'&&EBX-e.x<460)hitBase(1,e.atk*3);}}}
 const tg=findTarget(e);
 if(tg){if(e.at<=0){e.at=e.d.cd;attack(e,tg);}}
 else{const nx=e.x+e.side*e.d.spd*dt;if(e.side>0&&nx>EBX-70)return;e.x=nx;e.ph+=dt*(4+e.d.spd*.09);}
}
function waveBuild(){
 const g=G;g.wave++;const w=g.wave;g.wmul=1+.12*(w-1);const n=Math.min(4+w*2,36),q=[];
 for(let i=0;i<n;i++){const r=Math.random();q.push(w>2&&r<Math.min(.12+w*.02,.3)?'brute':w>1&&r<Math.min(.3+w*.03,.6)?'spitter':'drone');}
 if(w%5===0)q.push('boss');g.waveQ=q;g.spT=.5;txt(W/2,170,'WAVE '+w+(w%5===0?'  — BOSS':''),w%5===0?CE:'#ffffff',28);
 if(w>1){g.en=Math.min(cap(),g.en+60);g.score+=w*20;}
}
function update(dt){
 const g=G;if(!g||g.paused)return;
 fx(dt);
 if(g.over){g.overT+=dt;if(g.overT>1.8&&!g.shown){g.shown=true;showResult();}return;}
 g.t+=dt;g.en=Math.min(cap(),g.en+rate()*dt);g.ult=Math.min(100,g.ult+1.1*dt);
 for(const k in g.cds)if(g.cds[k]>0)g.cds[k]-=dt;
 let foes=0;for(const o of g.ents)if(o.side<0)foes++;
 if(g.mode==='stage'){
  g.spT-=dt;
  if(g.spT<=0){const p=Math.min(g.t/110,1),m=1+.5*p,r=Math.random();g.spT=2.5-1.3*p+rnd(0,.6);
   spawn(-1,g.t>45&&r<.16+.14*p?'brute':g.t>22&&r<.4+.15*p?'spitter':'drone',m);if(p>.45&&Math.random()<.4)spawn(-1,'drone',m);}
  if(!g.bossDone&&g.eb.hp<g.eb.max*.5){g.bossDone=true;spawn(-1,"boss",1.1);for(let i=0;i<4;i++)spawn(-1,i%2?"brute":"drone",1.3);g.flash=.4;g.shake=14;txt(W/2,170,'WARNING — BOSS',CE,30);}
 }else{
  if(g.waveQ.length){g.spT-=dt;if(g.spT<=0){const ty=g.waveQ.shift();spawn(-1,ty,g.wmul*(ty==='boss'?.7:1));g.spT=Math.max(.45,1.7-.05*g.wave)+rnd(0,.4);}}
  else if(!foes){g.waveGap-=dt;if(g.waveGap<=0){g.waveGap=2.5;waveBuild();}}
 }
 for(const e of g.ents)stepEnt(e,dt);
 for(const s of g.shots){s.t+=dt;if(s.t>=s.dur){s.done=true;boom(s.tx,GY-6,.9,s.col);aoe(s.side,s.tx,s.r,s.atk);}}
 g.shots=g.shots.filter(s=>!s.done);
 const u=g.ultFx;
 if(u){u.t+=dt;
  if(!u.done&&u.t>=.55){u.done=true;const dmg=420*(1+.2*save.lv.ult);g.flash=1;g.shake=26;light(W/2,GY-60,900,'#ffd24d',.9);
   for(const o of g.ents)if(o.side<0){const y=GY+o.ly;beam(o.x,-20,o.x,y,'#ffffff',10,.5);beam(o.x,-20,o.x,y,'#ffb300',30,.8);ring(o.x,y,6,380,.6,'#ffd24d',4);part(o.x,y-10,16,'#ffd24d',320,.7,3,250);hurt(o,dmg,o.d.boss?0:260);}
   if(g.mode==='stage'){beam(EBX-20,-20,EBX-20,GY,'#ffb300',40,.8);ring(EBX-20,GY,10,420,.7,'#ffd24d',5);hitBase(1,dmg*.6);}
   for(let i=0;i<6;i++){const x=rnd(200,EBX-60);beam(x,-20,x,GY,'#ffb300',rnd(6,16),rnd(.4,.8));part(x,GY,10,'#ffd24d',260,.6,3,250);}}
  if(u.t>1.3)g.ultFx=null;}
 g.ents=g.ents.filter(e=>!e.dead);if(g.hero&&g.hero.dead)g.hero=null;
 if(g.pb.hp<=0)end('lose');else if(g.mode==='stage'&&g.eb.hp<=0)end('win');
}
function end(res){
 const g=G;g.over=res;g.flash=.8;g.shake=30;const bx=res==='win'?EBX-20:PBX+20;
 for(let i=0;i<7;i++)boom(bx+rnd(-40,40),GY-rnd(10,130),1.8,res==='win'?CE:CP);
 if(res==='win')for(const o of g.ents)if(o.side<0){o.dead=true;boom(o.x,GY-16,1,CE);}
 let c;if(g.mode==='stage'){c=res==='win'?120+(save.cleared?0:100):25+Math.min(40,g.kills);if(res==='win')save.cleared=true;}
 else{c=g.wave*18+Math.floor(g.kills/2);if(g.score>save.best){save.best=g.score;g.newBest=true;}}
 g.reward=c;save.cores+=c;store();
}
function fx(dt){
 const g=G;g.alert=Math.max(0,(g.alert||0)-dt);g.shake*=Math.pow(.002,dt);g.flash=Math.max(0,g.flash-dt*1.8);g.pb.hit-=dt;g.eb.hit-=dt;
 for(const p of g.parts){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;p.vx*=1-1.6*dt;if(p.g&&p.y>GY+14){p.y=GY+14;p.vy*=-.35;}}
 g.parts=g.parts.filter(p=>p.l>0);
 for(const r of g.rings){r.l-=dt;r.r+=r.vr*dt;r.vr*=1-2.2*dt;}g.rings=g.rings.filter(r=>r.l>0);
 for(const b of g.beams)b.l-=dt;g.beams=g.beams.filter(b=>b.l>0);
 for(const t of g.texts){t.l-=dt;t.y-=18*dt;}g.texts=g.texts.filter(t=>t.l>0);
 for(const l of g.lights)l.l-=dt;g.lights=g.lights.filter(l=>l.l>0);
 for(const f of g.flashes)f.l-=dt;g.flashes=g.flashes.filter(f=>f.l>0);
 for(const q of g.smokes){q.l-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy*=1-.8*dt;q.r+=7*dt;}g.smokes=g.smokes.filter(q=>q.l>0);
 if(!g.over){if(g.pb.hp<g.pb.max*.5&&Math.random()<dt*5)smoke(PBX+rnd(-20,10),GY-rnd(40,120),1,1);if(g.mode==='stage'&&g.eb.hp<g.eb.max*.5&&Math.random()<dt*5)smoke(EBX+rnd(-10,20),GY-rnd(40,120),1,1);}
}

