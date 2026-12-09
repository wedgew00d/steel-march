// 背景：夜の街・濡れた路面・光・霧・雲の生成と、雨や車などの環境の動き
'use strict';
/* ---------- static layers: night city, wet road, light map, fog ---------- */
const LAMPS=[70,160,250,340,430].map(x=>({x,y:156})),NEON=[],BLINK=[],WINS=[],BILL=[],VENTS=[118,300];
const BG=(function(){
 const im=new Img(PW,PH),sk=new Img(PW,PH),r=mulberry(11);
 const SK=['#03040b','#060919','#0b0f2a','#15133e','#261a52','#452563','#6b3370','#6b3370'].map(hex);
 for(let y=0;y<RY;y++)for(let x=0;x<PW;x++){const v=Math.min(5.999,Math.pow(y/RY,1.3)*6),b=v|0,f=clamp((v-b-.2)/.6,0,1);sk.set(x,y,SK[b+(f*16>bay(x,y)+.5?1:0)]);}
 for(let i=0;i<60;i++)sk.set(r()*PW,r()*r()*100,[150,170,220],.2+r()*.5);
 for(let i=0;i<40;i++)r();   // (clouds moved to their own drifting layer; keep the seeded layout unchanged)
 const haze=(y0,y1,c,k)=>{for(let y=y0;y<y1;y++)for(let x=0;x<PW;x++){if((y-y0)/(y1-y0)*k*16>bay(x,y))im.set(x,y,c);}};
 const far=[24,30,68],farL=[42,50,100];
 for(let i=0;i<9;i++){const w=14+(r()*34|0),x=(i*56+r()*30-10)|0,h=74+(r()*86|0),t=RY-h,cut=r()<.5?(w*.4|0):0;
  for(let y=t;y<RY;y++)for(let xx=0;xx<w;xx++){if(y-t<12&&xx>=w-cut)continue;im.set(x+xx,y,xx===0?farL:far);}
  for(let k=1;k<h/5;k++)if(r()<.4)im.set(x+2+(r()*(w-4)|0),t+k*5,[92,88,150]);
  if(r()<.7){const ax=x+(w>>2),ah=10+(r()*14|0);for(let y=t-ah;y<t;y++)im.set(ax,y,far);BLINK.push({x:ax,y:t-ah,p:r()*3});}}
 haze(112,RY,[62,36,96],.6);
 const mid=[11,14,38],midL=[26,33,76],midD=[6,8,24];let x=-6;
 while(x<PW){const w=22+(r()*30|0),h=34+(r()*72|0),t=RY-h;
  for(let y=t;y<RY;y++)for(let xx=0;xx<w;xx++)im.set(x+xx,y,xx<1?midL:xx>w-4?midD:mid);
  for(let xx=0;xx<w;xx++)im.set(x+xx,t,midL);
  const wc=[[255,200,96],[111,230,255],[255,122,184]][r()*3|0];
  for(let wy=t+5;wy<RY-14;wy+=5)for(let wx=x+3;wx<x+w-5;wx+=4){const lit=r()<.2;im.rect(wx,wy,2,2,lit?wc:[17,21,52]);if(lit&&r()<.5)im.set(wx,wy,[255,255,255],.55);if(hash2(wx,wy)>.84)WINS.push({x:wx,y:wy,s:css(wc),p:hash2(wy,wx)*40,per:4+hash2(wx+3,wy)*14});}
  if(w>34&&h>58&&BILL.length<2&&hash2(x,w)>.3)BILL.push({x:x+3,y:t+5,w:Math.min(20,w-17)&~1,h:13});
  if(r()<.55)im.rect(x+3+(r()*(w-10)|0),t-4,5,4,midD);
  if(r()<.45){const ax=x+2+(r()*(w-4)|0),ah=6+(r()*12|0);im.rect(ax,t-ah,1,ah,midD);BLINK.push({x:ax,y:t-ah,p:r()*3});}
  if(w>27&&h>52&&r()<.8){const nc=[[255,60,150],[60,230,255],[255,170,60]][NEON.length%3],nh=16+(r()*14|0),nx=x+w-10,ny=t+8+(r()*8|0);
   im.rect(nx-1,ny-1,7,nh+2,[5,5,14]);im.rect(nx,ny,5,nh,nc);im.rect(nx+1,ny+1,3,nh-2,[16,10,32]);
   for(let g=0;g<(nh-3)/5|0;g++)for(let k=0;k<9;k++)if(hash2(nx+k,ny+g*7)>.42)im.set(nx+1+k%3,ny+2+g*5+(k/3|0),nc);
   NEON.push({x:nx+2,y:ny+nh/2,h:nh,c:nc,f:NEON.length%4===1});}
  x+=w+(r()*5|0);}
 haze(160,RY,[72,42,106],.42);
 const hy=148;for(let x2=0;x2<PW;x2++){im.set(x2,hy-3,[34,40,88]);if(x2%4===0)im.rect(x2,hy-2,1,2,[26,32,72]);im.set(x2,hy,[50,58,112]);im.rect(x2,hy+1,1,4,[9,11,30]);im.set(x2,hy+5,[4,5,16]);}
 for(let p=22;p<PW;p+=96){im.rect(p-3,hy+6,11,2,[8,10,28]);im.rect(p,hy+8,5,RY-hy-8,[8,10,28]);im.rect(p,hy+8,1,RY-hy-8,[28,34,76]);}
 for(let x2=10;x2<PW;x2+=32){im.set(x2,hy+6,[111,230,255]);im.set(x2,hy+7,[40,90,120]);}
 for(let x2=0;x2<PW;x2++){const post=x2%14===0;im.set(x2,186,[40,48,96]);for(let y=187;y<RY;y++)im.set(x2,y,post?[22,28,62]:((x2+y)&1?[6,8,22]:[11,14,34]));}
 for(let i=0;i<6;i++){const sx=30+i*78+(r()*20|0),sc=[[255,60,150],[60,230,255],[255,170,60]][i%3];im.rect(sx,189,9,8,[14,12,30]);for(let k=0;k<12;k++)if(hash2(sx+k,i)>.5)im.set(sx+1+k%7,190+(k%5),sc,.7);}
 for(const L of LAMPS){const bx=L.x-8;im.rect(bx,L.y-3,2,RY-L.y+5,[4,5,12]);im.rect(bx,L.y-3,1,RY-L.y+5,[44,52,98]);im.rect(bx,L.y-4,9,1,[30,36,74]);im.rect(L.x-2,L.y-3,5,2,[4,5,12]);im.rect(L.x-1,L.y-1,3,1,[255,238,176]);}
 for(let y=RY;y<PH;y++)for(let x2=0;x2<PW;x2++){const q=(y-RY)/(PH-RY);im.set(x2,y,[9-5*q,12-7*q,27-15*q]);}
 for(let x2=0;x2<PW;x2++){im.set(x2,RY,[58,66,118]);im.set(x2,RY+1,[24,29,62]);}
 return{sky:sk.canvas(),city:im.canvas()};
})();
// BGE：街の絵から、光っている画素（窓・ネオン・街灯の灯）だけを抜いた絵。にじみの元に足す
const BGE=(function(){const c=mkc(PW,PH),x=c.getContext('2d');x.drawImage(BG.city,0,0);const id=x.getImageData(0,0,PW,PH),d=id.data;
 for(let i=0;i<d.length;i+=4){const y=(i/4/PW)|0,mx=Math.max(d[i],d[i+1],d[i+2]),mn=Math.min(d[i],d[i+1],d[i+2]);if(!(d[i+3]>0&&y<RY&&mx>150&&mx-mn>60))d[i+3]=0;}
 x.putImageData(id,0,0);for(const w of WINS)x.clearRect(w.x,w.y,2,2);return c;})();
const BEACON=BLINK.reduce((a,b)=>b.y<a.y?b:a,BLINK[0]||{x:240,y:40});
const CLOUD=(function(){const im=new Img(640,150),r=mulberry(77);
 for(let i=0;i<20;i++){const cx=r()*640,cy=20+r()*104,L=30+r()*72,hh=2+(r()*5|0);for(let k=-hh;k<=hh;k++){const half=L*Math.sqrt(1-(k/(hh+.5))**2)*(.7+hash2(i,k+50)*.5),off=(hash2(i+9,k+50)*16|0)-8;
   for(let x=-half;x<=half;x++){const X=(((cx+x+off)|0)%640+640)%640,Y=cy+k|0;if(bay(X,Y)<(k>0?13:7))im.set(X,Y,k>0?[88,50,114]:[34,28,78],.62);}}}
 return im.canvas();})();
const ROAD=(function(){const h=PH-RY,im=new Img(PW,h);
 for(let y=2;y<h;y++)for(let x=0;x<PW;x++){const wet=clamp((fbm(x/52,y/10+3,0)-.47)*7,0,1),k=hash2(x>>1,y);
  im.set(x,y,k>.82?[24,28,54]:k<.12?[5,6,14]:[10,12,26],clamp(.74-.6*wet+(hash2(x,y+99)-.5)*.14+Math.max(0,y-44)/26*.4,.06,.97));}
 for(let x=4;x<PW;x+=36)im.rect(x,40,17,1,[170,146,80],.75);
 for(let x=0;x<PW;x++)if(hash2(x>>3,5)>.3)im.set(x,4,[60,68,110],.5);
 for(const v of VENTS){im.rect(v-6,6,13,3,[4,5,12],.95);for(let k=0;k<6;k++)im.set(v-5+k*2,7,[40,46,84],.9);}
 for(const mx of [214,392]){for(let j=-2;j<=2;j++)for(let i=-7;i<=7;i++)if((i/7)**2+(j/2)**2<=1)im.set(mx+i,24+j,j===-2?[44,50,90]:[6,7,16],.92);}
 return im.canvas();})();
const LIGHT=(function(){const c=mkc(PW,PH),x=c.getContext('2d');ctx=x;
 for(const L of LAMPS){const g=x.createLinearGradient(0,L.y,0,RY+18);g.addColorStop(0,'rgba(255,176,88,.26)');g.addColorStop(1,'rgba(255,176,88,0)');x.globalCompositeOperation='lighter';x.fillStyle=g;
  x.beginPath();x.moveTo(L.x-2,L.y);x.lineTo(L.x+2,L.y);x.lineTo(L.x+34,RY+18);x.lineTo(L.x-34,RY+18);x.fill();x.globalCompositeOperation='source-over';
  glow(L.x,L.y,30,'#ff9a3d',.5);glow(L.x,L.y,6,'#ffe2b0',.8);}
 for(const n of NEON)glow(n.x,n.y,n.h*1.25,css(n.c),.55);
 ctx=px;return c;})();
const FOG=(function(){const im=new Img(256,110);
 for(let y=0;y<110;y++)for(let x=0;x<256;x++){const v=fbm(x/32,y/14,8),env=Math.pow(y/110,1.4),lv=clamp((v-.36)*2.6,0,1)*env,q=Math.floor(lv*5+bay(x,y)/16)/5;if(q>0)im.set(x,y,[190,200,230],q*.9);}
 return im.canvas();})();
const VIG=(function(){const c=mkc(240,135),x=c.getContext('2d'),g=x.createRadialGradient(120,64,40,120,68,150);g.addColorStop(0,'rgba(0,0,8,0)');g.addColorStop(.6,'rgba(0,0,8,.12)');g.addColorStop(1,'rgba(0,0,8,.7)');x.fillStyle=g;x.fillRect(0,0,240,135);return c;})();
const GRAIN=(function(){const im=new Img(128,128),r=mulberry(5);for(let i=0;i<128*128;i++){const v=128+(r()-.5)*150;im.set(i%128,i/128|0,[v,v,v]);}return im.canvas();})();
let grainPat=null,gradeG=null;

/* ---------- ambient life (runs on the menu too) ---------- */
const AMB={rain:[],spl:[],steam:[],cars:[],fly:[],train:{x:PW+200,w:6},lt:{k:0,t:20,x:200,n:0}};
for(let i=0;i<2;i++)AMB.fly.push({x:Math.random()*PW,y:34+i*52+Math.random()*10,d:i?1:-1,s:rnd(9,18),z:i?.8:.2,p:Math.random()*9});
for(let i=0;i<190;i++)AMB.rain.push({x:Math.random()*(PW+60),y:Math.random()*PH,s:rnd(260,380),z:Math.random()});
for(let i=0;i<13;i++)AMB.cars.push({x:Math.random()*PW,d:i%2?1:-1,s:rnd(26,60)});
const lampA=(x,y)=>{let a=0;for(const L of LAMPS){const dy=y-L.y;if(dy<-8)continue;const w=7+dy*.62,dx=Math.abs(x-L.x-0);if(dx<w)a=Math.max(a,(1-dx/w)*(dy<60?1:.5));}return a;};
function ambUpdate(dt){
 for(const d of AMB.rain){d.y+=d.s*dt;d.x-=d.s*.16*dt;const gy=RY+6+d.z*60;if(d.y>gy){if(Math.random()<.5&&AMB.spl.length<60)AMB.spl.push({x:d.x,y:gy,l:.18});d.y=-rnd(0,40);d.x=Math.random()*(PW+60);}}
 for(const s of AMB.spl)s.l-=dt;AMB.spl=AMB.spl.filter(s=>s.l>0);
 for(const c of AMB.cars){c.x+=c.d*c.s*dt;if(c.x<-10)c.x=PW+10;if(c.x>PW+10)c.x=-10;}
 for(const f of AMB.fly){f.x+=f.d*f.s*(.6+f.z)*dt;if(f.x<-30)f.x=PW+30;if(f.x>PW+30)f.x=-30;}
 {const T=AMB.train;if(T.x>PW+70){T.w-=dt;if(T.w<=0){T.x=-70;T.w=rnd(9,18);}}else T.x+=135*dt;
  const L=AMB.lt;L.t-=dt;if(L.t<=0){L.k=1;L.x=rnd(40,440);L.t=rnd(28,55);}else L.k=Math.max(0,L.k-dt*2.5);}
 for(const v of VENTS)if(Math.random()<dt*9&&AMB.steam.length<50){const l=rnd(1.4,2.6);AMB.steam.push({x:v+rnd(-4,4),y:RY+7,vx:rnd(-3,7),vy:rnd(-16,-8),r:rnd(2,4),l,m:l});}
 for(const q of AMB.steam){q.l-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.r+=5*dt;}AMB.steam=AMB.steam.filter(q=>q.l>0);
}

